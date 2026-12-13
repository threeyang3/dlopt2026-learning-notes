# 第 3 讲：线性代数 II——Jacobian、矩阵函数、范数与 SVD

> **课程定位**：2026 年课程核心数学基础。
>
> 配套文件：`materials/Lecture-03_Linear-Algebra-II/01_jacobian-hessian-chain-rule_notes.pdf`、`02_inner-product-matrix-functions-backprop_notes.pdf`、`03_norms-svd_notes.pdf`

## 学习目标

把标量梯度扩展到向量值函数，掌握链式法则和反向传播的矩阵形式；理解正定、内积、范数、对偶范数与 SVD；能据此判断低秩、谱约束和权重衰减为何常有优化意义。

## 1. Jacobian 与链式法则

**核心掌握。** 对 $f:\mathbb R^n\to\mathbb R^m$，Jacobian 是 $m\times n$ 矩阵：

$$
[J_f(x)]_{ij}=\frac{\partial f_i(x)}{\partial x_j}.
$$

若 $z=g(x)$、 $y=f(z)$，则局部线性化是

$$
dy=J_f(z)\,dz=J_f(g(x))J_g(x)\,dx.
$$

因此链式法则为

$$
J_{f\circ g}(x)=J_f(g(x))J_g(x).
$$

梯度是标量输出时的 Jacobian 转置（列向量约定），Hessian 是梯度的 Jacobian：

$$
H_f(x)=J_{\nabla f}(x).
$$

## 2. 向量化、Softmax 与反向传播

**核心掌握反向传播的维度与复用。** 对一个 Transformer 层或任意计算图，训练需要“损失对各层中间量的导数”。反向模式自动微分的核心是：

1. 前向保存或重算中间量；
2. 从标量损失开始，按逆拓扑顺序传递梯度；
3. 每步使用局部 Jacobian 的转置作用在上一层梯度上。

若 $W\in\mathbb R^{m\times n}$、 $y\in\mathbb R^n$、 $z=Wy\in\mathbb R^m$，标量损失的导数采用列梯度，则

$$
\frac{\partial L}{\partial y}=W^\top\frac{\partial L}{\partial z},
\qquad
\frac{\partial L}{\partial W}=\frac{\partial L}{\partial z}y^\top.
$$

这解释了为什么全参数训练要保存激活：反向传播需要它们；零阶方法试图用仅前向查询绕开这一点，见 [[Lecture-11_Zeroth-Order-Optimizers#2. 用函数值估计梯度|第 11 讲]]。

Softmax 把分数向量变成概率向量。要区分两个问题，先看输出形状。对各个概率求导得到一个矩阵，对最终的标量损失求导得到一个列向量。

### 只动一个输入或一个权重

**推导 · 只提高一个分数，为什么其他类别的概率也会变？**

**第 1 步 · 分开检查分子和分母**

记分数为 $z$，概率为 $p$。为了看清哪些项依赖第 $j$ 个分数，先把共同的分母记作 $D$。

$$
p_i=\frac{e^{z_i}}{D},\qquad D=\sum_k e^{z_k}.
$$

只改 $z_j$ 时，分子只有在 $i=j$ 时才变，分母始终会变。用 $\delta_{ij}$ 表示下标相同取 1、否则取 0，就有

$$
\frac{\partial e^{z_i}}{\partial z_j}=\delta_{ij}e^{z_i},
\qquad \frac{\partial D}{\partial z_j}=e^{z_j}.
$$

**第 2 步 · 让商法则保留两条变化路径**

第一项来自分子，第二项来自分母。把 $e^{z_i}/D$ 和 $e^{z_j}/D$ 换回概率，得到

$$
J_{ij}=\frac{\delta_{ij}e^{z_i}D-e^{z_i}e^{z_j}}{D^2}
=p_i(\delta_{ij}-p_j).
$$

当 $i\ne j$ 时，第一项为零，变化率只剩 $-p_i p_j$。所以即使第 $i$ 个分数不动，它分到的概率也会减少。

**第 3 步 · 将所有分量排成矩阵**

$p_i\delta_{ij}$ 只出现在对角线上，而 $p_ip_j$ 是外积 $pp^\top$ 的第 $(i,j)$ 项。用 $s$ 表示同一个分数向量时，得到

$$
J_{\mathrm{softmax}}(s)=\mathrm{Diag}(p)-pp^\top.
$$

行对应输出概率，列对应输入分数，两个维度都等于类别数。所有概率之和恒为 1，因此每列的和都应为零。

**算例** 三类概率为 $(0.5,0.3,0.2)$。只增加第一个分数，第一列的变化率依次为 $0.5(1-0.5)=0.25$、 $-0.3\times0.5=-0.15$ 和 $-0.2\times0.5=-0.10$。后两类减少的速率相加，恰好抵消第一类增加的速率。

若上一层是 $z=Wx+b$，就有 $dp=J\,dz$。固定参数、只动输入时 $dz=W\,dx$。只动偏置时 $dz=db$。因此对输入和偏置的雅可比分别为 $JW$ 和 $J$。若 $W$ 有 $m$ 行、 $n$ 列，它们的形状分别为 $m\times n$ 和 $m\times m$。

若只把第 $a$ 行第 $b$ 列的权重增加 $t$，只有 $z_a$ 增加 $tx_b$。沿这条路径求导得 $\partial p_i/\partial W_{ab}=J_{ia}x_b$。同样可用 $p_1+\cdots+p_m=1$ 核对各输出分量的导数之和。

若再接上交叉熵 $L=-\sum_iq_i\log p_i$，其中 $\sum_iq_i=1$，就要按链式法则把每个概率对损失的影响加起来。

$$
\frac{\partial L}{\partial z_j}
=-\sum_i\frac{q_i}{p_i}p_i(\delta_{ij}-p_j)
=-q_j+p_j\sum_iq_i=p_j-q_j.
$$

因此 $\nabla_sL=p-q$ 是交叉熵对 logits 的梯度。向量的 log-sum-exp 则满足

$$
\mathrm{LSE}(s)=\log\sum_j e^{s_j},
\qquad
\nabla\mathrm{LSE}(s)=\mathrm{softmax}(s).
$$

这是梯度关系，不能由此推断两个函数互逆，也不能无条件推广到矩阵函数。

#### 给所有分数加上同一常数

把每个 $z_j$ 换成 $z_j+c$，分子和分母都有公因子 $e^c$，约去后得到原来的 $p_i$。从雅可比看，这个改动沿全 1 向量，输出 $i$ 的变化率是第 $i$ 行之和，即 $\sum_j p_i(\delta_{ij}-p_j)=p_i(1-\sum_jp_j)=0$。

### 穿过激活函数再反传一层

**推导 · 反传时，误差怎样穿过两层权重？**

**第 1 步 · 沿前向路径记下三个中间量**

设输入、隐藏层和输出的维度依次为 $n,m,r$。选一条末层没有激活的短链，把激活前的 $h$ 和激活后的 $z$ 分开写。

$$
x\to h=Ux\to z=\sigma(h)\to o=Vz\to L=\ell(o).
$$

求权重梯度要用该层的输入，求激活导数要用激活前的数值，所以前向保存 $x,h,z$，或在需要时重算它们。

**代入** 先用标量走一遍。取 $x=2$、 $U=3$、 $\sigma(t)=t^2$、 $V=0.5$，得到 $h=6$、 $z=36$、 $o=18$。

**第 2 步 · 在输出处启动反传**

若标量损失在当前输出处可微，先求 $r$ 维列梯度 $g=\nabla\ell(o)$。例如 $\ell(o)=\|o-y\|^2/2$ 给出 $g=o-y$。若一维损失取 $\ell(o)=|o|$ 且 $o=0$，左右导数不同，就无法用普通梯度启动这条递推。

**代入** 目标取 $y=17$，半平方损失为 $0.5$，输出梯度为 $g=18-17=1$。

**第 3 步 · 在末层分别求权重梯度和输入梯度**

固定 $z$ 改变 $V$，输出变化为 $(dV)z$。固定 $V$ 改变 $z$，输出变化为 $V\,dz$。用 $g$ 分别衡量两种变化对损失的影响，得到

$$
\nabla_V L=gz^\top\in\mathbb R^{r\times m},
\qquad \nabla_z L=V^\top g.
$$

前一个结果留给末层更新权重，后一个结果继续向前一层传递。

**第 4 步 · 穿过激活，再求前一层的权重梯度**

若激活逐元素作用且在计算点可导，它的雅可比矩阵只有对角元可能非零。每个分量只需乘自己的导数，记对应分量相乘为 $\odot$。

$$
\delta=\nabla_h L=(V^\top g)\odot\sigma'(h),\qquad
\nabla_U L=\delta x^\top\in\mathbb R^{m\times n}.
$$

若 $x$ 也由更早的激活产生，就把 $U^\top\delta$ 传给它。每层都可以用权重矩阵的形状核对梯度。

**算例** 接上面的数值，末层权重梯度为 $1\times36=36$，传给 $z$ 的梯度为 $0.5\times1=0.5$。在 $h=6$ 处，平方函数的导数为 $12$，所以 $\delta=0.5\times12=6$。再乘输入 $2$ 得到前层权重梯度 $12$，这一步用的是前层自己的输入。

#### 从单个权重读出梯度的形状

为什么权重梯度是外积？单看一层 $h=Wx$，记 $\delta_i=\partial L/\partial h_i$。保持输入固定，只动 $W_{ij}$。从 $h_i=\sum_j W_{ij}x_j$ 可见，只有第 $i$ 个输出变化，变化率是 $x_j$。因此 $\partial L/\partial W_{ij}=\delta_i x_j$，把所有行列排回矩阵就得到 $\delta x^\top$。相似地，只动输入 $x_j$ 会影响每个 $h_i$，累加各条路径得 $\partial L/\partial x_j=\sum_i W_{ij}\delta_i$，即 $W^\top\delta$ 的第 $j$ 个分量。

#### 逐层传回误差并核对梯度形状

把这条规则叠到更深的网络时，先记第 $j$ 层收到的激活后梯度 $u_j=\nabla_{z_j}L$，再记穿过激活后的 $\delta_j=u_j\odot\sigma'(h_j)$。这一层写下 $\delta_j z_{j-1}^\top$，再把 $W_j^\top\delta_j$ 交给上一层作 $u_{j-1}$。末层若直接输出线性值，就以损失对输出的梯度作为该层的 $\delta$。逐层可用“本层输出宽度乘以上一层输出宽度”检查权重梯度。

## 3. 内积、正交与正定

**熟悉，正定性质必须掌握。**

- 标准内积： $\langle x,y\rangle=x^\top y$。
- 加权内积： $\langle x,y\rangle_M=x^\top My$，其中 $M$ 必须对称正定。
- 正定： $v^\top Mv>0,\ \forall v\ne0$。
- 正交投影：把 $x$ 投到方向 $u$ 上，使残差与 $u$ 正交。

正定矩阵定义了可用的“新距离”，也能构成优化中的局部曲率模型。协方差矩阵、 $A^\top A$ 与 Hessian（局部正定时）都常具有正半定或正定结构。

### 用平方长度控制内积

给定两个实向量 $p,b$，怎样只用它们的长度来估计内积？若 $p\ne0$，考察非负量 $\|b-tp\|_2^2$。展开后是 $\|b\|_2^2-2t\,p^\top b+t^2\|p\|_2^2$。这个二次式在 $t=(p^\top b)/\|p\|_2^2$ 处最小，代入得

$$
0\le \|b\|_2^2-\frac{(p^\top b)^2}{\|p\|_2^2},
\qquad |p^\top b|\le\|p\|_2\|b\|_2 .
$$

这就是欧氏柯西–施瓦茨不等式。等号成立恰好是最小的平方长度为零，即 $b=tp$。若 $p=0$，原不等式两端都为零，任意 $b$ 都取等。

### 在加权内积中判断取等

**推导 · 怎样从投影残差判断加权内积何时取等？**

**第 1 步 · 把偏离给定方向的程度写成平方长度**

对称正定矩阵 $H$ 定义 $\langle u,v\rangle_H=u^\top Hv$ 和 $\|v\|_H^2=v^\top Hv$。固定 $u\ne0$，让 $tu$ 沿着 $u$ 的方向移动，看它离 $v$ 最近时还剩多少误差。

$$
\|v-tu\|_H^2=v^\top Hv-2t\,u^\top Hv+t^2u^\top Hu.
$$

**第 2 步 · 找到误差最小的倍数**

对 $t$ 求导得到 $-2u^\top Hv+2t\,u^\top Hu$。正定性保证二次项系数 $u^\top Hu>0$，令导数为零就得到唯一的最小点

$$
t=\frac{u^\top Hv}{u^\top Hu}.
$$

此时 $u^\top H(v-tu)=0$，即残差与 $u$ 在这个内积下正交。

**第 3 步 · 用误差非负推出界和等号条件**

把这个 $t$ 代回去，两项合并后得到

$$
0\le\|v-tu\|_H^2
=v^\top Hv-\frac{(u^\top Hv)^2}{u^\top Hu}.
$$

两边乘以正数 $u^\top Hu$，移项得 $(u^\top Hv)^2\le(u^\top Hu)(v^\top Hv)$。这就是加权柯西–施瓦茨不等式。

只有残差为零，即 $v=tu$ 时才能取等。反过来，成比例也必然取等。若 $u=0$，直接代回原不等式，两边恒为零。第 5 讲会用这个取等条件求最优组合系数。

**算例** 取 $H=\mathrm{diag}(4,1)$、 $u=(1,0)^\top$、 $v=(2,3)^\top$。最佳倍数是 $8/4=2$，残差为 $(0,3)^\top$，平方长度为 $9$。把 $v$ 的第二个分量改为零，残差才会消失，此时等号成立。

#### 把加权内积写成欧氏内积

若题目给出 $H=G^\top G$，则 $u^\top Hv=(Gu)^\top(Gv)$。当 $G$ 满列秩时， $Gw=0$ 只可能有 $w=0$，故任意非零 $w$ 都有 $w^\top Hw=\|Gw\|_2^2>0$。另外 $H^\top=(G^\top G)^\top=H$，且 $Hw=0$ 会给出 $w^\top Hw=0$，从而 $w=0$。所以 $H$ 也可逆。

将欧氏柯西–施瓦茨不等式用于 $Gu,Gv$，再将两个平方长度写回，便得 $(u^\top Hv)^2\le(u^\top Hu)(v^\top Hv)$。若 $u\ne0$，等号恰在 $Gv=cGu$ 时成立。把它移项成 $G(v-cu)=0$，满列秩就给出 $v=cu$。若 $u=0$，两边恒为零。

## 4. 矩阵函数与矩阵微积分

**熟悉。** 标量函数可以作用在矩阵元素上，例如逐元素平方、逐元素 sigmoid；也可以借助特征分解定义矩阵函数。优化里更重要的是矩阵微分恒等式：

$$
d(XY)=(dX)Y+X(dY),
$$

$$
d\mathrm{tr}(X)=\mathrm{tr}(dX),
\qquad
d\mathrm{tr}(AX)=\mathrm{tr}(A\,dX),
$$

在两条迹公式中， $X$ 或乘积 $AX$ 分别应为方阵， $A$ 为固定矩阵；乘积微分 $d(XY)$ 本身不要求 $X$ 是方阵。若在 Frobenius 内积下已化为 $df=\mathrm{tr}(G^\top dX)$，则 $G$ 是对应梯度；因此 $\nabla_X\mathrm{tr}(X)=I$，而 $\nabla_X\mathrm{tr}(AX)=A^\top$。

矩阵微积分速查：

| 标量函数 | 变量形状 | 微分 | Frobenius 意义下的梯度形状 |
|---|---|---|---|
| $\mathrm{tr}(X)$ | $n\times n$ | $\mathrm{tr}(dX)$ | $n\times n$： $I$ |
| $\mathrm{tr}(AX)$ | $X\colon m\times n$， $A\colon n\times m$ | $\mathrm{tr}(A\,dX)$ | $m\times n$： $A^\top$ |
| $\mathrm{tr}(AXB)$ | 各因子维度相容 | $\mathrm{tr}(BA\,dX)$ | $A^\top B^\top$ |

先核对变量与结果形状，再使用转置公式；不要把微分本身误写成一个梯度。

**了解。** Fréchet 可微、Gâteaux 可微与可微性之间的完整关系；知道矩阵空间可以赋予内积和范数即可。

### 用平方根选择坐标

由第 2 讲的[实对称谱定理](Lecture-02_Linear-Algebra-I.md#实对称矩阵的正交特征基)，实对称矩阵有正交特征基。当 $A$ 还正定时，分解 $A=U\Lambda U^\top$ 中的特征值都为正。在各特征方向上把长度乘以 $\sqrt{\lambda_i}$，再回到原坐标，得到 $S=U\,\mathrm{diag}(\sqrt{\lambda_i})U^\top$。转置这个乘积时，中间的实对角阵保持不变，故 $S^\top=S$。对任意 $v\ne0$，令 $z=U^\top v$，正交性保证 $z\ne0$。于是 $v^\top Sv=\sum_i\sqrt{\lambda_i}\,z_i^2>0$，因为至少一个坐标非零。乘两次时中间 $U^\top U=I$，故 $S^2=A$。逆矩阵只需将每个 $\sqrt{\lambda_i}$ 换成倒数。例如 $A=\mathrm{diag}(9,4)$ 时 $S=\mathrm{diag}(3,2)$。

#### 把乘积送到对称矩阵的特征基

设 $S=A^{1/2}$。证明**矩阵乘积的谱性质**时，先把一份 $S$ 移到乘积的另一侧。若 $B$ 实对称，令 $T=S^{-1}(AB)S=SBS$。转置颠倒乘法次序，故 $T^\top=T$。对称矩阵有实正交特征基。若 $Tv=\lambda v$，则 $(AB)(Sv)=\lambda(Sv)$。可逆的 $S$ 将整组基送到 $AB$ 的一组特征基。

若 $T=V\Lambda V^\top$，代回 $AB=STS^{-1}$，就有 $AB=(SV)\Lambda(V^\top S^{-1})$。最后的括号恰为 $(SV)^{-1}$，所以 $SV$ 的各列给出一组实特征基。

#### 同时化简两个二次型

**推导 · 怎样用同一次换元化简两个二次型？**

**第 1 步 · 先把第一个二次型化成平方长度**

设 $A$ 实对称正定、 $B$ 同阶实对称。把 $x=Cy$ 代入 $x^\top Ax$，得到 $y^\top C^\top ACy$。可逆换元对应的变换 $C^\top AC$ 称为合同。

取上面构造的 $S=A^{1/2}$。由于 $S$ 对称可逆，先令 $x=S^{-1}z$ 就能抵消 $A=S^2$ 的两个因子。

$$
x^\top Ax=z^\top S^{-1}AS^{-1}z=z^\top z.
$$

这一步叫白化。之后只要对 $z$ 做正交换基，第一个二次型就保持不变。

**第 2 步 · 检查另一个矩阵还能否正交对角化**

同样代换后，第二个二次型变成 $z^\top Kz$，其中 $K=S^{-1}BS^{-1}$。要使用实对称谱定理，先核对转置。

$$
(S^{-1})^\top=(S^\top)^{-1}=S^{-1},\qquad
K^\top=(S^{-1})^\top B^\top(S^{-1})^\top=K.
$$

**第 3 步 · 合并两次换元并逐一验算**

取正交阵 $V$ 的列为 $K$ 的单位正交特征向量，令 $z=Vy$。沿着 $y\to z\to x$ 的顺序，得到 $C=S^{-1}V$。

$$
\begin{aligned}
C^\top AC&=V^\top(S^{-1}AS^{-1})V=I,\\
C^\top BC&=V^\top KV=\Lambda.
\end{aligned}
$$

**算例** 取 $A=\mathrm{diag}(4,1)$， $B$ 的对角元为零，两个非对角元均为 $2$。白化把第一坐标缩小一半， $K$ 的两个非对角元都变成 $1$。沿 $(1,1)^\top$ 和 $(1,-1)^\top$ 两个方向各取单位向量做基，第二个矩阵变成 $\mathrm{diag}(1,-1)$，第一个仍是单位阵。

#### 用正定性判断合同

若要判断两个矩阵能否通过合同彼此变换，先看每个非零方向的二次型符号。若 $B=C^\top AC$ 且 $C$ 可逆，则 $x\ne0$ 时 $Cx\ne0$，故 $x^\top Bx=(Cx)^\top A(Cx)>0$。合同关系也可以倒写成 $A=(C^{-1})^\top BC^{-1}$。反过来，若目标矩阵 $B$ 也正定，可以先用 $A^{-1/2}$ 把 $A$ 化为 $I$，再用 $B^{1/2}$ 把 $I$ 化为 $B$。按这个顺序取 $D=A^{-1/2}B^{1/2}$，两因子均可逆。于是 $D^\top AD=B^{1/2}(A^{-1/2}AA^{-1/2})B^{1/2}=B$。

## 5. 范数

**核心掌握常用范数及用途。**

- 1-范数： $\Vert x\Vert _1=\sum_i|x_i|$，促进稀疏。
- 2-范数： $\Vert x\Vert _2=\sqrt{x^\top x}$，欧氏长度。
- $\infty$-范数： $\Vert x\Vert _\infty=\max_i|x_i|$，最大坐标幅度。
- Frobenius 范数： $\Vert X\Vert _F^2=\sum_{ij}X_{ij}^2$，等价于把矩阵展平成向量后的 2-范数。

向量范数需满足非负且仅在零向量处为零、绝对齐次性 $\Vert cx\Vert =|c|\Vert x\Vert $ 与三角不等式。平方欧氏长度不满足绝对齐次性，所以不是范数。

矩阵算子范数定义为

$$
\Vert A\Vert _p=\max_{x\ne0}\frac{\Vert Ax\Vert _p}{\Vert x\Vert _p}.
$$

常用结论：

$$
\Vert A\Vert _1=\max_j\sum_i|A_{ij}|,
\qquad
\Vert A\Vert _\infty=\max_i\sum_j|A_{ij}|,
$$

$$
\Vert A\Vert _2=\sigma_{\max}(A).
$$

对偶范数定义为

$$
\Vert y\Vert _*=\max_{\Vert x\Vert \le1}y^\top x.
$$

它与低秩、压缩和压缩感知中的凸松弛相关。完整约束优化证明可留到专门课程。

### 从单位向量推广到任意向量

对非零输入，写 $x=\|x\|_2u$，其中 $\|u\|_2=1$。于是 $\|Ax\|_2=\|x\|_2\|Au\|_2$，第二个因子至多为单位球上的最大伸长率 $\|A\|_2$。零输入要单独代回，两端都是零。这也解释了实验中为什么只画单位圆就能比较各方向的伸长。

什么时候能拉到最大？取 $A=\mathrm{diag}(4,2)$，单位向量 $u$ 满足 $u_1^2+u_2^2=1$，故 $\|Au\|_2^2=16u_1^2+4u_2^2=4+12u_1^2$。平方长度最大为 16，对应 $u=\pm e_1$。沿第一轴的非零输入取等，其他非零输入严格小于上界。

#### 用可逆平方根验证范数

要检验 $\sqrt{x^\top Ax}$ 是否为范数，取上节的 $S=A^{1/2}$。由 $S^\top S=S^2=A$ 得 $x^\top Ax=(Sx)^\top(Sx)=\|Sx\|_2^2$，可逐条沿用欧氏范数的性质。 $S$ 可逆，故 $Sx=0$ 仅在 $x=0$ 时发生。 对实数 $c$，平方长度满足 $\|S(cx)\|_2^2=c^2\|Sx\|_2^2$，开方时 $\sqrt{c^2}=|c|$，由此得到绝对齐次性。 $\|S(x+y)\|_2=\|Sx+Sy\|_2\le\|Sx\|_2+\|Sy\|_2$ 给出三角不等式。试将 $A$ 换成 $\mathrm{diag}(1,0)$，检查哪一条会在第二个坐标方向失效。

例如验证三角不等式时，可设 $u=Sx,v=Sy$。欧氏柯西–施瓦茨给出 $u^\top v\le\|u\|_2\|v\|_2$，故 $\|u+v\|_2^2\le(\|u\|_2+\|v\|_2)^2$。两边开非负平方根，再代回 $S(x+y)$ 即可。

## 6. SVD 与低秩

**核心掌握。** 任意矩阵 $X\in\mathbb R^{m\times n}$ 可做奇异值分解

$$
X=U\Sigma V^\top,
$$

完整形式中 $U\in\mathbb R^{m\times m}$、 $V\in\mathbb R^{n\times n}$ 为正交矩阵， $\Sigma\in\mathbb R^{m\times n}$，奇异值按非增顺序排列。

非零奇异值满足

$$
\sigma_i(X)=\sqrt{\lambda_i(X^\top X)}.
$$

矩阵的 2-范数为最大奇异值；Frobenius 范数为奇异值的欧氏长度：

$$
\Vert X\Vert _F=\sqrt{\sum_i\sigma_i(X)^2}.
$$

只保留前 $r$ 个奇异值得到秩至多为 $r$ 的近似，其中 $0\le r\le\min(m,n)$。Eckart–Young 定理说明 Frobenius 范数下 SVD 截断是最佳低秩近似：

$$
\Vert X-X_r\Vert _F^2=\sum_{i>r}\sigma_i^2.
$$

该结论会成为 GaLore 的核心假设：若梯度接近低秩，就在低维子空间保存优化器状态。需要同时记住它的风险——噪声梯度未必低秩，见 [[Lecture-10_Subspace-Optimizers#2. GaLore 与其收敛风险|子空间优化]]。

## 仅作了解

- 核范数（奇异值之和）和更一般的 Schatten 范数。
- SVD 的完整存在性证明、奇异值扰动界。
- 所有对偶范数公式；先熟记 $\Vert \cdot\Vert _1\leftrightarrow\Vert \cdot\Vert _\infty$ 与 $\Vert \cdot\Vert _2$ 自对偶。

## 自测

1. 写出 $f(x)=W_2\sigma(W_1x)$ 的两步链式 Jacobian。
2. 为什么反向传播需要缓存激活？
3. 矩阵 2-算子范数与最大奇异值是什么关系？
4. 若奇异值快速衰减，截断 SVD 会带来什么近似误差？

## 资料定位

| 主题 | 原始资料位置 |
|---|---|
| Jacobian、softmax、LSE、链式法则 | `01` notes PDF 页序 1、3-6；链式法则后续例题见 7-10 |
| 内积、谱定理、Frobenius 微分和乘积反传 | `02` notes PDF 页序 1-3、15-22；迹梯度表为微分规则的整理 |
| 范数、算子范数、SVD 与对偶范数 | `03` notes PDF 页序 1-2、6-7、9-14、14-18 |

截断 SVD 的最佳近似式是补充的 Eckart–Young 结论；课件重点推导 SVD、范数和对偶范数，未将该最佳近似证明作为已核实的原稿定理。

基础代数结束后，学习随机变量与期望：[[Lecture-04_Probability-and-Statistics]]。

