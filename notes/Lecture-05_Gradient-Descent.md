# 第 5 讲：梯度下降、动量与加速

> **课程定位**：2026 年课程核心优化主线；内容综合 LLM 2025 与 DLOpt 2024 资料。
>
> 配套文件：`materials/Lecture-05_Gradient-Descent/01_convexity-gradient-descent_slides.pdf`、`02_convexity-gradient-descent_notes.pdf`、`03_accelerated-gradient-descent_slides.pdf`、`04_accelerated-gradient-descent_notes.pdf`

## 学习目标

掌握凸集、凸函数、强凸与 $L$-光滑的定义和几何含义，会推导并解释 GD 在非凸、凸、强凸三类问题上的收敛率；理解 Polyak、Nesterov 和 Anderson 加速的差别与边界。

## 1. 凸性的四条等价线索

**核心掌握。** 集合 $\mathcal C$ 凸，指任意 $x,y\in\mathcal C$ 的连线仍在集合内：

$$
\theta x+(1-\theta)y\in\mathcal C,\qquad \forall\theta\in[0,1].
$$

函数 $f$ 凸，是指其上方图（epigraph）为凸集，也可写成 Jensen 不等式

$$
f(\theta x+(1-\theta)y)
\le\theta f(x)+(1-\theta)f(y).
$$

若 $f$ 可微，凸性等价于“一阶切线是全局下界”：

$$
f(y)\ge f(x)+\nabla f(x)^\top(y-x).
$$

在开凸定义域上，若二阶连续可微，凸性等价于处处 $H_f(x)\succeq0$。一阶下界用于收敛分析；GD 的实际更新还可解释为最小化当前位置的二次上界，而不是最小化这个通常无下界的线性函数。以下讨论默认无约束定义域为 $\mathbb R^d$。

### 用任意方向检验 Hessian

给定任意向量 $v$，检查 $v^\top H(x)v$ 是否处处非负。对平方损失， $v^\top A^\top Av=\|Av\|_2^2$。若 $A$ 有零空间，某些非零方向也能得到零。对第 2 讲的标量复合项 $\phi(c^\top x)$，同样的检验变成 $\phi''(c^\top x)(c^\top v)^2$。若 $\phi''\ge0$，各项非负，取平均后仍非负。用它判断逻辑损失时，把标签的正负号先吸收到 $c$ 中，再检查外层函数的二阶导数。这样即使 Hessian 的某些矩阵元素为负，也能判断它半正定。

为什么这个检验可以作为凸性的证明？在凸定义域内任选两点 $x,y$，令 $d=y-x$，沿线段写 $g(t)=f(x+td)$。若 $f$ 二阶连续可微，则 $g''(t)=d^\top H_f(x+td)d$。每一点的 Hessian 都半正定，就有 $g''(t)\ge0$，故 $g'$ 单调不减。对 $0<t<1$，区间 $[0,t]$ 的平均斜率至多是 $[t,1]$ 的平均斜率，即

$$
\frac{g(t)-g(0)}{t}\le\frac{g(1)-g(t)}{1-t}.
$$

移项得 $f((1-t)x+ty)\le(1-t)f(x)+tf(y)$。端点处取等，而两点可任取，这就是凸性。

## 2. 凸性、平滑性与曲率

**核心掌握。** $\mu$-强凸通常写成

$$
f(y)\ge f(x)+\nabla f(x)^\top(y-x)+\frac\mu2\Vert y-x\Vert ^2.
$$

$L$-光滑对应梯度的 Lipschitz 连续性：

$$
\Vert \nabla f(x)-\nabla f(y)\Vert \le L\Vert x-y\Vert .
$$

当 $f$ 二阶可微时，强凸与光滑分别给出

$$
\mu I\preceq H_f(x)\preceq LI.
$$

本文未标下标的范数均为欧氏范数。在同时假设强凸与光滑时，取 $0\lt\mu\le L$。 $L/\mu$ 是这组曲率界对应的条件数上界。对二次目标，只有 $L,\mu$ 取最大/最小特征值时才等于精确谱条件数。在本讲全空间假设下，强凸保证唯一最优点。光滑性提供可控制的二次上界，仍需限制步长，不能保证任意大步长稳定。

### 为什么最大和最小特征值给出精确曲率常数

设 $f(x)=x^\top Qx/2$，其中 $Q$ 对称正定。展开 $(x+d)^\top Q(x+d)/2$，一次项是 $d^\top Qx$，故梯度为 $Qx$；剩下的二次项是 $d^\top Qd/2$。对任意非零位移 $d$，光滑性要求 $\|\nabla f(x+d)-\nabla f(x)\|\le L\|d\|$，强凸性要求 $f(x+d)-f(x)-\nabla f(x)^\top d\ge\mu\|d\|^2/2$。代入二次函数后，第一条两边同除以 $\|d\|$，第二条同除以 $\|d\|^2$，所以只需寻找单位方向中的极值。

把单位方向写成正交特征基的组合 $d=\sum_j c_j u_j$，就有 $d^\top Qd=\sum_j\lambda_j c_j^2$，且 $\sum_j c_j^2=1$。这是特征值的加权平均，最小值和最大值都能在对应特征向量处取到。因此能对所有方向成立的最大强凸常数是 $\lambda_{\min}$。从梯度差看， $\|Qd\|_2^2=\sum_j\lambda_j^2 c_j^2\le\lambda_{\max}^2$，最大特征方向取等，故最小光滑常数就是 $\lambda_{\max}$。若 $Q$ 半正定且有非零零空间，沿该方向曲率为零，任何正的强凸常数都会失效。

### 换坐标怎样改变曲率

以 $f(x)=x^\top Qx/2$、 $Q$ 对称正定为例。令 $x=Sw$，其中 $S=P^{1/2}$ 是正定矩阵 $P$ 的对称平方根。先在同一行写出两个坐标的微分： $dx=S\,dw$，所以 $df=\nabla f(x)^\top S\,dw$，即 $\nabla_w f(Sw)=S^\top\nabla f(x)$。代入 $\nabla f(x)=Qx$ 和 $x=Sw$，梯度即 $S^\top QS w$。它对 $w$ 是线性映射，再求导时留下系数矩阵 $M=S^\top QS$。转置可得 $M^\top=M$。任取 $v\ne0$，因 $S$ 可逆， $Sv\ne0$，故 $v^\top Mv=(Sv)^\top Q(Sv)>0$。这样新 Hessian 仍然正定，可以比较它的最大与最小特征值。

在 $w$ 中走一个普通梯度步，左乘 $S$ 回到原坐标，该步位移就是 $-\gamma SS^\top\nabla f(x)=-\gamma P\nabla f(x)$。

#### 比较预条件化前后的条件数

对任意正定 $Q=U\Lambda U^\top$，先在 $P=I$ 时读出条件数 $\lambda_{\max}(Q)/\lambda_{\min}(Q)$。再设 $P=Q^{-1}$，其对称平方根是 $S=U\Lambda^{-1/2}U^\top$。逐个特征方向相乘， $S^\top QS$ 的特征值是 $\lambda_i^{-1/2}\lambda_i\lambda_i^{-1/2}=1$。回到原坐标，同一个更新把 $x_k$ 变成 $x_k-\gamma Q^{-1}Qx_k$。

例如 $Q=\mathrm{diag}(1,9)$。取 $P=I$ 时条件数为 9。取 $S=\mathrm{diag}(1,1/3)$ 时新 Hessian 为 $I$，两个方向的曲率都变为 1。一般情形也有 $PQ=I$，所以取 $\gamma=1$ 时，上式将任意初值一步送到原点。由于 $Q$ 正定，任意 $x\ne0$ 都有 $f(x)=x^\top Qx/2>0=f(0)$，原点确实是唯一最优点。

## 3. 梯度下降与驻点

**核心掌握。** 无约束问题为 $\min_x f(x)$，GD 更新

$$
x_{k+1}=x_k-\gamma\nabla f(x_k).
$$

驻点满足 $\nabla f(x^\star)=0$。它可能是全局最小点、局部极小点、局部极大点、鞍点或平坦区域中的点。仅凭梯度为零不能判断性质，还要看二阶曲率或邻域函数值。

SGD、Adam 等后续算法仍然以“寻找好的驻点或足够低的函数值”为基本目标，见 [[Lecture-06_Stochastic-Gradient-Descent]]。

## 4. 收敛分析的三条路线

**核心掌握结论，熟悉证明的第一步。** 由 $L$-光滑的下降引理，

$$
f(x_{k+1})
\le f(x_k)-\left(\gamma-\frac{L\gamma^2}{2}\right)
\Vert \nabla f(x_k)\Vert ^2.
$$

当 $0\lt \gamma\le1/L$ 时，函数值不增，非驻点处严格下降；这个单步保证中的下降系数在 $\gamma=1/L$ 时最大，不代表所有目标的实际最优步长都相同。

| 情形 | 常用步长 | 可保证的收敛 | 达到误差 $\epsilon$ 的迭代量级 |
|---|---|---|---|
| 光滑非凸 | $\gamma=1/L$ | $\min_{0\le k\lt K}\Vert \nabla f(x_k)\Vert ^2=O(1/K)$ | $O(1/\epsilon^2)$ 达到梯度范数 $\epsilon$ |
| 光滑凸 | $\gamma=1/L$ | $f(x_K)-f^\star=O(LD^2/K)$ | $O(LD^2/\epsilon)$ |
| $L$-光滑、 $\mu$-强凸 | $\gamma=1/L$ | 距离按 $(1-\mu/L)^K$ 收缩 | $O((L/\mu)\log(1/\epsilon))$ |
| $L$-光滑、 $\mu$-强凸 | $\gamma=2/(L+\mu)$ | 距离按 $((L-\mu)/(L+\mu))^K$ 收缩 | $O((L/\mu)\log(1/\epsilon))$ |

这里 $D=\Vert x_0-x^\star\Vert $。不要只记“$O(1/K)$”：要标明它约束的是梯度范数平方还是最优间隙；若要求梯度范数本身为 $\epsilon$，非凸复杂度是 $O(1/\epsilon^2)$。

非凸速率的完整表述还需要 $f$ 有下界，即 $f^\star=\inf_x f(x)>-\infty$，并使用定理要求的步长。仅有 $L$-光滑和逐步下降并不足以单独推出统一的 $O(1/K)$ 速率。

对二次函数，距离收缩可直接由

$$
\Vert x_{k+1}-x^\star\Vert _2
\le
\max_{\lambda\in[\mu,L]}|1-\gamma\lambda|
\Vert x_k-x^\star\Vert _2
$$

得到。两种步长对应的收缩因子分别为 $1-\mu/L$ 与 $(L-\mu)/(L+\mu)$，不能交叉使用。函数值误差还需要结合强凸或光滑界，不能把所有量都写成同一个 $q^K$。

收敛证明通常先把 GD 代入下降不等式，再对 $k$ 求和得到 telescoping。凸问题再使用凸性的线性下界。下面分别沿函数值和特征方向推导这两种界。

### 一步不等式怎样累加成平均梯度界

取位移 $d$，写 $g(t)=f(x+td)$。链式法则给出 $g'(t)=\nabla f(x+td)^\top d$，从 0 到 1 积分得到函数值差。梯度的 Lipschitz 条件给出 $\|\nabla f(x+td)-\nabla f(x)\|\le Lt\|d\|$。因此柯西–施瓦茨将梯度差与 $d$ 的内积控制在 $Lt\|d\|^2$ 以内。对 $t$ 从 0 到 1 积分，系数 $1/2$ 来自 $\int_0^1 t\,dt$，可得

$$
f(x+d)-f(x)-\nabla f(x)^\top d
=\int_0^1[\nabla f(x+td)-\nabla f(x)]^\top d\,dt
\le\tfrac L2\|d\|^2.
$$

代入 $d=-\gamma g_k$、 $g_k=\nabla f(x_k)$。线性项变成 $g_k^\top d=-\gamma\|g_k\|^2$，二次项用到 $\|d\|^2=\gamma^2\|g_k\|^2$。合并两项再移项，便有 $f(x_k)-f(x_{k+1})\ge\gamma(1-L\gamma/2)\|g_k\|^2$。若 $0<\gamma\le1/L$，其下降系数至少为 $\gamma/2$。

#### 把逐步下降量相加

先写两次下降量相加， $[f(x_0)-f(x_1)]+[f(x_1)-f(x_2)]=f(x_0)-f(x_2)$。同样相消 $K$ 步，并设 $f_{\inf}=\inf_x f(x)>-\infty$，得到

$$
\frac{\gamma}{2}\sum_{k=0}^{K-1}\|g_k\|^2
\le f(x_0)-f(x_K)\le f(x_0)-f_{\inf}.
$$

除以 $\gamma K/2$ 即得平均梯度平方范数的界。它控制的是驻点条件。例如 $f(t)=\sin t$ 的下界为 $-1$。因为 $f'(t)=\cos t$ 且 $|f''(t)|\le1$，对一阶导数用中值定理可得 $|f'(t)-f'(s)|\le|t-s|$，所以它满足 1-光滑条件。从 $t_0=\pi/2$ 出发，梯度一直为零，函数值始终为 1。

若目标是某一步有 $\|g_k\|\le\varepsilon$，先写 $\min_{0\le k<K}\|g_k\|^2\le K^{-1}\sum_{k=0}^{K-1}\|g_k\|^2$。令右边的上界至多为 $\varepsilon^2$，再从不等式解出足够的整数 $K$。

### 从一维递推证明所有初值的步长范围

对称矩阵的二次函数 $f(x)=x^\top Qx/2$ 沿方向 $h$ 的方向导数是 $(h^\top Qx+x^\top Qh)/2=h^\top Qx$，故梯度为 $Qx$。将梯度代入一步更新并提取 $x_k$，可写成 $x_{k+1}=(I-\gamma Q)x_k$。把 $Q=U\Lambda U^\top$ 代入，左乘 $U^\top$。在坐标 $z=U^\top x$ 中，每一步只是 $z_{k+1,j}=(1-\gamma\lambda_j)z_{k,j}$。例如曲率分别为 3 和 6，取步长 $1/6$，第二个方向一步归零，第一个方向每步减半。某方向的函数值贡献与坐标平方成正比，故对应的函数值因子还要平方。

#### 从各方向的乘数得到步长和距离界

对正定 $Q$，所有初值都收敛到零，等价于每个方向都满足 $|1-\gamma\lambda_j|<1$，即 $0<\gamma<2/L$（$L$ 是最大特征值）。只要一个方向不满足，就可只沿那个特征向量选初值。特别是等于 $2/L$ 时，该方向只交替变号。记 $\mu$ 为最小特征值，取 $\gamma=2/(L+\mu)$ 时，最慢端与最快端的因子分别为 $q$ 和 $-q$，其中 $q=(L-\mu)/(L+\mu)$。中间特征值的因子也落在这个区间内。经 $k$ 步后把各坐标的平方相加：

$$
\|x_k\|_2^2=\sum_j(1-\gamma\lambda_j)^{2k}z_{0,j}^2
\le q^{2k}\|x_0\|_2^2.
$$

开平方就是距离界。若 $L=\mu$，第一步各坐标同时归零。

## 5. 病态问题与动量

**核心掌握更新式与直觉。** 病态二次问题的条件数很大，普通 GD 在两个方向用同一学习率，导致一个方向振荡、另一个方向几乎不动。

Polyak/heavy-ball 动量：

$$
x_{k+1}=x_k-\gamma\nabla f(x_k)+\beta(x_k-x_{k-1}).
$$

历史位移 $x_k-x_{k-1}$ 起到“惯性”作用。等价的速度写法是

$$
v_{k+1}=\beta v_k-\gamma\nabla f(x_k),\qquad
x_{k+1}=x_k+v_{k+1}.
$$

在二次目标上可以显式分析特征方向上的二阶递推。适当选择 $\beta$ 能加快收敛，但 heavy-ball 的加速结论主要适用于二次问题；一般光滑凸问题不能直接把“动量”当作无条件加速。

## 6. Nesterov 加速

**核心掌握。** Nesterov 的起点并非只累积当前位置的梯度，而是在外推点评估梯度：

$$
y_k=x_k+\beta_k(x_k-x_{k-1}),
\qquad
x_{k+1}=y_k-\gamma\nabla f(y_k).
$$

取 $\gamma=1/L$、合适的 $\beta_k$ 后，光滑凸问题达到

$$
f(x_K)-f^\star=O\left(\frac{LD^2}{K^2}\right),
$$

这里假定最优点存在， $D=\Vert x_0-x^\star\Vert $；例如取 $x_{-1}=x_0$、 $\beta_0=0$，之后 $\beta_k=(k-1)/(k+2)$（ $k\ge1$），这是课件第 22 页在上式索引下的写法。强凸情形则使用固定 $\beta=(\sqrt L-\sqrt\mu)/(\sqrt L+\sqrt\mu)$，函数值间隙满足 $(1-\sqrt{\mu/L})^K$ 型上界。与 GD 相比，凸问题达到函数值误差 $\epsilon$ 的复杂度从 $O(LD^2/\epsilon)$ 降为 $O(\sqrt{LD^2/\epsilon})$。一阶光滑凸优化的下界说明其最坏情形阶数最优；这不意味着任何动量参数都能达到该速率。

**直觉。** Nesterov 在外推点计算梯度，配合步长和动量计划控制误差；外推、估计序列等是理解加速的不同视角，不能只凭“前瞻”二字推出 $1/K^2$。

### 消去外推点，比较两种动量递推

在一维二次函数 $f(x)=ax^2/2$ 上，任一点 $u$ 的导数都是 $au$。Heavy-ball 在当前点求导，直接把 $ax_k$ 代入，并把含 $x_k$ 的项合在一起，得到

$$
x_{k+1}=x_k-\gamma a x_k+\beta(x_k-x_{k-1})
=(1-\gamma a+\beta)x_k-\beta x_{k-1}.
$$

#### 在外推点求导并消元

Nesterov 先把 $y_k$ 展开为 $(1+\beta)x_k-\beta x_{k-1}$。从这里走的梯度步是 $y_k-\gamma a y_k$，故

$$
x_{k+1}=(1-\gamma a)\big((1+\beta)x_k-\beta x_{k-1}\big)
=(1-\gamma a)(1+\beta)x_k-\beta(1-\gamma a)x_{k-1}.
$$

因此 Nesterov 的 $1-\gamma a$ 乘到外推式的两项上。令 $\beta=0$，外推点与当前点重合，两式都给出 $(1-\gamma a)x_k$。手算时可以先单独算出 $y_k$，再乘 $1-\gamma a$ 核对。

## 7. Anderson acceleration

**熟悉。** Anderson 方法加速固定点迭代，而不是直接对历史参数作任意平均。对固定点方程

$$
x=G(x),
\qquad
r(x)=G(x)-x,
$$

先选仿射系数，使历史残差的组合尽量小：

$$
\alpha_k^\star
=\arg\min_{\sum_{i=0}^{m_k}\alpha_{k,i}=1}
\left\Vert \sum_{i=0}^{m_k}\alpha_{k,i}r(x_{k-i})\right\Vert _2^2,
\qquad m_k=\min(m,k).
$$

无阻尼的常见 Type-II 更新为

$$
x_{k+1}
=\sum_i\alpha_{k,i}^\star G(x_{k-i}).
$$

在梯度下降中常取 $G(x)=x-\gamma\nabla f(x)$，此时 $G$ 的固定点就是梯度零点。记忆长度 $m$ 决定可使用的历史，阻尼系数用于抑制系数振荡和数值不稳定。它适合求解 $x=G(x)$ 或等价地 $r(x)=0$ 的固定点问题，实践上可显著加速病态问题。

**边界：** Anderson 不自动获得比 NAG 更好的最坏情形阶数；讲义用下界和实验强调其“实际有效、理论有限”。不要把实验加速误写成所有凸问题的严格优势。

**与课件的区别：** accelerated slides 第 26-27 页用梯度残差和历史点组合介绍动机。上面的完整固定点算法按 [Mai–Johansson（2020），Algorithm 1](https://arxiv.org/abs/1910.08590) 书写，并显式保留映射 $G$。原生 Anderson 还可能失去全局收敛保证，实际需要阻尼、正则化或保护步骤；原课件的简写不应当作完整伪代码照搬。

### 从系数约束找到唯一最优组合

对固定步长的梯度映射，历史残差是历史梯度乘以同一个 $-\gamma$。把历史梯度按列组成 $D$，残差组合的平方范数与 $\|D\alpha\|_2^2$ 仅差常数因子。令 $H=D^\top D$。若 $D$ 满列秩，则对每个 $v\ne0$ 都有 $Dv\ne0$，从而 $v^\top Hv=\|Dv\|_2^2>0$，可以用第 3 讲的加权内积。

先考虑一般的约束 $a^\top\alpha=1$，其中 $a\ne0$。要给目标 $\alpha^\top H\alpha/2$ 找下界，试着把约束写成同一内积：令 $u=H^{-1}a$，由 $H^\top=H$ 得 $u^\top H\alpha=(Hu)^\top\alpha=a^\top\alpha=1$。于是

$$
1=(u^\top H\alpha)^2
\le (u^\top Hu)(\alpha^\top H\alpha)
=(a^\top H^{-1}a)(\alpha^\top H\alpha).
$$

因为 $a\ne0$，可逆性给出 $u=H^{-1}a\ne0$，故 $a^\top H^{-1}a=u^\top Hu>0$。两边可除以这个数，得到目标下界 $1/(2a^\top H^{-1}a)$。怎样判断下界能达到？取等要求 $\alpha=tH^{-1}a$。代回约束，唯一可取 $t=1/(a^\top H^{-1}a)$。这个向量可行且达到下界，因此是唯一最优解。Anderson 的系数和为 1，相当于把 $a$ 取成全 1 向量。若历史列相关， $H$ 会奇异，上述求逆步骤就失去了前提。

取两列历史梯度 $(1,0)^\top$ 与 $(2,1)^\top$ 来验算。把系数记为 $s,1-s$，组合梯度就是 $(2-s,1-s)^\top$。平方长度的一半在 $s=3/2$ 时达到 $1/4$。此时另一个系数为 $-1/2$，两者仍然相加为一。这也解释了为什么仿射约束允许负系数。

## 8. 选择指南

- 光滑凸问题、计算梯度昂贵：NAG 是理论首选。
- 非凸神经网络：Nesterov/SGD 变体仍是工程主力，但经典最坏情形保证变弱。
- 希望保留二阶历史但目标非二次：Anderson 是实用工具，需做稳定性和阻尼。
- 仅凭“动量”标签不能判断收敛，必须同时看步长、曲率、噪声和是否确定性。

## 常见误解

- 强凸收缩因子与步长必须配套： $\gamma=1/L$ 对应 $1-\mu/L$，不能与 $\gamma=2/(L+\mu)$ 的结果互换。
- Nesterov 的最优性针对一阶光滑凸问题的阶数，不表示它在所有非凸深度网络上必然优于 SGD 或 Adam。
- Anderson 不是对历史参数的简单加权平均；真正参与更新的是固定点映射 $G$ 的输出。
- 非凸 $O(1/K)$ 结论不能脱离函数有下界和规定步长单独使用。

## 仅作了解

- 所有矩阵特征值计算和 heavy-ball 的完整参数最优化推导。
- Nesterov 下界证明中对抗性函数构造。
- Anderson 的完整局部收敛条件与不同记忆长度实现。

## 自测

1. 写出可微凸函数的一阶下界和 $L$-光滑的定义。
2. 为什么 GD 的非凸复杂度不能简单写成 $O(1/\epsilon)$？
3. Polyak 和 Nesterov 分别在哪一点使用历史信息？
4. 强凸 GD 的 $(1-\mu/L)^K$ 与条件数有什么关系？

## 资料定位

| 主题 | 原始资料位置 |
|---|---|
| 凸集、凸函数、强凸与光滑 | `01` slides PDF 页序 3、5、7-9 |
| GD 更新、下降引理、非凸/凸/强凸速率 | `01` slides PDF 页序 11、14、17、19、21；本笔记统一为 $K$ 次更新，原稿部分公式使用 $K+1$ 项 |
| Polyak 与 NAG 更新、步长和动量 | `03` accelerated slides PDF 页序 5、8、18-19、22-23 |
| Anderson 与一阶下界 | `03` PDF 页序 26-27、30；完整固定点形式另见上述原论文 Algorithm 1 |

表中 `01`、`03` 对应顶部配套文件的编号；页码均为 PDF 页序。笔记取 $\gamma=1/L$ 的凸 GD 界是标准补充推导，课件第 19 页采用 $1/(2L)$，两者不能混用常数。

当训练目标是大规模数据集上的平均损失时，完整梯度仍可通过遍历全部样本计算；由于成本较高，实践中常用随机样本或小批量梯度进行估计。各样本损失可微时，平均损失的梯度等于各样本梯度的平均，而不是在数学上只能抽样：[[Lecture-06_Stochastic-Gradient-Descent]]。
