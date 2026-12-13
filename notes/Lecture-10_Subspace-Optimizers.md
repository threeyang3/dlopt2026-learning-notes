# 第 10 讲：子空间、坐标与分块优化

> **课程定位**：2026 年课程核心子空间与分块优化。官网明确列出 Adam-mini、内存高效优化器、块坐标下降和分块训练；Adam-mini 的详细状态分析在 [[Lecture-09_Advanced-Optimizers]]。
>
> 配套文件：`materials/Lecture-10_Subspace-Optimizers/01_golore-rso_slides.pdf`、`02_block-coordinate-descent_slides.pdf`、`03_block-wise-lisa_slides.pdf`

## 学习目标

掌握低秩投影、随机子空间、块坐标下降和分块训练的共同结构；能说明 GaLore 为什么可能失稳、GoLore/RSO 怎样补足、块训练为什么省激活但可能更慢。本讲是把 [[Lecture-09_Advanced-Optimizers]] 的“压缩状态”推进到“只沿低维方向更新”的关键。

## 1. 子空间优化的统一框架

**核心掌握。** 原问题 $\min_x f(x)$ 若只在 $r\ll d$ 维子空间中更新，可写成

$$
x=\bar x+Pz,\qquad
\min_z f(\bar x+Pz),
$$

其中 $P\in\mathbb R^{d\times r}$， $P^\top P=I$。对应的投影梯度为

$$
\nabla_z f=P^\top\nabla_x f.
$$

真正更新全空间参数时再映回 $P\nabla_z f$。子空间方法省的是该子空间中的梯度、优化器状态以及可能的激活；它不自动让前向模型变便宜。

随机坐标下降是极端例子：每个子空间只选一个坐标方向。随机子空间则每次选择较大但低秩的块，兼顾可并行性与低维优化。

## 2. GaLore 与其收敛风险

**核心掌握动机和缺陷。** GaLore 观察到大模型梯度可能呈低秩，于是对矩阵梯度 $G$ 做低秩投影。若 $P_r$ 由 $G$ 的前 $r$ 个左奇异向量组成，则在子空间里维护 Adam 状态：

$$
\tilde g=P_r^\top G,\qquad
W\leftarrow W-\eta P_r\mathrm{Adam}(\tilde g).
$$

对只投影左侧的 $m\times n$ 梯度，两个 Adam 状态各有 $rn$ 个元素，投影基有 $mr$ 个元素；合计 $2rn+mr=O(r(m+n))$。当 $r\ll\min(m,n)$ 时比全矩阵状态小，不能仅凭 $r<m$ 就断言远小。模型权重仍有 $mn$ 个元素，计算投影时还可能临时生成完整梯度。为避免每步 SVD，实际周期性刷新 $P_r$；换基后的历史状态也需按算法约定处理。

**风险：** 当 SGD 噪声主导梯度时，大奇异值不一定代表下降所需的真实梯度；SVD 可能追踪噪声主导的坐标，投影掉真正重要的方向。此时方法可能停在一个不理想的点，不能从噪声假设直接推出收敛到原目标最优。

讲义给出一条重要判断链：

$$
\text{梯度低秩}+\text{噪声较弱}
\Rightarrow\text{SVD 子空间可能可靠};
$$

$$
\text{接近极小点、噪声主导}
\Rightarrow\text{GaLore 投影可能失真}.
$$

## 3. GoLore 与混合策略

**熟悉。** GoLore 引入随机子空间，降低某个重要方向一直被噪声排除的风险。它可以替代 SVD 投影，也可以和它分阶段配合。

- 训练早期使用 GaLore：梯度信号明显，SVD 能抓住主要方向；
- 训练后期使用 GoLore：信号变弱时用随机投影，保持可学习性；
- 根据阶段或梯度统计决定切换。

**推导 · 随机投影无偏，为什么单次误差还会很大？**

**第 1 步 · 找出投影平均留下的比例**

固定梯度 $g\in\mathbb R^d$。取随机矩阵 $P\in\mathbb R^{d\times r}$，其中 $1\le r\le d$，列向量满足 $P^\top P=I_r$。先投到子空间，再映回原空间，得到 $PP^\top g$。

记 $Q=PP^\top$。假设抽样在平均意义上对各方向一视同仁，即 $\mathbb E[Q]=aI_d$。为了求 $a$，用迹数一数保留了几个方向。

$$
ad=\mathbb E[\mathrm{tr}(PP^\top)]
=\mathbb E[\mathrm{tr}(P^\top P)]=r.
$$

所以 $\mathbb E[PP^\top]=(r/d)I_d$，平均投影只留下原梯度的 $r/d$。

**第 2 步 · 放大保留下来的分量**

乘上刚才比例的倒数，就能抵消平均缩小的效果。

$$
\widehat g=\frac dr PP^\top g.
$$

**代入** 在二维平面中等概率选一条坐标轴。若 $g=(3,4)^\top$，原始投影可能为 $(3,0)^\top$ 或 $(0,4)^\top$。把它们各自乘 $2$，得到 $(6,0)^\top$ 或 $(0,8)^\top$，两者的平均恰为 $g$。

**第 3 步 · 算放大后向量的平方长度**

正交投影满足 $Q^\top=Q$ 和 $Q^2=Q$，所以 $\Vert Qg\Vert_2^2=g^\top Qg$。这让我们只需用到第 1 步求出的期望。注意缩放系数也要平方。

$$
\begin{aligned}
\mathbb E\Vert\widehat g\Vert_2^2
&=\left(\frac dr\right)^2g^\top\mathbb E[Q]g\\
&=\frac dr\Vert g\Vert_2^2.
\end{aligned}
$$

**第 4 步 · 减去平均方向本身的平方长度**

展开误差平方，中间项的期望是 $-2g^\top\mathbb E[\widehat g]=-2\Vert g\Vert_2^2$。再加回常数项 $\Vert g\Vert_2^2$，合计只需减去一次原梯度的平方长度。

$$
\mathbb E[\widehat g]=g,\qquad
\mathbb E\Vert\widehat g-g\Vert_2^2
=\left(\frac dr-1\right)\Vert g\Vert_2^2.
$$

**算例** 两种可能的误差分别是 $(3,-4)^\top$ 和 $(-3,4)^\top$。它们平均为零，平方长度却都是 $3^2+4^2=25$。代入公式也得到 $(2/1-1)\times25=25$。这里降低秩会增大均方误差，却不必引入统计偏差。

**边界。** 若 $g$ 也是随机量，需在给定 $g$ 后仍满足上述各向同性条件。任意选基、依赖当前梯度的 SVD 投影或缩放不正确的估计都可能有偏。即使线性估计无偏，经过 Adam 等非线性变换后的更新也不自动无偏。低秩状态占用多少显存，仍要另算。

## 4. RSO：随机子空间优化

**熟悉。** RSO（Randomized Subspace Optimization）每轮随机选一个子空间，把参数限制在低维 $\mathcal S$ 中求解近似子问题，再返回全空间。它可看成随机坐标下降的推广：

$$
\text{随机选坐标}\quad\to\quad\text{随机选低维子空间}.
$$

由于子问题维度小，梯度、优化器状态甚至部分激活可缩小。课件 PDF 页序 42-47 的 RSO 子问题含二次正则项，并展示用 Adam 求解；若改用零阶估计求解，则属于另一种设计，可结合 [[Lecture-11_Zeroth-Order-Optimizers#4. 从 MeZO 到 LOZO]] 理解。代价是近似子问题、投影和参数回到全空间的计算。

为避免将它误读为无正则的任意低秩更新，原稿矩阵子问题为

$$
\widetilde B_k\approx\arg\min_{B\in\mathbb R^{r\times n}}
\left\lbrace f(X_k+P_kB)+\frac{\Vert B\Vert_F^2}{2\eta_k}\right\rbrace,
\qquad X_{k+1}=X_k+P_k\widetilde B_k,
$$

其中 $X_k\in\mathbb R^{m\times n}$、 $P_k\in\mathbb R^{m\times r}$、 $\eta_k>0$，基在本次内循环固定。正则项不自动使任意非凸子问题强凸，还要足以抵消其负曲率；近似求解质量也影响收敛，不能把任意一次 Adam 步当作精确最小化。

**重点判断：** 哪种方法节省的是什么？

| 方法 | 主要压缩对象 | 是否需要投影/分解 |
|---|---|---|
| GaLore | 梯度和 Adam 状态 | 周期性 SVD |
| GoLore | 投影对噪声的适应性 | 随机基 |
| RSO | 梯度、优化器状态与部分激活 | 随机子空间子问题 |
| Adam-mini | 优化器二阶状态 | 结构分组 |
| Adafactor | 矩阵二阶状态 | 行列因子 |

## 5. 块坐标下降

**核心掌握。** 把变量分成块 $x=(x_1,\ldots,x_s)$，每次只更新一个块：

$$
x_{i_k}^{k+1}=\arg\min_{\xi}
f(x_1^k,\ldots,x_{i_k-1}^k,\xi,x_{i_k+1}^k,\ldots,x_s^k),
\qquad
x_j^{k+1}=x_j^k\quad(j\ne i_k).
$$

这是**精确块最小化**，要求该块最小值能取到；有多个最小点时选其中一个。另有一种更简单、但需要单独分析的更新是**块梯度下降**：

$$
x_{i_k}^{k+1}=x_{i_k}^k-\gamma_k\nabla_{i_k}f(x^k),
\qquad
x_j^{k+1}=x_j^k\quad(j\ne i_k).
$$

也可做块 proximal 更新。三个关键问题是：

1. **选哪个块？** 循环、shuffle、均匀随机或 Gauss–Southwell（选梯度最大块）。
2. **块内是否容易求最小？** LASSO 单坐标有闭式 soft-threshold 更新；
3. **是否可扩展？** 坐标友好结构使一次块更新成本约为完整更新的 $1/s$，而不是重算整图。课件中的 $s$ 是块数；不能把这一相对成本写成普遍的 $O(s)$ 绝对成本。

下面的速率对应**均匀随机选块的块梯度下降**。设 $f$ 连续可微且有下界 $f^\star=\inf_x f(x)>-\infty$。变量分成 $s$ 个互不重叠的欧氏坐标块。

**推导 · 每次只改一个块，怎样约束整个梯度的大小？**

**第 1 步 · 算选中的块能让目标下降多少**

固定其他块，假设 $\nabla_i f$ 关于第 $i$ 块变量是 $L_i$-Lipschitz 的。于是只在这一块移动 $u$ 时，块光滑性给出目标变化的上界。记 $g_i=\nabla_i f(x^k)$，上界的两项分别是沿梯度的线性变化和曲率带来的修正。

$$
f(x^{k+1})-f(x^k)\le g_i^\top u+\frac{L_i}{2}\Vert u\Vert^2.
$$

对选中的块 $i_k$，使用**精确块梯度**，代入 $u=-\gamma g_{i_k}$。线性项带来 $-\gamma\Vert g_{i_k}\Vert^2$，二次项返还一部分。

$$
f(x^{k+1})\le f(x^k)
-\gamma\left(1-\frac{L_{i_k}\gamma}{2}\right)\Vert \nabla_{i_k}f(x^k)\Vert ^2.
$$

**第 2 步 · 给所有块选一个共同的安全步长**

记 $L_{\max}=\max_iL_i>0$。采用固定步长 $\gamma_k=\gamma$，取 $0\lt \gamma\le1/L_{\max}$。这样无论抽中哪个块，都有 $1-L_{i_k}\gamma/2\ge1/2$，至少能保留线性项预测的下降量的一半。

**第 3 步 · 把抽中各个块的结果取平均**

给定本轮选块前的历史 $\mathcal F_k$，当前位置已知，每个块被选中的概率为 $1/s$。由于各块互不重叠，所有块梯度的平方长度加起来正好是完整梯度的平方长度。

$$
\mathbb E[\Vert g_{i_k}\Vert^2\mid\mathcal F_k]
=\frac1s\sum_{i=1}^s\Vert g_i\Vert^2
=\frac1s\Vert\nabla f(x^k)\Vert^2.
$$

因此平均每步的下降量里出现了 $1/s$。

$$
\mathbb E[f(x^{k+1})\mid\mathcal F_k]
\le f(x^k)-\frac{\gamma}{2s}\Vert \nabla f(x^k)\Vert ^2.
$$

**第 4 步 · 把有限的总下降量分到每一步**

对上式再取全期望，把第 $0$ 步到第 $K-1$ 步的不等式相加， $K\ge1$。中间各步的期望函数值相互抵消，只留下起点和终点。函数值不能低于 $f^\star$，所以总下降量最多为 $\Delta_0=f(x^0)-f^\star$。

$$
\frac{\gamma}{2s}\sum_{k=0}^{K-1}\mathbb E\Vert\nabla f(x^k)\Vert^2
\le f(x^0)-\mathbb E[f(x^K)]\le\Delta_0.
$$

两侧除以 $\gamma K/(2s)$ 得到平均值的界。最小值不会大于平均值，于是

$$
\min_{0\le k\lt K}\mathbb E\Vert \nabla f(x^k)\Vert ^2
\le\frac1K\sum_{k=0}^{K-1}\mathbb E\Vert \nabla f(x^k)\Vert ^2
\le\frac{2s\Delta_0}{\gamma K}.
$$

**第 5 步 · 代入允许的最大固定步长**

右端与 $\gamma$ 成反比。选 $\gamma=1/L_{\max}$，能让这条界在允许的步长内最小。

$$
\min_{0\le k\lt K}\mathbb E\Vert \nabla f(x^k)\Vert ^2
\le\frac{2sL_{\max}\Delta_0}{K}.
$$

**算例** 设 $s=2$， $L_{\max}=4$， $\Delta_0=3$。取步长 $1/4$，走 $100$ 步，上界是 $2\times2\times4\times3/100=0.48$。这保证前 $100$ 个迭代点中至少有一个点的梯度平方范数期望不超过 $0.48$。若步长减半，同样步数的界就放宽到 $0.96$。

**重点掌握。** 一般固定步长的界含 $1/\gamma$，不能略去。这里的随机性来自选块，不含随机梯度噪声。精确块最小化、随机块梯度或 proximal 方法各有自己的收敛条件。下降引理与求和思路可回看 [[Lecture-05_Gradient-Descent]]。

**原稿对照：** block-coordinate slides PDF 页序 12-15 给出块光滑性和证明；第 14 页明确取 $\alpha_k=1/L_{\max}$。本笔记先保留一般固定步长，再给该特例，并将原稿 $K+1$ 项求和改为 $K$ 项，误差量和常数配套转换。

## 6. 分块/逐层训练 LISA

**核心掌握系统层面收益与代价。** LISA 冻结大部分 Transformer 块，每次只训练一个或少量层，然后切换。它节省：

- 非激活层参数的梯度和优化器状态；
- 部分反向传播所需的中间激活；
- 单块优化器工作时的一部分内存。

**激活的边界：** 冻结权重不等于可以停止整条反向链。若还要更新更早的层，梯度仍需通过后面的冻结层；节省多少激活依赖算子需要保存什么及重计算策略。课件 PDF 页序 21-24 用 MLP 和 Attention 说明了这一点。

每次只更新部分层会造成层间更新不同步；课件第 25-26 页的实验显示收敛较慢，因此将其主要用于微调。它不保证所有任务都比全参数训练慢，也不由此得到“不能预训练”的普遍定理。

这与你从 [[Lecture-08_Transformer-and-LLM-II#4. 训练显存五分量|Transformer 显存五分量]] 得到的结论应一致：冻结层主要省梯度和状态，仍要保留模型权重；梯度检查点则是用计算换激活，属于不同技术。

## 仅作了解

- GaLore/GoLore 的具体收敛误差项、随机投影非零恢复界。
- RSO 的具体子问题求解器和所有超参数。
- LASSO 坐标更新公式的每次迭代推导；能说清“只需一行特征更新即可保持坐标友好”即可。

## 常见误解

- 若 $P\in\mathbb R^{d\times r}$、 $G\in\mathbb R^{d\times n}$，不能直接计算 $PG$；必须先得到 $\tilde G=P^\top G$，再回映为 $P\tilde G$。
- 随机投影保留方向信息依赖分布、缩放和维数；不能把任意低秩投影都当作无偏梯度。
- GaLore 的 SVD 投影在信噪比很低时可能追踪噪声方向。
- LISA 省梯度和激活，不等于只保留一小部分模型权重；冻结层仍要执行前向。

## 自测

1. 令 $\tilde G=P^\top G$。解释 $\tilde G$ 与 $P\tilde G$ 的维度和含义，并说明为什么不能把未经过投影的 $G$ 直接写成 $PG$。
2. 为什么基于当前梯度的 SVD 投影在噪声主导时会失效？
3. 随机坐标下降与随机子空间优化有什么共同点？
4. LISA 为什么能节省激活，却不保证与全参数训练同样快收敛？
5. 从条件下降式推导 $2s\Delta_0/(\gamma K)$，并解释为什么只有指定步长后才能写出含 $L_{\max}$ 的界。

## 资料定位

| 主题 | 原始资料位置 |
|---|---|
| GaLore 投影/状态、噪声反例、GoLore | `01_golore-rso` PDF 页序 15-16、23-28、31-34 |
| RSO 子问题、状态与激活 | `01_golore-rso` PDF 页序 42-47；本讲仅概述，原稿子问题含二次正则项 |
| 精确块最小化、随机块梯度与选块 | `02_block-coordinate` PDF 页序 5-10 |
| 块梯度收敛条件与证明、坐标友好结构 | `02_block-coordinate` PDF 页序 12-16 |
| 分块训练、激活边界与实验 | `03_block-wise-lisa` PDF 页序 13-24、25-26 |

如果连梯度都不可用，只能观察函数值，就进入 [[Lecture-11_Zeroth-Order-Optimizers]]。

