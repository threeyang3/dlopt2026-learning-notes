# 第 7 讲：Seq2Seq、Attention 与 Transformer

> **课程定位**：2026 年课程核心 Transformer 基础；复用 DLOpt 2024 课件。
>
> 配套文件：`materials/Lecture-07_Transformer-and-LLM-I/01_transformer-attention_slides.pdf`

## 学习目标

理解从 RNN encoder-decoder 到 attention、self-attention、multi-head attention 和 Transformer 的演化；能写出 attention 矩阵形式和计算复杂度，并能解释位置编码、残差、LayerNorm 与因果掩码的作用。

## 1. Seq2Seq 与 RNN 的瓶颈

**核心掌握问题，熟悉历史结构。** Seq2Seq 用编码器把输入序列压成隐状态，再由解码器逐 token 输出。典型 RNN 的问题包括：

- 长距离信息必须经过固定大小隐状态，形成信息瓶颈。
- 两个远距离 token 的交互路径随距离线性增长。
- 时间步串行，GPU 并行度低，训练长序列慢。

Attention 不取代全部结构，而是让解码器在每一步直接读取编码器所有隐藏状态，缩短远距离依赖路径。现代 LLM 常为 decoder-only，但 encoder-decoder 和 cross-attention 仍用于翻译、检索增强与多模态模型。

## 2. Attention 是加权平均

**核心掌握。** 给定 decoder 当前查询 $s$ 和 encoder 状态 $h_i$，先算相关性分数，再归一化：

$$
e_i=\mathrm{score}(s,h_i),\qquad
\alpha_i=\frac{\exp(e_i)}{\sum_j\exp(e_j)},
$$

$$
c=\sum_i\alpha_i h_i.
$$

常见加性分数 $e_i=v^\top\tanh(W_1s+W_2h_i)$，乘性分数 $e_i=s^\top Wh_i$。输出是所有 value 的加权平均，权重可解释为“当前步把注意放到哪里”。

## 3. Self-Attention

**核心掌握矩阵公式。** 先盯住一个查询位置。要算这一行输出，先找它能看哪些位置，再按相关程度混合那些位置的值。

**推导 · 因果掩码怎样改变一行注意力？**

**第 1 步 · 先列出每个位置的查询、键和值**

用 $X\in\mathbb R^{N\times d_{\mathrm{model}}}$ 表示 $N$ 个 token，每行一个。用三组线性映射分别产生查询、键和值。

$$
Q=XW_Q,\qquad K=XW_K,\qquad V=XW_V.
$$

查询和键要做内积，所以宽度必须相同。取 $W_Q,W_K\in\mathbb R^{d_{\mathrm{model}}\times d_k}$、 $W_V\in\mathbb R^{d_{\mathrm{model}}\times d_v}$，就有 $Q,K\in\mathbb R^{N\times d_k}$、 $V\in\mathbb R^{N\times d_v}$。值的宽度 $d_v$ 可以和 $d_k$ 不同。

**第 2 步 · 算出匹配分数，先遮掉未来位置**

把第 $i$ 行查询与第 $j$ 行键做内积，除以 $\sqrt{d_k}$，控制点积随维数增长造成的数值方差。所有查询与所有键两两配对，得到 $N\times N$ 个分数。

$$
S_{ij}=\frac{q_i^\top k_j}{\sqrt{d_k}}+M_{ij},
\qquad
M_{ij}=\begin{cases}
0 & j\le i,\\
-\infty & j>i.
\end{cases}
$$

这里 $q_i,k_j$ 分别是对应行转成的列向量。因果掩码保留当前位置及其过去，让未来位置在取指数后变成零。

**代入** 三个词中，第二个词的缩放分数为 $(0,\log 2,\log 3)$。加上掩码后得到 $(0,\log 2,-\infty)$，取指数得到 $(1,2,0)$。

**第 3 步 · 只在可见位置之间分配权重**

同一行的分数取指数后除以该行的和。每行至少要有一个未屏蔽的有限分数，否则整行都是 $-\infty$，分母为零，普通 softmax 未定义。

$$
\mathrm{Attn}(Q,K,V)
=\mathrm{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}+M\right)V.
$$

左边的权重矩阵有 $N$ 行、 $N$ 列，右乘 $N\times d_v$ 的 $V$，输出形状为 $N\times d_v$。每个查询都得到一个宽度为 $d_v$ 的加权平均。

**算例** 取三个标量值 $(3,6,12)$。第二行权重为 $(1/3,2/3,0)$，输出是 $3/3+2\times6/3=5$。若不遮未来，分母变成 $6$，输出为 $(3+12+36)/6=8.5$。

单个 self-attention 层的主要计算是 $QK^\top$ 和 softmax 权重乘 $V$，复杂度约为

$$
O(N^2d),
$$

显式存储 $N\times N$ 注意力矩阵需 $O(N^2)$ 内存。长上下文的主要挑战来自这里，FlashAttention 见 [[Lecture-08_Transformer-and-LLM-II#3. FlashAttention：减少 HBM 访问|第 8 讲]]。

上述复杂度专指 attention 核心并假定 $d_k,d_v$ 同阶为 $d$，不包含输入/输出投影的 $O(Nd_{\mathrm{model}}^2)$ 成本。多头时要计入各头，不能把单头显式矩阵大小当作整个模型显存。

## 4. 为什么需要多头

**核心掌握结构。** 不同的头在不同子空间学习关注模式，可以同时捕捉词法、句法和指代等关系。

**推导 · 多个头各算一份输出，怎样拼回模型宽度？**

**第 1 步 · 让各头分别投影同一份输入**

每个头有自己的 $W_Q^{(i)},W_K^{(i)},W_V^{(i)}$。先在线性投影中选出该头要比较和传递的特征。

$$
Q_i=XW_Q^{(i)},\qquad
K_i=XW_K^{(i)},\qquad
V_i=XW_V^{(i)}.
$$

**第 2 步 · 分头计算各自的权重**

每个头独立计算匹配分数和行 softmax，得到自己的加权平均。若每头值向量宽度为 $d_v$，每个头的输出就是 $N\times d_v$。

$$
\mathrm{head}_i
=\mathrm{Attn}(Q_i,K_i,V_i).
$$

**第 3 步 · 保持位置不动，沿特征维拼接**

第一个词在各头的结果应放在同一行。拼接 $a$ 个头后，行数仍为 $N$，宽度变为 $ad_v$。再用 $W_O\in\mathbb R^{ad_v\times d_{\mathrm{model}}}$ 混合各头信息，恢复原宽度。

$$
\mathrm{MHA}(X)
=\mathrm{Concat}(\mathrm{head}_1,\ldots,\mathrm{head}_a)W_O.
$$

**算例** 取 $4$ 个词、 $2$ 个头，每头输出宽度为 $2$。两份 $4\times2$ 的矩阵沿列拼成 $4\times4$，再乘 $4\times4$ 的输出矩阵，每个词仍占一行。

头数与每头宽度影响参数、FLOPs 与 KV Cache，见 [[Lecture-14_Efficient-Fine-Tuning-and-Inference#3. 自回归推理与 KV Cache]]。

## 5. 位置编码、残差与非线性的必要性

**核心掌握四个作用。**

1. **位置编码与因果掩码**：不含位置信号且使用全连接双向注意力时，self-attention 对 token 排列具有等变性，不能凭该结构区分绝对顺序。固定的因果掩码则引入非对称可见关系，不能直接套用前一种情形的结论。位置编码显式提供位置信息，因果掩码限制信息流向，二者机制不同；但不能断言所有因果 Transformer 都必须使用显式位置编码。已有研究发现不带显式位置编码的因果语言模型也能学习隐式位置信息，见 [Haviv 等（2022）](https://aclanthology.org/2022.findings-emnlp.99/)。这不保证任意模型删除位置编码后性能不变，也不保证长度外推能力相同。可学习位置向量、正弦编码或 RoPE 的选择需结合架构、任务和长度泛化要求。
2. **非线性**：在注意力权重固定的条件下，attention 输出对 $V$ 是线性的；输入投影本身是线性的，但 $QK^\top$ 中输入相关因子的乘积以及 softmax，使完整 self-attention 通常成为输入 $X$ 的非线性函数。前馈网络与激活函数进一步增加表达能力。
3. **残差连接**：每层输出写为 $x+\mathrm{Sublayer}(x)$，让信息和梯度有直接通道，深层网络更容易训练。
4. **归一化**：LayerNorm 对单个 token 的特征做标准化，稳定激活尺度；Pre-LN/Norm 差异影响深层训练稳定性。

## 6. Transformer 结构

**核心掌握数据流。**

1. token 经 embedding 加上位置信息；
2. 每层先做 self-attention；
3. 接残差与归一化；
4. 通过两层 MLP（常把宽度扩为 $4d$）；
5. 再接残差与归一化；
6. 最后经语言模型头输出词表 logits。

Encoder 不遮蔽未来，Decoder 用因果 mask；Encoder-Decoder 模型在 decoder 中还有 cross-attention，其 query 来自 decoder，key/value 来自 encoder。

## 7. 计算与表达力的取舍

Attention 能直接连接任意两 token，并行度高，但稠密核心计算随长度二次增长，朴素实现还显式存储二次大小矩阵；RNN 则沿时间串行。FlashAttention 保留精确稠密 attention，主要改变 IO/存储；稀疏和线性 attention 才改变连接或计算形式，不能把三者都当成精度与成本的同一种折中。

## 仅作了解

- 所有 positional encoding 的三角恒等式与 RoPE 的完整推导。
- Transformer 论文中的每个 BLEU 指标和对机器翻译实验的历史比较。
- LayerNorm 的变体细节；先掌握“稳定尺度”和放置位置。

## 自测

1. 写出缩放点积 attention，并解释三个矩阵的维度。
2. 无位置信号的全连接双向 self-attention 有什么置换对称性？为什么不能据此断言所有因果 Transformer 都必须使用显式位置编码？
3. 因果 mask 如何保证自回归训练不看到未来？
4. $N$ 从 1,000 增至 10,000，显式注意力矩阵约增长多少倍？

## 资料定位

| 主题 | 原始资料位置 |
|---|---|
| Seq2Seq、RNN 瓶颈、分数与加权和 | PDF 页序 10-13、16、25、29-30 |
| Self-attention、行 softmax、缩放 | PDF 页序 36-40；本笔记另显式列出矩阵维度与 mask 条件 |
| 位置、非线性、多头与 Transformer | PDF 页序 45-59、60-65 |
| 交叉注意力 | PDF 页序 66-67；复杂度为按矩阵乘法维度的补充分析 |

下一讲把这些维度变成参数、FLOPs 和显存公式：[[Lecture-08_Transformer-and-LLM-II]]。


补充先修阅读：[[Supplement-Language-Models]]（词嵌入、n-gram、RNN 与 next-token 交叉熵；不改变本讲课程定位）。
