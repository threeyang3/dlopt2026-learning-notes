# 第 8 讲：Transformer 的参数、计算、显存与 FlashAttention

> **课程定位**：2026 年课程核心 Transformer 系统分析；复用 DLOpt 2024 课件。
>
> 配套文件：`materials/Lecture-08_Transformer-and-LLM-II/01_transformer-parameter-computation_slides.pdf`、`02_transformer-memory-cost_slides.pdf`、`03_flash-attention_slides.pdf`

## 学习目标

能用 $l,h,v,s,b$ 等符号估算 decoder-only Transformer 的参数、FLOPs、训练显存和 attention 的 HBM 通信；理解 FlashAttention 的 tiling、kernel fusion 与 online softmax，知道它节省的是中间内存和显存访问，不是把 $O(N^2d)$ 计算变成线性。

## 1. 记号与参数估算

**核心掌握量级。** 记层数为 $l$，隐藏宽度为 $h$，词表大小为 $v$，头数为 $a$，序列长度为 $s$，micro-batch 为 $b$。先只数权重矩阵的元素，偏置和归一化参数稍后再看。

**推导 · 每层参数量里的十二倍从哪里来？**

**第 1 步 · 把各个注意力头的投影加起来**

标准多头注意力中，设每个头的查询、键和值宽度均为 $h/a$。对查询投影，每头有一个 $h\times(h/a)$ 的权重矩阵，合计 $a\times h\times(h/a)=h^2$ 个参数。

键和值各需要同样多的参数。多头输出拼接后宽度回到 $h$，还需一份 $h\times h$ 的输出矩阵。四种投影合计

$$
P_{\mathrm{attn}}=h^2+h^2+h^2+h^2=4h^2.
$$

**第 2 步 · 把前馈网络的升维和降维各算一次**

两层前馈网络先把 $h$ 维扩到 $4h$ 维，再投回 $h$ 维。两个矩阵形状互为转置，但权重各自训练，要分别计数。

$$
P_{\mathrm{FFN}}=h\times4h+4h\times h=8h^2.
$$

每层共有约 $4h^2+8h^2=12h^2$ 个参数。若 $l$ 层分别使用自己的参数，主体合计

$$
P_{\text{body}}\approx12lh^2.
$$

**第 3 步 · 检查词嵌入和输出头是否共用权重**

输入端为每个词存一个 $h$ 维向量，需 $vh$ 个参数。输出头要把 $h$ 维特征映到 $v$ 个词表分数。如果直接复用嵌入矩阵的转置，这份权重只计一次。

$$
P_{\text{tied}}\approx vh+12lh^2.
$$

若输出头另学一份独立的权重，词表项就要计两次。

$$
P_{\text{untied}}\approx2vh+12lh^2.
$$

**算例** 取 $h=8$、 $a=2$、 $l=2$、 $v=10$。每层注意力有 $256$ 个权重，前馈网络有 $512$ 个，两层合计 $1536$ 个。共享词表权重得 $1616$ 个，独立输出头则有 $1696$ 个。

引用 $12lh^2$ 时通常忽略词表项。GQA/MQA、门控 FFN、不同中间宽度会改变主体的常数。课件虽用 LLaMA 作数值比较，也不能据此将 $12lh^2$ 当成所有 LLaMA 架构的精确结构公式。

一个带可训练 gain/bias 的 LayerNorm 有 $2h$ 个参数；若每 block 有两个，则是 $4h$，还需另计末层归一化。RMSNorm 等变体的计数不同。这些线性于 $h$ 的项在主项估算中省略，精确账本仍须计算。

## 2. FLOPs

**核心掌握主项，熟悉常数。** 一次矩阵乘法 $X_{s\times h}W_{h\times h'}$ 的主计算量约为 $2shh'$ FLOPs（每个乘加计 2）。

- 输入 token embedding 通常是按 ID 查表，主项是访存而非稠密矩阵乘；输出头是 $s\times h$ 乘 $h\times v$，约 $2svh$ FLOPs（每个 token 为 $2vh$）。
- 每层 attention 的 Q/K/V/O 投影与 attention 点积、加权：主项约 $8sh^2+4s^2h$。
- 每层 FFN：约 $16sh^2$。
- 因而每层前向约 $24sh^2+4s^2h$；长序列时 $4s^2h$ 才会显著成为主项。

在主体矩阵乘占主项时，全模型前向可近似为每序列 $2Ps$、每批 $2Pbs$，或每 token $2P$；当词表项占比明显时，输入查表与共享权重的计数会影响该近似。反向传播约为前向的 2 倍，所以前向加反向共约 3 倍前向，训练常用

$$
\text{training FLOPs}\approx6PD,
$$

其中 $D$ 是处理的 token 数。这个“$6PD$”是主项估算，不含注意力二次项、激活重算、通信和硬件利用率损失。

## 3. FlashAttention：减少 HBM 访问

**核心掌握动机与机制。** 标准实现常把 $N\times N$ 的 logits、概率矩阵写回 GPU 的 HBM，再读回做 softmax 和乘 $V$。Attention 的 FLOPs 是 $O(N^2d)$，但在长序列下，读写大中间矩阵可能比算术更耗时。

FlashAttention 的三个关键词：

1. **Tiling**：把 $Q,K,V$ 切成能放进片上 SRAM 的块，在块内完成 attention。
2. **Kernel fusion**：把 scale、mask、softmax、乘 $V$ 尽量融合，避免把完整 attention 矩阵落到 HBM。
3. **Online softmax**：分块处理时维护运行最大值与归一化因子，流式组合每块输出。

**推导 · 分块读入时，旧的加权和为什么也要缩放？**

**第 1 步 · 把一行输出写成分子除以分母**

固定一个查询，记匹配分数为 $x_i$，对应的值为 $v_i\in\mathbb R^{d_v}$。为防止指数溢出，先从每个分数减去相同的最大值 $m$。分子分母同时乘了 $e^{-m}$，比值不变。

$$
o=\frac{\sum_i e^{x_i-m}v_i}{\sum_i e^{x_i-m}}
=\frac{z}{\ell}.
$$

因此读完一块只需保留最大值 $m$、归一化因子 $\ell$、未归一化加权和 $z$。用首个含有效有限分数的块初始化 $m_1,\ell_1,z_1$，空块或全被遮挡的块直接跳过。

**代入** 第一块只有一个位置，分数为 $0$，值为 $3$。此时 $m_1=0$、 $\ell_1=e^0=1$、 $z_1=3$。只看已读部分，输出是 $3$。

**第 2 步 · 把旧分数改用新的最大值作基准**

新块可能带来更大的分数。比较第 $j$ 块的最大分数和历史最大值，得到

$$
m_j=\max(m_{j-1},\max_i x_i^{(j)}).
$$

若重算任意一个旧位置，它的指数权重都会变成

$$
e^{x_i-m_j}=e^{m_{j-1}-m_j}e^{x_i-m_{j-1}}.
$$

所有旧位置都乘了同一个因子，直接缩放旧的两个和即可，无需回头重读旧分数。若最大值没变，这个因子恰为 $1$。

**第 3 步 · 分子分母分别加上新块的贡献**

先更新分母，把旧的权重总和缩放，再加入新块每个位置的权重。

$$
\ell_j=e^{m_{j-1}-m_j}\ell_{j-1}
+\sum_i e^{x_i^{(j)}-m_j}.
$$

分子用到完全相同的权重，只是每项还乘了对应的 $v_i^{(j)}$。所以旧分子也要缩放。

$$
z_j=e^{m_{j-1}-m_j}z_{j-1}
+\sum_i e^{x_i^{(j)}-m_j}v_i^{(j)},\qquad o_j=z_j/\ell_j.
$$

只有 $\ell_j>0$ 才能做除法。中间结果只对已读块归一化，遍历完整行的有效位置后才得到最终输出。

**算例** 第二块的分数为 $\log 2$，值为 $6$。新最大值升至 $\log 2$，旧权重要乘 $1/2$。因此 $\ell_2=1/2+1=1.5$， $z_2=3/2+6=7.5$，输出 $7.5/1.5=5$，与一次算完的 $(3+2\times6)/3=5$ 相同。

这套递推是课件第 21–24 页分块合并式的等价展开。

**重要边界：** FlashAttention 保留数学上的精确稠密 attention，有限精度和运算顺序仍可产生数值差异。它避免在 HBM 中存储完整 attention 中间矩阵，反向时重算部分中间量。在原论文的两级存储模型中，单头宽度为 $d$、 SRAM 容量 $M$ 按可存储的元素数计，且 $d\le M\le Nd$ 时，HBM 读写量从标准实现的 $\Theta(Nd+N^2)$ 改为 $\Theta(N^2d^2/M)$；不能将该界无条件用于任意 $M$、字节单位或所有硬件执行时间。见 [FlashAttention 原论文第 3.2 节](https://arxiv.org/abs/2205.14135)。

## 4. 训练显存五分量

**核心掌握。** 统一使用

标题“五分量”将 Adam 一阶、二阶状态分别计数；下式把二者合并为 Optimizer states，因此写成四个类别。不能漏掉其中任一状态。

$$
\text{Memory}
=\text{Model}+\text{Gradient}
+\text{Optimizer states}
+\text{Activations}.
$$

若参数量为 $P$，一种常被比较的 **BF16 模型/梯度 + 两个 16-bit Adam 状态** 账本为：

| 分量 | 每参数字节 | 7B 参数量级 |
|---|---:|---:|
| BF16 模型参数 | 2 | 14 GB |
| BF16 梯度 | 2 | 14 GB |
| Adam 一阶、二阶状态（各 2 bytes） | 4 | 28 GB |
| 激活 | 依赖 batch/序列/模型 | 沿用内存高效优化器课件的特定设置约 2 GB |
| 合计（不含额外主权重和临时缓冲区） | 8 + 激活 | 约 58 GB |

这里 28GB 明确对应“两个 16-bit 状态”。若两个状态都存成 FP32，则需约 $8P$ 字节，即 7B 参数约 56GB（十进制），不是 28GB。若另存 FP32 主权重、FP32 梯度或通信缓冲，还要继续加项。GPT-3 175B 的模型、梯度和优化器状态合计已达 TB 级。激活为重算、LoRA、子空间和零阶方法提供了节省空间，见 [[Lecture-09_Advanced-Optimizers]]、[[Lecture-10_Subspace-Optimizers]]、[[Lecture-11_Zeroth-Order-Optimizers]]。

上表的 2 GB 激活不是对任意 7B 模型的估计，出处是第 10 讲 `01_golore-rso` PDF 页序 7-8 的特定账本。本讲 `02` memory slides PDF 页序 14 则按朴素保存策略估算激活元素数为 $b\lbrace l(2s^2a+14sh)+2sv+sh\rbrace $；融合算子、重计算和序列/批大小都会改变实际峰值。通信暂存另计，因此这里的四个常驻类别不等于实际总峰值只含四项。

## 5. 计算、带宽与容量三本账

**核心掌握区分。**

- **算力（FLOPs）**：矩阵乘通常算力密集，可用 Tensor Core 加速。
- **带宽（Bytes moved）**：大量小算子或 attention 中间矩阵会受 HBM 带宽限制。
- **容量（Bytes stored）**：模型、状态、激活和 cache 是否放得下。

优化只能减少真实瓶颈，才能改善端到端时间。例如减少 FLOPs 但增加同步和内存访问可能更慢。

## 仅作了解

- FlashAttention 对应 CUDA 实现、warp 映射和每个 kernel 的具体 tile 大小。
- 所有注意力反向传播公式；掌握“重算换存储”和数值稳定性即可。
- 不同 GPU 的 SRAM 容量与 Tensor Core 微架构细节。

## 自测

1. 用 $l,h,v$ 写 decoder-only 参数的主项估算。
2. 为什么稠密 attention 的计算和朴素显式矩阵存储随序列长度二次增长？FlashAttention 改变了其中哪项？
3. FlashAttention 为什么需要 online softmax？
4. FlashAttention 是否把精确 attention 变成线性时间？它主要减少了什么？

## 资料定位

| 主题 | 原始资料位置 |
|---|---|
| 参数量与架构假设 | `01` parameter slides PDF 页序 6-14、16-24 |
| FLOPs 与输入 embedding 口径区别 | `01` PDF 页序 26-35；原稿第 27 页按 one-hot 稠密乘法计输入 embedding，笔记采用实际查表口径 |
| 训练显存、激活与例子 | `02` memory slides PDF 页序 4-5、12-17；7B 的 2 GB 激活另见第 10 讲课件 |
| Online softmax、融合与 HBM | `03` FlashAttention slides PDF 页序 19-24、27-39；IO 适用条件补充自原论文 |

下一步在同一显存框架中审视 Adam、二阶近似和优化器状态：[[Lecture-09_Advanced-Optimizers]]。
