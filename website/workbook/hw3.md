## 1. 从梯度与 Hessian 证明两种损失凸

原题页码 1
先读小节
- [从残差平方求梯度，再求 Hessian](#lecture/2/残差和标量复合函数怎样求导)
- [先对带符号间隔求导，再恢复向量与矩阵](#lecture/2/标量复合损失的一阶与二阶导数)
- [对两种 Hessian 分别检验方向曲率，判断凸性](#lecture/5/用任意方向检验-hessian)

### 题目

给定 $A\in\mathbb R^{n\times d}$、 $b\in\mathbb R^n$，另有特征 $a_i\in\mathbb R^d$ 和标签 $y_i\in\{-1,1\}$。分别对 $f(x)=\|Ax-b\|_2^2$ 及 $h(x)=n^{-1}\sum_i\log(1+\exp(-y_i a_i^\top x))$ 求梯度、Hessian，并证明两者在 $\mathbb R^d$ 上凸。

### 起笔提示

平方损失可先展开或使用残差。逻辑损失先把带符号的间隔当一个实数求两次导，再把向量方向乘回来。

### 分步解答

将 $f(x)=\lVert Ax-b\rVert_2^2$ 按[残差平方的求导方法](#lecture/2/残差和标量复合函数怎样求导)展开为 $x^\top A^\top Ax-2b^\top Ax+b^\top b$，可得
$$
\nabla f(x)=2A^\top(Ax-b),\qquad \nabla^2 f(x)=2A^\top A.
$$
对任意 $v\in\mathbb R^d$，有 $v^\top\nabla^2 f(x)v=2\lVert Av\rVert_2^2\ge0$。由[Hessian 的半正定判据](#lecture/5/用任意方向检验-hessian)可知，它在每一点都半正定， $f$ 在 $\mathbb R^d$ 上凸。

令 $t_i=y_i a_i^\top x$， $\ell(t)=\log(1+e^{-t})$，则 $h(x)=\frac1n\sum_{i=1}^n\ell(t_i)$。用[标量复合函数的求导规则](#lecture/2/标量复合损失的一阶与二阶导数)，先对标量 $t$ 求导，
$$
\ell'(t)=-\frac{1}{1+e^t},\qquad \ell''(t)=\frac{e^t}{(1+e^t)^2}.
$$
由链式法则及 $y_i^2=1$，
$$
\nabla h(x)=-\frac1n\sum_{i=1}^n\frac{y_i a_i}{1+e^{t_i}},\qquad
\nabla^2 h(x)=\frac1n\sum_{i=1}^n\frac{e^{t_i}}{(1+e^{t_i})^2}a_i a_i^\top .
$$
对任意 $v$，上述 Hessian 的二次型是 $\frac1n\sum_i\ell''(t_i)(a_i^\top v)^2\ge0$，故 $h$ 也在 $\mathbb R^d$ 上凸。

### 换一道试试

$A$ 列不满秩时，能仅从 $2A^\top A$ 推出平方损失强凸吗？

### 核对思路

取非零 $v\in\ker A$，有 $v^\top(2A^\top A)v=0$，因此找不到正的[强凸常数](#lecture/5/为什么最大和最小特征值给出精确曲率常数)。

## 2. 曲率差异如何改变梯度下降速度

原题页码 1
先读小节
- [求 Hessian 的极端特征值，并检查取等方向](#lecture/5/为什么最大和最小特征值给出精确曲率常数)
- [由最强与最弱曲率计算条件数](#lecture/2/5-条件数与-病态)
- [把步长代回每个坐标，比较距离和函数值的衰减](#lecture/5/从一维递推证明所有初值的步长范围)

### 题目

对 $f_1(x,y)=x^2+y^2$ 和 $f_2(x,y)=10x^2+y^2$ 分别求最小光滑常数 $L$、最大强凸常数 $\mu$ 及条件数 $L/\mu$。以各自的 $1/L$ 为步长，写出两个坐标的更新式，比较收敛速度。

### 起笔提示

对角 Hessian 的特征值就是对角元素。找出最大、最小特征值后，还要把步长真正代回每个坐标。

### 分步解答

**（1）** $f_1=x^2+y^2$ 与 $f_2=10x^2+y^2$ 的 Hessian 分别为 $\mathrm{diag}(2,2)$ 与 $\mathrm{diag}(20,2)$。

这两个 Hessian 均正定。记 $H_i=\nabla^2 f_i$，则[最小光滑常数](#lecture/5/为什么最大和最小特征值给出精确曲率常数)为 $L_i=\lVert H_i\rVert_2=\lambda_{\max}(H_i)$，最大强凸常数为 $\mu_i=\lambda_{\min}(H_i)$。沿对应的单位特征向量均能取到等号，故
$$
(L_1,\mu_1,\kappa_1)=(2,2,1),\qquad (L_2,\mu_2,\kappa_2)=(20,2,10).
$$

**（2）** 取 $\gamma_i=1/L_i$。对 $f_1$，梯度为 $(2x,2y)^\top$，故 $(x_{k+1},y_{k+1})=(0,0)$，任意初值经一步即到最小点。

对 $f_2$，梯度为 $(20x,2y)^\top$，故
$$
x_{k+1}=0,\qquad y_{k+1}=\tfrac9{10}y_k,\qquad
(x_k,y_k)=\bigl(0,(9/10)^k y_0\bigr)\quad(k\ge1).
$$
若 $y_0\ne0$，按[特征方向上的收缩因子](#lecture/5/从一维递推证明所有初值的步长范围)计算，第一步后到最小点的距离每步乘 $9/10$，函数值每步乘 $81/100$。若 $y_0=0$，第二个问题至多一步到达最小点。

### 换一道试试

若把 $10x^2$ 改为 $100x^2$，采用 $1/L$ 时较慢的坐标每步剩多少？

### 核对思路

$L=200$，慢方向的曲率为 $2$，由[特征方向上的一维递推](#lecture/5/从一维递推证明所有初值的步长范围)，该坐标每步乘 $1-2/200=0.99$。

## 3. 从一步下降推到平均梯度界

原题页码 1
先读小节
- [从平方长度推出内积的上界](#lecture/3/用平方长度控制内积)
- [沿线段积分，把梯度步代入光滑上界](#lecture/5/一步不等式怎样累加成平均梯度界)
- [累加下降量，用函数下界估计平均梯度并检验结论](#lecture/5/把逐步下降量相加)

### 题目

设 $f$ 为 $L$-光滑函数且有有限下界 $f_{\inf}=\inf_x f(x)$。令 $x_{k+1}=x_k-\gamma\nabla f(x_k)$， $0<\gamma\le1/L$。证明单步下降量至少为 $\gamma(1-L\gamma/2)\|\nabla f(x_k)\|_2^2$，进而证明前 $K$ 步的平均梯度平方范数不超过 $2(f(x_0)-f_{\inf})/(\gamma K)$。判断能否保证收敛到全局最小点。

### 起笔提示

从光滑性的二次上界出发。代入梯度步之后，把相邻函数值放到同一边，先写出前两项相加是什么。

### 分步解答

设 $f$ 为 $L$-光滑函数， $f_{\inf}=\inf_x f(x)>-\infty$，步长满足 $0<\gamma\le1/L$。

**（1）** 梯度是 $L$-Lipschitz 的，沿线段积分可得[下降引理的二次上界](#lecture/5/一步不等式怎样累加成平均梯度界)
$$
f(x+s)-f(x)-\nabla f(x)^\top s
=\int_0^1 [\nabla f(x+ts)-\nabla f(x)]^\top s\,dt
\le \tfrac L2\lVert s\rVert_2^2 .
$$
代入 $s=x_{k+1}-x_k=-\gamma\nabla f(x_k)$，整理得
$$
f(x_{k+1})\le f(x_k)-\gamma\bigl(1-L\gamma/2\bigr)\lVert \nabla f(x_k)\rVert_2^2 .
$$

**（2）** 因 $1-L\gamma/2\ge1/2$，将上式从 $k=0$ 加到 $K-1$，[相邻函数值相消](#lecture/5/把逐步下降量相加)，得到
$$
\tfrac\gamma2\sum_{k=0}^{K-1}\lVert \nabla f(x_k)\rVert_2^2
\le f(x_0)-f(x_K)\le f(x_0)-f_{\inf}.
$$
两边乘 $2/(\gamma K)$，即得
$$
\frac1K\sum_{k=0}^{K-1}\lVert \nabla f(x_k)\rVert_2^2\le\frac{2(f(x_0)-f_{\inf})}{\gamma K}.
$$

**（3）** 不能保证。例如 $f(x)=1+\cos x$ 下界为 $0$，且 $\lvert f''(x)\rvert\le1$。从 $x_0=0$ 出发，因 $f'(0)=0$，初值已经是[驻点](#lecture/5/3-梯度下降与驻点)，所有迭代点均为 $0$，函数值始终为 $2$，而 $f(\pi)=0$。

### 换一道试试

要保证前 $K$ 个点中至少有一个梯度范数不超过 $\varepsilon>0$，把 $K$ 取多大就足够？

### 核对思路

用[平均梯度平方范数的上界](#lecture/5/把逐步下降量相加)，再注意最小的平方范数不超过平均值。取正整数 $K\ge 2(f(x_0)-f_{\inf})/(\gamma\varepsilon^2)$ 即可，不能由此指定最后一次迭代就是那个点。

## 4. 在特征方向上证明步长范围与收缩率

原题页码 1
先读小节
- [把矩阵更新写成特征坐标中的标量递推](#lecture/5/从一维递推证明所有初值的步长范围)
- [检查步长端点，把最坏方向的收缩率还原为距离界](#lecture/5/从各方向的乘数得到步长和距离界)

### 题目

给定实对称正定 $Q$，最小、最大特征值分别为 $\mu,L$。对 $f(x)=x^\top Qx/2$ 做固定正步长 GD。求更新矩阵 $M$，在 $Q=U\Lambda U^\top$ 的特征坐标 $z=U^\top x$ 下写出递推。求使任意初值均收敛到零的全部步长；取 $\gamma=2/(L+\mu)$ 时证明 $\|x_k\|_2\le[(L-\mu)/(L+\mu)]^k\|x_0\|_2$（$k\ge1$）。

### 起笔提示

先解决一维递推 $z_{k+1}=r z_k$。再看所有特征方向上最坏的 $|r|$，特别检查端点取等时会怎样。

### 分步解答

**（1）** 对 $f(x)=\tfrac12 x^\top Qx$，由 $Q=Q^\top$ 得 $\nabla f(x)=Qx$，故 $M=I-\gamma Q$。用[正交特征分解](#lecture/5/从一维递推证明所有初值的步长范围)写 $Q=U\Lambda U^\top$，令 $z_k=U^\top x_k$。左乘 $U^\top$ 得
$$
z_{k+1}=(I-\gamma\Lambda)z_k,\qquad z_{k,j}=(1-\gamma\lambda_j)^k z_{0,j}.
$$

**（2）** 所有初值均收敛到 $0$，当且仅当[每个特征方向都收缩](#lecture/5/从各方向的乘数得到步长和距离界)，即每个方向上都有 $\lvert 1-\gamma\lambda_j\rvert<1$。由于 $0<\mu\le\lambda_j\le L$，这些条件的交集为 $0<\gamma<2/L$。

当 $\gamma\ge2/L$ 时，取 $x_0$ 为 $L$ 对应的非零特征向量，其系数交替变号且绝对值不减。

**（3）** 取 $\gamma=2/(L+\mu)$ 时， $1-\gamma\lambda_j$ 介于 $-(L-\mu)/(L+\mu)$ 与 $(L-\mu)/(L+\mu)$ 之间。令 $\rho=(L-\mu)/(L+\mu)$，由 $U$ 的正交性，
$$
\lVert x_k\rVert_2^2=\sum_j \lvert 1-\gamma\lambda_j\rvert^{2k}z_{0,j}^2
\le \rho^{2k}\lVert x_0\rVert_2^2.
$$
开平方得 $\lVert x_k\rVert_2\le\rho^k\lVert x_0\rVert_2$，对每个 $k\ge1$ 均成立。若 $L=\mu$，此步长恰使 $x_1=0$。

### 换一道试试

取 $Q=\mathrm{diag}(1,4)$、 $\gamma=1/2$。有哪些初始点能收敛？

### 核对思路

两个[特征方向的迭代乘数](#lecture/5/从一维递推证明所有初值的步长范围)分别为 $1/2$ 与 $-1$。仅当第二个坐标初值为零时才收敛到零，这正是证明里需要“任意初值”的原因。

## 5. 写出 Heavy-ball 与 Nesterov 的两步递推

原题页码 2
先读小节
- [在当前点代入导数，整理 Heavy-ball 的两步递推](#lecture/5/消去外推点-比较两种动量递推)
- [在外推点代入导数，比较两式并检查零动量](#lecture/5/在外推点求导并消元)

### 题目

令 $f(x)=ax^2/2,\ a>0$，给定 $\gamma>0,0\le\beta<1$。Heavy-ball 取 $x_{k+1}=x_k-\gamma f'(x_k)+\beta(x_k-x_{k-1})$。Nesterov 取 $y_k=x_k+\beta(x_k-x_{k-1})$、 $x_{k+1}=y_k-\gamma f'(y_k)$。分别写成只含 $x_k,x_{k-1}$ 的递推，比较求导位置，并检查 $\beta=0$。

### 起笔提示

先画出当前点和外推点。把 $f'(u)=au$ 中的 $u$ 分别换成两个方法实际求导的点。

### 分步解答

**（1）** 对 $f(x)=\tfrac a2 x^2$ 有 $f'(x)=ax$。[Heavy-ball](#lecture/5/消去外推点-比较两种动量递推) 在 $x_k$ 处取导数，将 $ax_k$ 代入更新式得
$$
x_{k+1}=(1-\gamma a+\beta)x_k-\beta x_{k-1}.
$$
[Nesterov](#lecture/5/在外推点求导并消元) 先外推至 $y_k=(1+\beta)x_k-\beta x_{k-1}$，再作梯度步。因此
$$
x_{k+1}=(1-\gamma a)y_k
=(1-\gamma a)(1+\beta)x_k-\beta(1-\gamma a)x_{k-1}.
$$

**（2）** Heavy-ball 使用 $f'(x_k)=ax_k$，Nesterov 使用 $f'(y_k)=ay_k$。当 $\beta=0$ 时， $y_k=x_k$，上面两式均化为 $x_{k+1}=(1-\gamma a)x_k=x_k-\gamma f'(x_k)$，即普通梯度下降。

### 换一道试试

取 $x_{k-1}=0,x_k=1,\beta=1/2,\gamma a=1/2$，两种方法下一步各到哪里？

### 核对思路

Heavy-ball 到 $1-1/2+1/2=1$。Nesterov [先到外推点](#lecture/5/在外推点求导并消元) $3/2$，再乘 $1/2$ 得 $3/4$。

## 6. 用取等条件求 Anderson 组合系数

原题页码 2
先读小节
- [用平方长度判断欧氏内积何时取等](#lecture/3/用平方长度控制内积)
- [用投影残差理解加权内积何时取等](#lecture/3/在加权内积中判断取等)
- [从满列秩证明正定，并追踪内积不等式的取等条件](#lecture/3/把加权内积写成欧氏内积)
- [把约束写成内积，再用取等条件确定系数](#lecture/5/从系数约束找到唯一最优组合)

### 题目

将 $m+1$ 个历史梯度作为 $G$ 的各列，假设 $G$ 满列秩。在 $\mathbf1^\top\alpha=1$ 下最小化 $\|G\alpha\|_2^2/2$。令 $H=G^\top G$，证明它正定，推导 $H$ 内积下的柯西–施瓦茨不等式及 $u\ne0$ 时的取等条件。再令 $u=H^{-1}\mathbf1,v=\alpha$，由下界与取等条件求唯一最优系数。

### 起笔提示

先认出 $u^\top Hv=(Gu)^\top(Gv)$。要找到最优解，需要同时做到目标达到下界、系数和满足约束。

### 分步解答

记 $G=[\nabla f(x_k),\ldots,\nabla f(x_{k-m})]$ 满列秩， $H=G^\top G$， $\mathbf1$ 为全 $1$ 向量。要求在 $\mathbf1^\top\alpha=1$ 下最小化 $\tfrac12\lVert G\alpha\rVert_2^2=\tfrac12\alpha^\top H\alpha$。

**（1）** $H$ 对称，且任意 $w\ne0$ 均有 $Gw\ne0$，故 $w^\top Hw=\lVert Gw\rVert_2^2>0$。对 $Gu,Gv$ 用欧氏内积的[柯西–施瓦茨不等式](#lecture/3/把加权内积写成欧氏内积)，
$$
(u^\top Hv)^2=\big((Gu)^\top Gv\big)^2
\le\lVert Gu\rVert_2^2\,\lVert Gv\rVert_2^2=(u^\top Hu)(v^\top Hv).
$$
当 $u\ne0$ 时， $Gu\ne0$。等号成立当且仅当存在实数 $c$ 使 $Gv=cGu$。由 $G$ 的零空间仅含零向量，这等价于 $v=cu$。

**（2）** 取 $u=H^{-1}\mathbf1$， $v=\alpha$，记 $D=\mathbf1^\top H^{-1}\mathbf1>0$。对任意可行 $\alpha$， $u^\top H\alpha=1$ 且 $u^\top Hu=D$，故
$$
1\le D\,\alpha^\top H\alpha,\qquad
\tfrac12\alpha^\top H\alpha\ge\frac{1}{2\mathbf1^\top H^{-1}\mathbf1}.
$$

**（3）** 按[组合系数的取等条件](#lecture/5/从系数约束找到唯一最优组合)，取等要求 $\alpha=cH^{-1}\mathbf1$，而约束给出 $cD=1$。因此
$$
\alpha^\star=\frac{H^{-1}\mathbf1}{\mathbf1^\top H^{-1}\mathbf1}.
$$
该向量满足约束且达到下界。任何最优解都须取等，而约束已唯一确定 $c$，故最优解唯一。

### 换一道试试

若 $H=\mathrm{diag}(1,4)$，两列的最优系数是什么？

### 核对思路

$H^{-1}\mathbf1=(1,1/4)^\top$，按[系数和为一的约束](#lecture/5/从系数约束找到唯一最优组合)，除以分量和得 $(4/5,1/5)^\top$。目标值为 $2/5$，恰好达到下界。

## 7. 分开跟踪 SGD 的均值与均方误差

原题页码 2
先读小节
- [写出标量迭代，对两边取期望](#lecture/6/从均值递推到稳态均方误差)
- [用采样历史处理交叉项，展开二阶矩递推](#lecture/6/平方后取期望并展开递推)
- [对几何和取极限，比较均值、均方误差与步长](#lecture/6/用几何和比较稳态误差与步长)

### 题目

目标 $f(x)=ax^2/2$， $a>0$。令 $x_{k+1}=x_k-\gamma(ax_k+\xi_k)$，初值确定，噪声独立同分布、均值为零、方差为 $\sigma^2>0$， $0<\gamma<2/a$。求 $E[x_k]$、 $E[x_{k+1}^2]$ 的递推与极限，分析均值趋零是否保证均方误差趋零，以及步长的作用。

### 起笔提示

把更新写成“上次的值乘一个数，再加本轮噪声”。分别取期望、平方后取期望。说明交叉项为什么消失。

### 分步解答

对 $f(x)=\tfrac a2x^2$，令 $r=1-a\gamma$。题设噪声独立同分布，均值为 $0$，方差为 $\sigma^2$。迭代写成 $x_{k+1}=rx_k-\gamma\xi_k$，且 $0<\gamma<2/a$ 意味着 $\lvert r\rvert<1$。

因 $x_0$ 确定， $x_k$ 只依赖于此前的噪声 $\xi_0,\ldots,\xi_{k-1}$，与本轮的 $\xi_k$ 独立。

**（1）** 由 $\mathbb E\xi_k=0$ 得 $\mathbb E[x_{k+1}]=r\mathbb E[x_k]$，从而 $\mathbb E[x_k]=r^k x_0\to0$。

**（2）** [将迭代式平方后取期望](#lecture/6/平方后取期望并展开递推)。由独立性，交叉项含有的 $\mathbb E[x_k\xi_k]=0$，故
$$
\mathbb E[x_{k+1}^2]=r^2\mathbb E[x_k^2]+\gamma^2\sigma^2 .
$$
展开递推，并对常数项求几何和，得
$$
\mathbb E[x_k^2]=r^{2k}x_0^2+\gamma^2\sigma^2\frac{1-r^{2k}}{1-r^2},
\qquad
\lim_{k\to\infty}\mathbb E[x_k^2]=\frac{\gamma\sigma^2}{a(2-a\gamma)} .
$$

**（3）** 最小点为 $0$，故均方误差就是 $\mathbb E[x_k^2]$。虽然均值趋于零，但在固定步长和 $\sigma^2>0$ 下，后者的极限严格为正。对该极限关于 $\gamma$ 求导得
$$
\frac{d}{d\gamma}\frac{\gamma\sigma^2}{a(2-a\gamma)}
=\frac{2\sigma^2}{a(2-a\gamma)^2}>0 .
$$
因此步长越大，极限均方误差越大。它在 $\gamma\downarrow0$ 时趋于零，在 $\gamma\uparrow2/a$ 时趋于无穷大。

### 换一道试试

取 $a=2,\gamma=1/2$。用原递推直接算 $x_{k+1}$，核对稳态均方误差。

### 核对思路

系数 $1-a\gamma=0$，所以 $x_{k+1}=-\xi_k/2$。从第一步起[均方误差](#lecture/6/用几何和比较稳态误差与步长)就是 $\sigma^2/4$，与极限公式一致。

## 8. 有条件历史时，小批量怎样降噪

原题页码 3
先读小节
- [固定当前迭代点，对小批量取条件期望](#lecture/6/固定采样历史后展开向量误差)
- [展开平均误差的平方范数，从精确式推出上界](#lecture/6/条件独立怎样消去交叉项)

### 题目

给定本轮采样前的历史 $\mathcal F_k$， $x_k$ 已知。 $B$ 个向量梯度 $v_k^{(b)}$ 条件独立，条件均值均为 $\nabla f(x_k)$，各自的条件均方误差不超过 $\sigma^2$。令 $g_k=B^{-1}\sum_b v_k^{(b)}$。证明其条件无偏性；将平均梯度的条件均方误差精确写成各项误差之和，再证明上界 $\sigma^2/B$。

### 起笔提示

给定历史后先中心化每个样本。平方的是向量范数，用内积展开，并把同下标和异下标分开。

### 分步解答

令 $\mathbb E_k[\cdot]=\mathbb E[\cdot\mid\mathcal F_k]$， $g_k=B^{-1}\sum_{b=1}^B v_k^{(b)}$。给定历史 $\mathcal F_k$，各样本梯度条件独立，且条件均值均为 $\nabla f(x_k)$。

**（1）** 由[条件期望的线性性](#lecture/6/固定采样历史后展开向量误差)，
$$
\mathbb E_k[g_k]=\frac1B\sum_{b=1}^B\mathbb E_k[v_k^{(b)}]=\nabla f(x_k).
$$

**（2）** 记 $e_b=v_k^{(b)}-\nabla f(x_k)$。因 $x_k$ 对 $\mathcal F_k$ 可测，中心化后的误差仍条件独立，且 $\mathbb E_k[e_b]=0$。对 $b\ne c$，有
$$
\mathbb E_k[e_b^\top e_c]=\mathbb E_k[e_b]^\top\mathbb E_k[e_c]=0.
$$
于是[展开平方后仅余对角项](#lecture/6/条件独立怎样消去交叉项)，
$$
\mathbb E_k\big[\lVert g_k-\nabla f(x_k)\rVert_2^2\big]
=\frac1{B^2}\sum_{b=1}^B\mathbb E_k\big[\lVert v_k^{(b)}-\nabla f(x_k)\rVert_2^2\big]
\le\frac{B\sigma^2}{B^2}=\frac{\sigma^2}B.
$$

### 换一道试试

把同一个无偏随机梯度复制 $B$ 次。还能推出同样的降噪率吗？

### 核对思路

平均结果仍是原来那一个梯度，均方误差没有下降。不同位置的误差相同，展开中的[交叉项](#lecture/6/条件独立怎样消去交叉项)通常为正。

## 9. 用变量代换解释预条件化

原题页码 3
先读小节
- [从正定矩阵的平方根写出坐标变换](#lecture/3/用平方根选择坐标)
- [变换梯度与 Hessian，把一次更新送回原坐标](#lecture/5/换坐标怎样改变曲率)
- [比较单位变换与白化，再检查一步更新的位置](#lecture/5/比较预条件化前后的条件数)

### 题目

设 $Q,P$ 实对称正定， $f(x)=x^\top Qx/2$，变换 $x=P^{1/2}w$。求 $\tilde f(w)=f(P^{1/2}w)$ 的梯度和 Hessian，再把 $w$ 空间的一步 GD 写回 $x$ 空间。比较 $P=I$ 和 $P=Q^{-1}$ 时的条件数，并证明后者取步长 $1$ 时一步到最优点。

### 起笔提示

记 $S=P^{1/2}$。一次 $S$ 来自链式法则，另一次来自把新坐标的更新送回原坐标。

### 分步解答

**（1）** 令 $S=P^{1/2}=S^\top$，则 $S^2=P$。作[变量代换](#lecture/5/换坐标怎样改变曲率)，将 $x=Sw$ 代入 $f(x)=\tfrac12 x^\top Qx$，得 $\tilde f(w)=\tfrac12 w^\top SQS w$。因 $SQS$ 对称，
$$
\nabla\tilde f(w)=SQS w=S\nabla f(Sw),\qquad \nabla^2\tilde f(w)=SQS .
$$

**（2）** 将 $w_{k+1}=w_k-\gamma\nabla\tilde f(w_k)$ 两边左乘 $S$，利用 $x_k=Sw_k$ 得
$$
x_{k+1}=Sw_k-\gamma S^2\nabla f(x_k)=x_k-\gamma P\nabla f(x_k).
$$

**（3）** 当 $P=I$ 时，Hessian 为 $Q$，[条件数](#lecture/5/比较预条件化前后的条件数)为 $\lambda_{\max}(Q)/\lambda_{\min}(Q)$。

当 $P=Q^{-1}$ 时， $S=Q^{-1/2}$，Hessian 为 $Q^{-1/2}QQ^{-1/2}=I$，条件数为 $1$。再取 $\gamma=1$，对任意 $x_0$ 均有 $x_1=x_0-Q^{-1}Qx_0=0$。

### 换一道试试

若 $Q=\mathrm{diag}(2,8)$，取 $P=\mathrm{diag}(1/2,1/4)$。新 Hessian 与条件数分别是多少？

### 核对思路

$P^{1/2}QP^{1/2}=\mathrm{diag}(1,2)$，[换坐标后的条件数](#lecture/5/比较预条件化前后的条件数)从 $4$ 降为 $2$。

## 10. 从累积量推导 AdaGrad、RMSProp 与 Adam 的步长

原题页码 3–4
先读小节
- [在恒定梯度下分别解两个累积量的递推](#lecture/6/恒定梯度下的有效步长)
- [对一般梯度序列展开递推，比较新旧梯度的权重](#lecture/6/展开历史权重-辨认有效步长)
- [辨认两个矩各自的修正因子，核对题设省去了哪些步骤](#lecture/6/adam)
- [对齐二阶累积量，比较两种更新的分子与分母](#lecture/6/比较未修正的-adam-与-rmsprop)

### 题目

设 $\gamma,\delta>0$、 $s_0=0$。AdaGrad 累加逐坐标梯度平方；RMSProp 用 $s_t=\beta s_{t-1}+(1-\beta)g_t\odot g_t$， $0\le\beta<1$。二者都以 $\gamma/(\sqrt{s_t}+\delta)$ 逐坐标缩放当前梯度。一维且 $g_t=c\ne0$ 时，分别求 $s_t$ 与有效步长的极限。对任意梯度序列展开 RMSProp 的历史权重，再与未作偏差修正的 Adam 比较，说明一阶矩和二阶原点矩的作用。设 Adam 的两个初值也为零，取 $0\le\beta_1,\beta_2<1$，按下式更新：

$$
m_t=\beta_1 m_{t-1}+(1-\beta_1)g_t,\qquad s_t=\beta_2 s_{t-1}+(1-\beta_2)(g_t\odot g_t),
$$

$$
x_{t+1}=x_t-\gamma\,m_t/(\sqrt{s_t}+\delta).
$$

向量平方根和除法均逐坐标进行。

### 起笔提示

常量梯度时，第一种是等差累加，第二种可对 $s_t-c^2$ 写出等比递推。最后辨认 Adam 分子的来源。

### 分步解答

**（1）** 设 $s_0=0$，每步 $g_t=c\ne0$。[AdaGrad](#lecture/6/恒定梯度下的有效步长) 每步累加 $c^2$，故
$$
s_t=tc^2,\qquad \lim_{t\to\infty}\frac{\gamma}{\sqrt{s_t}+\delta}
=\lim_{t\to\infty}\frac{\gamma}{\lvert c\rvert\sqrt t+\delta}=0.
$$
[RMSProp](#lecture/6/恒定梯度下的有效步长) 满足 $s_t-c^2=\beta(s_{t-1}-c^2)$。因此 $s_t=(1-\beta^t)c^2$，由于 $0\le\beta<1$，
$$
\lim_{t\to\infty}\frac{\gamma}{\sqrt{s_t}+\delta}=\frac{\gamma}{\lvert c\rvert+\delta}.
$$

**（2）** 对任意向量梯度，[展开 RMSProp 的递推](#lecture/6/展开历史权重-辨认有效步长)，由 $s_0=0$ 得
$$
s_t=(1-\beta)\sum_{j=1}^t\beta^{t-j}(g_j\odot g_j).
$$
当前项权重为 $1-\beta$，每向前追溯一步，权重乘 $\beta$，全部权重之和为 $1-\beta^t$。 $\beta$ 越大，当前项权重越小，历史权重的相对衰减越慢。 $\beta=0$ 时只保留当前项。

**（3）** 在题设[未作偏差修正的 Adam 更新](#lecture/6/比较未修正的-adam-与-rmsprop)中， $m_t$ 以系数 $\beta_1$ 对梯度作指数移动平均，平滑更新方向。 $s_t$ 以系数 $\beta_2$ 对逐坐标的梯度平方作指数移动平均，估计二阶原点矩。分母 $\sqrt{s_t}+\delta$ 据此调节各坐标的步长， $\delta>0$ 保证分母为正。

当 RMSProp 的 $\beta=\beta_2$ 时，两者采用相同的 $s_t$。RMSProp 的更新量为 $-\gamma g_t/(\sqrt{s_t}+\delta)$，Adam 的更新量为 $-\gamma m_t/(\sqrt{s_t}+\delta)$，平方根与除法均逐坐标计算。若再取 $\beta_1=0$，则 $m_t=g_t$，两种更新完全相同。

### 换一道试试

在恒定梯度、零初始化时，未修正 Adam 的第一步 $m_1,s_1$ 是什么？

### 核对思路

$m_1=(1-\beta_1)c$， $s_1=(1-\beta_2)c^2$，更新为 $-\gamma(1-\beta_1)c/(\sqrt{1-\beta_2}|c|+\delta)$。使用[偏差修正](#lecture/6/adam)会改变第一步。
