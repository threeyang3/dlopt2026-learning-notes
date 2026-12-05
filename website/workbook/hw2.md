## 1. 从 Bayes 公式到二分类的对数几率

原题页码 1
先读小节 4.2

### 题目

二分类中两类先验各为 $1/2$。当 $Y=1$ 与 $Y=0$ 时，观测到 $X=1$ 的概率分别为 $0.8$ 和 $0.2$。求 $P(Y=1\mid X=1)$。再用 $\pi_k=P(Y=k)$ 和 $p_k(x)=P(X=x\mid Y=k)$，在两类条件概率与先验均为正时，将后验写为 $1/(1+e^{-z(x)})$ 并求 $z(x)$。

### 起笔提示

先画两条分支，各自把先验乘以似然。一般情形下，把后验分母的两项都除以第 1 类的那一项。

### 分步解答

**（1）** 由[全概率公式](#lecture/4/2-条件概率与-bayes-公式)，
$$
P(X=1)=0.8\times\frac12+0.2\times\frac12=\frac12.
$$
故
$$
P(Y=1\mid X=1)
=\frac{P(X=1\mid Y=1)P(Y=1)}{P(X=1)}=0.8.
$$

**（2）** 当 $\pi_0,\pi_1>0$ 时，由贝叶斯公式，
$$
P(Y=1\mid X=x)
=\frac{p_1(x)\pi_1}{p_0(x)\pi_0+p_1(x)\pi_1}
=\frac{1}{1+\dfrac{p_0(x)\pi_0}{p_1(x)\pi_1}}
=\frac{1}{1+e^{-z(x)}},
$$
其中 $z(x)$ 是[后验的对数几率](#lecture/4/二分类的后验为什么能写成-sigmoid)，即
$$
z(x)=\ln\frac{p_1(x)\pi_1}{p_0(x)\pi_0}.
$$
若某一先验概率为零，后验概率相应为 $0$ 或 $1$，可由上述表达式取极限得到。

### 换一道试试

保持两类似然不动，把第 1 类先验改为 $1/5$。后验还等于 $0.8$ 吗？

### 核对思路

按[先验乘以似然](#lecture/4/二分类的后验为什么能写成-sigmoid)计算，两类联合概率此时均为 $0.16$，故后验为 $1/2$。似然要与先验一起比较。

## 2. 用伯努利掩码分析 dropout

原题页码 1
先读小节 4.3,4.4

### 题目

保留概率为 $0<p\le1$， $M\sim\mathrm{Bernoulli}(p)$，固定输入 $x$，训练输出 $Y=Mx/p$。求它的期望、方差，并解释推理时为什么可以直接输出 $x$。

### 起笔提示

列一个只有两行的概率表：以 $p$ 的概率输出 $x/p$，以 $1-p$ 的概率输出 $0$。

### 分步解答

设 $M\sim\mathrm{Bernoulli}(p)$， $Y=Mx/p$，其中 $x$ 为常量。

**（1）** 对于[伯努利掩码](#lecture/4/缩放和乘积怎样影响方差)，有 $EM=p$、 $\mathrm{Var}(M)=p(1-p)$，
$$
EY=\frac{x}{p}EM=x,\qquad
\mathrm{Var}(Y)=\frac{x^2}{p^2}\mathrm{Var}(M)
=\frac{1-p}{p}x^2.
$$

**（2）** 训练时该神经元输出的期望为 $x$；推理时关闭 dropout，直接输出 $x$，故无需再缩放。

### 换一道试试

取 $x=2,p=1/2$。如果把输出再平方，训练时平方的期望与推理时输出的平方相等吗？

### 核对思路

训练时 $Y$ 等概率为 $0$ 或 $4$，按[离散期望的定义](#lecture/4/缩放和乘积怎样影响方差)， $E[Y^2]=8$。推理时 $x^2=4$。缩放匹配的是该单元输出的均值，非线性运算会改变这个比较。

## 3. 从噪声平滑看 Hessian 的迹

原题页码 1
先读小节 4.4,5.2

### 题目

对 $\ell(w)=aw^2/2$（$a>0$）计算 $E[\ell(w+\varepsilon)]$，其中 $\varepsilon\sim N(0,\sigma^2)$。再考虑 $\ell(w)=\tfrac12\sum_i a_iw_i^2$（$a_i>0$），各坐标加独立同分布的同种噪声。求平滑损失，并解释它与各方向曲率、极小值平坦程度的关系。

### 起笔提示

展开平方后，分清哪一项含噪声的一次幂、哪一项含二次幂。再检查附加项是否随参数位置而变。

### 分步解答

**（1）** 展开平方后，代入[零均值噪声的一阶矩和二阶矩](#lecture/4/给二次损失加噪声时留下哪一项) $E\varepsilon=0$、 $E\varepsilon^2=\sigma^2$，
$$
\widetilde\ell(w)
=\frac a2E(w+\varepsilon)^2
=\frac a2\bigl(w^2+2wE\varepsilon+E\varepsilon^2\bigr)
=\ell(w)+\frac{a\sigma^2}{2}.
$$

**（2）** 对 $\ell(w)=\frac12\sum_{i=1}^d a_iw_i^2$，
$$
\begin{aligned}
\widetilde\ell(w)
&=\frac12\sum_{i=1}^d a_iE(w_i+\varepsilon_i)^2\\
&=\frac12\sum_{i=1}^d a_i(w_i^2+\sigma^2)\\
&=\ell(w)+\frac{\sigma^2}{2}\sum_{i=1}^d a_i.
\end{aligned}
$$

**（3）** 按[Hessian 的定义](#lecture/4/给二次损失加噪声时留下哪一项)，本题的二阶导数矩阵为 $H=\nabla^2\ell(w)=\mathrm{diag}(a_1,\ldots,a_d)$，故
$$
\widetilde\ell(w)=\ell(w)+\frac{\sigma^2}{2}\mathrm{tr}(H).
$$
附加项正比于各方向曲率之和。对原损失值相同的极小值，在小扰动的二阶近似下，曲率之和越小，扰动后的期望损失越小，故噪声平滑偏好较平坦的极小值。

本题 $a_i$ 固定，附加项与 $w$ 无关，因此
$$
\arg\min_w\widetilde\ell(w)=\arg\min_w\ell(w)=\{0\}.
$$

### 换一道试试

两个盆地底部等高，局部 Hessian 的特征值分别为 $(1,9)$ 与 $(4,4)$。各向同性的小噪声在二阶近似下偏向哪一个？

### 核对思路

两者的迹分别为 $10$、 $8$。第二个的预期损失增量较小。比较的是[各方向曲率之和](#lecture/4/给二次损失加噪声时留下哪一项)。

## 4. 确定保持激活方差的权重尺度

原题页码 1–2
先读小节 4.4

### 题目

线性层输出 $Y=\sum_{i=1}^n W_iX_i$。这 $2n$ 个变量相互独立、均值为零，权重方差为 $\sigma_w^2$，输入方差为 $\sigma_x^2$。求 $E[Y]$、 $\mathrm{Var}(Y)$，再求保持输入输出方差相等的初始化尺度。

### 起笔提示

先计算一个乘积的二阶矩，然后用不同乘积之间的独立性处理求和。最后分清标准差与方差。

### 分步解答

设 $Y=\sum_{i=1}^nW_iX_i$，各变量相互独立，且均值为零。

**（1）**
$$
EY=\sum_{i=1}^nE(W_iX_i)
=\sum_{i=1}^n(EW_i)(EX_i)=0.
$$

**（2）** 用[独立乘积的二阶矩](#lecture/4/独立乘积之和与初始化尺度)计算单项方差，
$$
\mathrm{Var}(W_iX_i)
=E(W_i^2X_i^2)
=E(W_i^2)E(X_i^2)=\sigma_w^2\sigma_x^2.
$$
又 $W_iX_i$ 相互独立，故
$$
\mathrm{Var}(Y)
=\sum_{i=1}^n\mathrm{Var}(W_iX_i)
=n\sigma_w^2\sigma_x^2.
$$

**（3）** 若 $\sigma_x^2>0$，则
$$
n\sigma_w^2\sigma_x^2=\sigma_x^2
\quad\Longrightarrow\quad
\boxed{\sigma_w^2=\frac1n},\qquad \sigma_w=\frac1{\sqrt n}.
$$
若 $\sigma_x^2=0$，方差保持条件自动成立。

### 换一道试试

输入维度由 $64$ 变为 $256$，为了保持方差，权重的标准差应变为原来的几倍？

### 核对思路

按[输入维度与初始化尺度的关系](#lecture/4/独立乘积之和与初始化尺度)，标准差从 $1/8$ 降到 $1/16$，是原来的 $1/2$。权重方差才是原来的 $1/4$。

## 5. 用两个样本算清全量与批量梯度

原题页码 2
先读小节 4.4,6.2

### 题目

数据只有 $z=\pm1$ 两点，等权。令 $\ell(w;z)=(w-z)^2/2$。求平均损失的全量梯度，再求单次均匀抽样的 $g(w)=w-Z$ 的均值与方差。独立有放回抽两次，求平均梯度的均值、方差并与单次结果比较。

### 起笔提示

把 $w$ 当作本轮已经给定的数，把随机性全部放在 $Z$ 上。平均两项时，求方差会把分母平方。

### 分步解答

**（1）**
$$
L(w)=\frac14\bigl[(w-1)^2+(w+1)^2\bigr]
=\frac12(w^2+1),\qquad \nabla L(w)=w.
$$

**（2）** $Z$ 等概率取 $1,-1$，故 $EZ=0$、 $\mathrm{Var}(Z)=1$。固定 $w$，
$$
Eg(w)=E(w-Z)=w=\nabla L(w),\qquad
\mathrm{Var}(g(w))=1.
$$

**（3）** 计算[独立样本平均后的方差](#lecture/6/批平均的平方范数要展开哪些项)。由 $Z_1,Z_2$ 独立同分布，
$$
E\bar g(w)=w-\frac{EZ_1+EZ_2}{2}=w,
$$
$$
\mathrm{Var}(\bar g(w))
=\frac14\bigl[\mathrm{Var}(Z_1)+\mathrm{Var}(Z_2)\bigr]
=\frac12.
$$

**（4）** 批量由 $1$ 增至 $2$，[梯度估计仍无偏](#lecture/6/批平均的平方范数要展开哪些项)，方差由 $1$ 降至 $1/2$。一般地，独立有放回采样的批量为 $B$ 时，本题梯度估计的方差为 $1/B$。

### 换一道试试

改成一次把两个样本都取走，即不放回地抽两个。平均梯度的方差呢？

### 核对思路

样本总是一正一负，平均梯度恒为 $w$，方差为 $0$。[有放回抽样](#lecture/6/批平均的平方范数要展开哪些项)时才会出现两次都为正或两次都为负。

## 6. 经验风险何时无偏

原题页码 2
先读小节 4.4,6.1

### 题目

令 $R(w)=E_{\mathcal D}\ell(w;X,Y)$， $\widehat R_n(w)$ 为 $n$ 个样本损失的平均。证明对固定 $w$ 的无偏性，指出是否需要独立；推导经验风险方差等于单样本损失方差除以 $n$ 的条件。最后解释把同一训练集学出的 $\widehat w$ 代入时会发生什么。

### 起笔提示

分别列出平均值的期望与方差。第二个式子会出现协方差。然后想一个能在单个训练样本上把损失降到零的模型。

### 分步解答

对固定参数 $w$，记 $\ell_i=\ell(w;X_i,Y_i)$，并假设所涉及的期望存在。

**（1）** 只需每个样本的边缘分布均为 $\mathcal D$，即有
$$
E\widehat R_n(w)
=\frac1n\sum_{i=1}^nE\ell_i
=\frac1n\sum_{i=1}^nR(w)=R(w).
$$
此处仅使用[期望的线性性](#lecture/6/先固定参数-再判断经验风险是否无偏)，不要求样本相互独立。

**（2）** 假设样本独立同分布且 $\mathrm{Var}(\ell(w;X,Y))<\infty$，则
$$
\begin{aligned}
\mathrm{Var}(\widehat R_n(w))
&=\frac1{n^2}\left[\sum_{i=1}^n\mathrm{Var}(\ell_i)
+2\sum_{i<j}\mathrm{Cov}(\ell_i,\ell_j)\right]\\
&=\frac1{n^2}\sum_{i=1}^n\mathrm{Var}(\ell_i)\\
&=\frac{\mathrm{Var}(\ell(w;X,Y))}{n}.
\end{aligned}
$$
独立性用于令[交叉协方差为零](#lecture/6/先固定参数-再判断经验风险是否无偏)；实际上，损失变量两两不相关即可。

**（3）** $\widehat w$ 依赖训练集；给定 $\widehat w$ 后，训练样本的条件分布一般不再是 $\mathcal D$，故（1）中固定 $w$ 的论证不能直接套用。

例如，取 $n=1$、 $Y$ 等概率为 $\pm1$， $\ell(w;Y)=(w-Y)^2$。经验风险最小化给出 $\widehat w=Y_1$，于是
$$
\widehat R_1(\widehat w)=0,
\qquad
R(\widehat w)=E_{Y\text{ 为独立新样本}}(Y_1-Y)^2=2.
$$
因此一般有 $E\widehat R_n(\widehat w)\ne ER(\widehat w)$。

### 换一道试试

把同一观测完整复制 $n$ 份。对固定参数，经验风险的均值和方差各会怎样？

### 核对思路

均值仍是 $R(w)$，整组的平均损失却等于单个观测的损失，因此[方差保持原值](#lecture/6/先固定参数-再判断经验风险是否无偏)。

## 7. 给定总和，用交换性求条件期望

原题页码 2
先读小节 4.5

### 题目

设 $X,Y$ 独立同分布、取正值。先在给定 $S=X+Y$ 时计算 $X/S$ 的条件期望，再求 $E[X/(X+Y)]$。

### 起笔提示

给定总和后，交换两个变量不会改变它们的联合规律。把两个占比相加，观察右边是不是常数。

### 分步解答

记 $S=X+Y$。由 $X,Y$ 独立同分布，[交换两个样本不改变联合分布](#lecture/4/给定总和时利用对称性)，即 $(X,Y)$ 与 $(Y,X)$ 同分布，故
$$
E\left(\frac X S\,\middle|\,S\right)
=E\left(\frac Y S\,\middle|\,S\right).
$$
又 $S>0$ 几乎处处成立，且
$$
E\left(\frac X S\,\middle|\,S\right)
+E\left(\frac Y S\,\middle|\,S\right)
=E\left(\frac{X+Y}{S}\,\middle|\,S\right)=1.
$$
故条件期望均为 $1/2$。由[重期望公式](#lecture/4/给定总和时利用对称性)，
$$
\boxed{E\left(\frac{X}{X+Y}\right)=\frac12}.
$$

### 换一道试试

换成三个独立同分布的正变量 $X_1,X_2,X_3$。第一个占总和的期望是多少？

### 核对思路

三个期望由[交换性](#lecture/4/给定总和时利用对称性)相等，三个占比几乎处处和为 $1$，所以每个都是 $1/3$。

## 8. 用反例区分零协方差与独立

原题页码 2
先读小节 4.5,4.6

### 题目

设 $X$ 在 $[-1,1]$ 上均匀， $Y=X^2$。证明它们协方差为零却不独立。再对标准差为正的二元联合正态分布，证明相关系数 $\rho=0$ 时联合密度分解为两个边缘密度的乘积。

### 起笔提示

前一问找一对由平方关系直接关联的事件。后一问从联合正态密度入手，观察交叉项消失后的指数。

### 分步解答

**（1）** $X\sim U[-1,1]$， $Y=X^2$。由对称性， $EX=EX^3=0$，故
$$
\mathrm{Cov}(X,Y)=E(XY)-(EX)(EY)
=EX^3-(EX)(EX^2)=0.
$$
取 $A=\{|X|\le1/2\}$、 $B=\{Y\le1/4\}$。因 $Y=X^2$，有 $A=B$，于是
$$
P(A\cap B)=\frac12\ne\frac14=P(A)P(B).
$$
这违背了[两个事件独立的乘法条件](#lecture/4/如何证明依赖-以及联合正态的特殊情形)，故 $X,Y$ 不独立。

**（2）** 设 $\sigma_1,\sigma_2>0$。当 $\rho=0$ 时，[二元正态联合密度](#lecture/4/如何证明依赖-以及联合正态的特殊情形)为
$$
\begin{aligned}
f_{X,Y}(x,y)
&=\frac1{2\pi\sigma_1\sigma_2}
\exp\left[-\frac{(x-\mu_1)^2}{2\sigma_1^2}
-\frac{(y-\mu_2)^2}{2\sigma_2^2}\right]\\
&=\left[\frac1{\sqrt{2\pi}\sigma_1}
e^{-\frac{(x-\mu_1)^2}{2\sigma_1^2}}\right]
\left[\frac1{\sqrt{2\pi}\sigma_2}
e^{-\frac{(y-\mu_2)^2}{2\sigma_2^2}}\right]\\
&=f_X(x)f_Y(y).
\end{aligned}
$$
故 $X,Y$ 独立。

### 换一道试试

若只知道两个边缘各自正态且协方差为零，能直接应用第二问吗？

### 核对思路

还需要[联合正态](#lecture/4/如何证明依赖-以及联合正态的特殊情形)。例：令 $X$ 为标准正态， $S$ 为独立的等概率正负号， $Y=SX$。两者边缘均为标准正态且 $E[XY]=0$，但 $|X|=|Y|$ 几乎处处成立，所以它们不独立。

## 9. 换一个分布采样，用权重还原期望

原题页码 2–3
先读小节 4.4,4.5

### 题目

在离散空间上，目标分布为 $p$，可采样分布为 $q$，且 $p(x)>0$ 时 $q(x)>0$。令 $w=p/q$。证明 $E_p f=E_q[fw]$、 $E_qw=1$，并用来自 $q$ 的 $n$ 个独立同分布样本写出无偏估计量。

### 起笔提示

把期望写成求和。采样概率与分母约掉前，先圈出哪些点能在 $q$ 下被抽到。

### 分步解答

设 $p,q$ 为概率质量函数，且 $p(x)>0\Rightarrow q(x)>0$。按[重要性采样的支持集条件](#lecture/4/只能从另一个分布采样时)，在 $q(x)>0$ 处定义 $w(x)=p(x)/q(x)$；其余点令 $w(x)=0$。假设 $E_p|f(X)|<\infty$。

**（1）**
$$
E_q[f(X)w(X)]
=\sum_{x:q(x)>0}q(x)f(x)\frac{p(x)}{q(x)}
=\sum_xp(x)f(x)=E_pf(X).
$$

**（2）**
$$
E_qw(X)=\sum_{x:q(x)>0}q(x)\frac{p(x)}{q(x)}
=\sum_xp(x)=1.
$$

**（3）** 对 $X_1,\ldots,X_n\overset{\mathrm{i.i.d.}}{\sim}q$，取
$$
\widehat\mu_n=\frac1n\sum_{i=1}^nf(X_i)w(X_i).
$$
由（1）和[期望的线性性](#lecture/4/只能从另一个分布采样时)，
$$
E\widehat\mu_n
=\frac1n\sum_{i=1}^nE_q[f(X_i)w(X_i)]
=E_pf(X),
$$
故 $\widehat\mu_n$ 为无偏估计量。

### 换一道试试

若 $p(1)=1/2$ 而 $q(1)=0$，取 $f(x)=\mathbf1_{\{x=1\}}$，会发生什么？

### 核对思路

正确期望为 $1/2$，但所有从 $q$ 抽出的点上 $f$ 都是 $0$。任何有限权重都无法从这些观测恢复遗漏的贡献，因为[采样分布没有覆盖目标分布的支持集](#lecture/4/只能从另一个分布采样时)。

## 10. 从方差非负导出协方差界

原题页码 3
先读小节 4.6

### 题目

设 $X,Y$ 有有限正方差， $U=X-EX,V=Y-EY$。对任意实数 $t$ 展开 $\mathrm{Var}(U+tV)$，再据此证明协方差的柯西–施瓦茨界。

### 起笔提示

展开后得到以 $t$ 为自变量的二次多项式。二次项系数为正，且多项式处处非负，这对判别式有什么要求？

### 分步解答

记 $U=X-EX$、 $V=Y-EY$，则 $EU=EV=0$。

**（1）** 对任意 $t\in\mathbb R$，
$$
\begin{aligned}
\mathrm{Var}(U+tV)
&=E(U+tV)^2\\
&=EU^2+2tE(UV)+t^2EV^2\\
&=\mathrm{Var}(X)+2t\mathrm{Cov}(X,Y)
+t^2\mathrm{Var}(Y).
\end{aligned}
$$

**（2）** 上式是[中心化变量的平方期望](#lecture/4/从平方非负推出协方差界)，对任意 $t$ 都非负，且 $\mathrm{Var}(Y)>0$，故[二次多项式的判别式](#lecture/4/用判别式证明协方差界并判断取等)满足
$$
\Delta=4\mathrm{Cov}(X,Y)^2
-4\mathrm{Var}(X)\mathrm{Var}(Y)\le0.
$$
因此
$$
\boxed{|\mathrm{Cov}(X,Y)|
\le\sqrt{\mathrm{Var}(X)}\sqrt{\mathrm{Var}(Y)}}.
$$

### 换一道试试

什么情况下绝对值界取等？

### 核对思路

[协方差界取等](#lecture/4/用判别式证明协方差界并判断取等)时，判别式为零意味着存在 $t$ 使 $\mathrm{Var}(U+tV)=0$。该变量已中心化，故 $U=-tV$ 几乎处处成立；反之线性相关也给出等号。

## 11. 把标量损失反传过四层网络

原题页码 3
先读小节 3.1,3.2

### 题目

输入 $z_0=x$ 维度为 $d$。前三层依次做 $h_k=W_k z_{k-1},\ z_k=\sigma(h_k)$，宽度为 $p,q,r$，激活逐元素作用且在计算点可导。末层输出 $\widehat y=W_4 z_3\in\mathbb R^s$，损失 $L=f(\widehat y)$ 是标量。写出前向缓存、反向递推、四个权重梯度和各自形状。

### 起笔提示

在纸上写下 $d\to p\to q\to r\to s$。反向时先让后一层的权重转置把误差信号送回来，再乘本层的激活导数。

### 分步解答

采用列梯度， $\odot$ 表示逐元素乘积，激活函数在所考察点可导。

**前向传播：** 令 $z_0=x$，依次计算并保存
$$
h_1=W_1x,\quad z_1=\sigma(h_1),\qquad
h_2=W_2z_1,\quad z_2=\sigma(h_2),
$$
$$
h_3=W_3z_2,\quad z_3=\sigma(h_3),\qquad
\widehat y=W_4z_3,\quad L=f(\widehat y).
$$

**反向传播：** 由矩阵乘积求导与[链式法则](#lecture/3/穿过激活函数再反传一层)，
$$
\begin{aligned}
\delta_4&=\nabla f(\widehat y)\in\mathbb R^s,\\
\delta_3&=(W_4^\top\delta_4)\odot\sigma'(h_3)\in\mathbb R^r,\\
\delta_2&=(W_3^\top\delta_3)\odot\sigma'(h_2)\in\mathbb R^q,\\
\delta_1&=(W_2^\top\delta_2)\odot\sigma'(h_1)\in\mathbb R^p.
\end{aligned}
$$
其中 $\delta_k=\partial L/\partial h_k$（$k=1,2,3$）。所求梯度为
$$
\boxed{\begin{aligned}
\frac{\partial L}{\partial W_4}&=\delta_4z_3^\top\in\mathbb R^{s\times r},\\
\frac{\partial L}{\partial W_3}&=\delta_3z_2^\top\in\mathbb R^{r\times q},\\
\frac{\partial L}{\partial W_2}&=\delta_2z_1^\top\in\mathbb R^{q\times p},\\
\frac{\partial L}{\partial W_1}&=\delta_1x^\top\in\mathbb R^{p\times d}.
\end{aligned}}
$$
事实上，固定该层输入 $z_{k-1}$，有
$$
dL=\delta_k^\top(dW_k)z_{k-1}
=\langle\delta_kz_{k-1}^\top,dW_k\rangle,
$$
故梯度为上述[输出梯度与该层输入的外积](#lecture/3/穿过激活函数再反传一层)，与对应权重矩阵同形状。

### 换一道试试

若第 2 层宽度 $q=3$、前一层宽度 $p=5$， $W_2$ 的梯度是 $3\times5$ 还是 $5\times3$？

### 核对思路

$\delta_2$ 是 $3\times1$， $z_1^\top$ 是 $1\times5$，[外积](#lecture/3/穿过激活函数再反传一层)给出 $3\times5$，与 $W_2$ 同形。
