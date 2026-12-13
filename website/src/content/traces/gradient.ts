import { vary, type Traces, type Trace } from "./schema";

const t = String.raw;
export const lemma = "下降引理里的二分之一从哪里来？";

// Binary quarters keep all four stages exact (including the midpoint).
function descent(gamma: number): Trace {
  const d = -2 * gamma,
    end = 2 + d,
    f = (x: number) => (x * x) / 2;
  const gain = 2 - f(end),
    linear = -2 * d,
    height = d * d;
  return {
    given: t`$f(x)=x^2/2$，从 $x=2$ 出发。$L=1$，$g_k=2$，步长 $\gamma=${gamma}$，位移 $d=-2\gamma=${d}$。`,
    steps: [
      {
        calc: t`$g(t)=(2-${d === -1 ? "" : -d}t)^2/2$，$g(1)-g(0)=-${gain}$`,
        why: `横轴是走过的比例 t。对斜率积分，得到高度从 2 变为 ${f(end)} 的净变化。`,
        plot: {
          kind: "line",
          quadratic: true,
          range: [0, 2],
          points: [0, 0.5, 1].map((u) => [u, f(2 + u * d)]),
          mark: 2,
        },
      },
      {
        calc: t`$R=-${gain}-(-${linear})=${height / 2}$`,
        why: `起点梯度预测的变化是 2 × (${d})。它多算了 ${height / 2} 的下降量，这就是要控制的误差。`,
        plot: {
          kind: "bars",
          min: -4,
          max: 2,
          items: [
            ["起点预测", -linear],
            ["实际变化", -gain],
            ["误差 R", height / 2],
          ],
        },
      },
      {
        calc: t`$L\|d\|^2=${height}$，$R\le 1\times ${height}/2=${height / 2}$`,
        why: `横轴 t 从 0 到 1，被积函数从 0 线性增至 ${height}。三角形占矩形的一半，面积正好等于上一步的误差。`,
        plot: { kind: "integral", height },
      },
      {
        calc: t`$f(2)-f(${end})=${linear}-${height / 2}=${gain}$`,
        why: `预测能下降 ${linear}，扣除误差上界还剩 ${gain}。直接用首尾函数值相减，得到同一个数。`,
        plot: {
          kind: "split",
          items: [
            ["实际下降", gain],
            ["误差", height / 2],
          ],
        },
      },
    ],
  };
}

export const gradient: Traces = {
  [lemma]: vary("步长 γ", [0.25, 0.5, 0.75, 1], 0.5, descent),
  "为什么只看一条直线，就能检验多维函数的凸性？": {
    given: t`取 $f(u,v)=(u^2+v^2)/2$，从 $(0,0)$ 沿对角线走到 $(1,1)$，看中点 $t=1/2$。`,
    steps: [
      {
        calc: t`$g(t)=f(t,t)=t^2$`,
        why: "从左到右读出起点、中点和终点的高度。路径上的两维坐标现在都由 t 决定。",
        plot: {
          kind: "line",
          quadratic: true,
          points: [
            [0, 0],
            [0.5, 0.25],
            [1, 1],
          ],
          mark: 1,
        },
      },
      {
        calc: t`$g'(t)=2t$，$g''(t)=2$`,
        why: "同样走半段，斜率每次增加 1。右半段每处的斜率都不小于左半段。",
        plot: {
          kind: "line",
          points: [
            [0, 0],
            [0.5, 1],
            [1, 2],
          ],
          mark: 1,
        },
      },
      {
        calc: t`$\frac{0.25-0}{0.5}=0.5<\frac{1-0.25}{0.5}=1.5$`,
        why: "中点到连线的竖直距离为 0.25，说明函数值低于两端高度的平均值。",
        plot: {
          kind: "bars",
          items: [
            ["中点高度", 0.25],
            ["连线高度", 0.5],
          ],
        },
      },
    ],
  },
  "哪个方向决定强凸常数，哪个方向限制步长？": {
    given: t`$Q=\mathrm{diag}(1,9)$，从原点走 $d=(1,1)$。再用两个轴向作对照。`,
    steps: [
      {
        calc: t`$\frac12 d^\top Qd=0.5+4.5=5$`,
        why: "原点的梯度为零。两轴走的距离相同，纵轴却贡献了九成的函数增量。",
        plot: {
          kind: "split",
          items: [
            ["横轴", 0.5],
            ["纵轴", 4.5],
          ],
        },
      },
      {
        calc: t`$\|d\|=\sqrt2$，$v=(1,1)/\sqrt2$`,
        why: "保持 45° 方向，把长度缩到 1。弯曲量除以长度平方 2，从 5 降到 2.5。",
        plot: {
          kind: "bars",
          items: [
            ["原位移", 5],
            ["单位位移", 2.5],
          ],
        },
      },
      {
        calc: t`$v^\top Qv=1/2+9/2=5$`,
        why: "对角方向的曲率是两个特征值的平均值。把权重全移到横轴就得到下限 1。",
        plot: {
          kind: "bars",
          items: [
            ["横轴", 1],
            ["45°", 5],
            ["纵轴", 9],
          ],
        },
      },
      {
        calc: t`$\|Qv\|^2=1/2+81/2=41$`,
        why: t`比较长度要先开方。纵轴上梯度改变得最快，故 $L=9$，与 $\mu=1$ 相差 9 倍。`,
        plot: {
          kind: "bars",
          items: [
            ["横轴", 1],
            ["45°", Math.sqrt(41), "√41 ≈ 6.4"],
            ["纵轴", 9],
          ],
        },
      },
    ],
  },
  "在新坐标里做一次梯度下降，回到原坐标会怎样？": {
    given: t`仍用 $Q=\mathrm{diag}(1,9)$，取 $x=(1,1)$，$S=\mathrm{diag}(1,1/3)$，步长为 1。`,
    steps: [
      {
        calc: t`$S^\top (1,9)^\top=(1,3)^\top$`,
        why: "沿纵轴的新坐标每变 1，原坐标只变三分之一，所以这一分量的梯度从 9 变成 3。",
        plot: {
          kind: "vectors",
          arrows: [
            [1, 9, "原梯度"],
            [1, 3, "新梯度"],
          ],
        },
      },
      {
        calc: t`$M_{22}=(1/3)\cdot9\cdot(1/3)=1$`,
        why: "两侧各缩一次纵轴，原来 9 倍的差距消失了。新坐标中两个方向的曲率都为 1。",
        plot: {
          kind: "matrix",
          label: "M =",
          cells: [
            [1, 0],
            [0, 1],
          ],
          mark: [0, 3],
        },
      },
      {
        calc: t`$\Delta x=S(-1,-3)^\top=(-1,-1)^\top$`,
        why: "映回原坐标时纵向位移再除以 3。从 (1, 1) 加上这段位移，一步到达原点。",
        plot: {
          kind: "vectors",
          arrows: [
            [-1, -3, "Δw"],
            [-1, -1, "Δx"],
          ],
        },
      },
    ],
  },
  "为什么梯度下降要沿负梯度走这一步？": {
    given: t`取 $f(x)=x^2/2$，从 $x_k=2$ 出发。梯度是 2，步长 $\gamma=1/2$。`,
    steps: [
      {
        calc: t`$m(-1)=2-2+1=1$`,
        why: "试着向左走 1。切线预测下降 2，距离代价加回 1，模型给出的下降量是 1。",
        plot: {
          kind: "bars",
          items: [
            ["起点", 2],
            ["线性项", -2],
            ["距离代价", 1],
            ["模型值", 1],
          ],
        },
      },
      {
        calc: t`$2+2d+d^2=1+(d+1)^2$`,
        why: "把位移从 −2 改到 0，中间的 −1 使平方项消失。两侧离它一样远，模型值相同。",
        plot: {
          kind: "line",
          quadratic: true,
          points: [
            [-2, 2],
            [-1, 1],
            [0, 2],
          ],
          mark: 1,
        },
      },
      {
        calc: t`$d=-0.5\times2=-1$，$x_{k+1}=1$`,
        why: "横轴现在表示位置。位移是 −1，落点是 1。代回原函数，真实值从 2 变到 0.5。",
        plot: {
          kind: "axis",
          points: [
            [0, "最优点 0"],
            [1, "落点 1"],
            [2, "起点 2"],
          ],
        },
      },
    ],
  },
  "怎样把每一步的保证变成迭代次数？": {
    given: t`$f(x)=x^2/2$，$x_0=2$，步长 $1/2$。想让梯度范数降到 $1/2$ 以内（含等号）。`,
    steps: [
      {
        calc: t`$(2-0.5)+(0.5-0.125)=1.875$`,
        why: "两步的分界点高度是 0.5。在第一段减掉，再在第二段加回，合计只剩首尾差。",
        plot: {
          kind: "line",
          points: [
            [0, 2],
            [1, 0.5],
            [2, 0.125],
          ],
          mark: 1,
        },
      },
      {
        calc: t`$\tfrac14(2^2+1^2)=1.25\le1.875\le2$`,
        why: "左端只用前两次梯度。右端把末值替换成全局下界 0，总下降量就一定不超过 2。",
        plot: {
          kind: "bars",
          items: [
            ["保证下降", 1.25],
            ["实际下降", 1.875],
            ["最多下降", 2],
          ],
        },
      },
      {
        calc: t`$8/K\le(1/2)^2 \Rightarrow K\ge32$`,
        why: "图上是实际梯度范数，更新两次就触到目标线。32 给的是前 K 个点里至少有一个达标的充分条件。",
        plot: {
          kind: "line",
          points: [
            [0, 2],
            [1, 1],
            [2, 0.5],
            [3, 0.25],
          ],
          mark: 2,
          ref: 0.5,
        },
      },
    ],
  },
  "怎样选一个能兼顾所有方向的步长？": {
    given: t`两条轴的曲率是 1 和 9，初始位置 $(3,4)$，到原点的距离是 5。`,
    steps: [
      {
        calc: t`$\gamma<\min(2,2/9)=2/9$`,
        why: "图中是各轴允许的步长上限。纵轴先触到边界，步长等于 2/9 时它会等幅振荡。",
        plot: {
          kind: "bars",
          items: [
            ["横轴", 2],
            ["纵轴", 2 / 9, "2/9"],
          ],
        },
      },
      {
        calc: t`$\gamma=2/(1+9)=0.2$`,
        why: "横向乘 0.8，纵向乘 −0.8。两者到零的距离相等，只有纵向会翻到另一边。",
        plot: {
          kind: "bars",
          items: [
            ["横轴", 0.8],
            ["纵轴", -0.8],
          ],
        },
      },
      {
        calc: t`$(3,4)\to (2.4,-3.2)$，$\|x_1\|=4$`,
        why: "两轴的绝对值都缩为八成。下一步纵向变回正数，距离再从 4 缩到 3.2。",
        plot: {
          kind: "vectors",
          arrows: [
            [3, 4, "起点"],
            [2.4, -3.2, "一步"],
          ],
        },
      },
    ],
  },
  "两种动量法为什么会走到不同的位置？": {
    given: t`$f(x)=x^2/2$，从 4 走到 2，取惯性系数 $\beta=1/2$，步长 $\gamma=1/2$。`,
    steps: [
      {
        calc: t`$y_k=2+0.5(2-4)=1$`,
        why: "前一步向左走了 2，保留一半惯性就再向左走 1。两个算法共用这个外推点。",
        plot: {
          kind: "axis",
          points: [
            [1, "外推 1"],
            [2, "当前 2"],
            [4, "上次 4"],
          ],
        },
      },
      {
        calc: t`$1-0.5\times2=0$，$1-0.5\times1=0.5$`,
        why: "重球法在 2 处求导，Nesterov 在 1 处求导。起跳位置相同，第二种方法只减去一半。",
        plot: {
          kind: "bars",
          items: [
            ["重球位移", -1],
            ["外推后位移", -0.5],
          ],
        },
      },
    ],
  },
  "历史梯度的系数为什么可以是负数？": {
    given: t`两列梯度分别为 $(1,0)$ 和 $(2,1)$，系数之和为 1，故 $a=(1,1)^\top$。`,
    steps: [
      {
        calc: t`$H_{12}=H_{21}=1\times2+0\times1=2$`,
        why: "对角线上是两列各自的平方长度 1 和 5。非对角线的内积为 2，行列式为 5−4=1。",
        plot: {
          kind: "matrix",
          label: "H =",
          cells: [
            [1, 2],
            [2, 5],
          ],
          mark: [1, 2],
        },
      },
      {
        calc: t`$Hu=(3-2,6-5)^\top=a$`,
        why: "解出 u = (3, −1)。把它与 H 的两行分别做内积，都得到约束所需的 1。",
        plot: {
          kind: "bars",
          items: [
            ["u₁", 3],
            ["u₂", -1],
          ],
        },
      },
      {
        calc: t`$u^\top Hu=3-1=2$，$\frac1{2\times2}=\frac14$`,
        why: "下界为 1/4。取等时系数向量沿着 u，两个分量要按相同倍数缩放。",
        plot: {
          kind: "flow",
          nodes: ["(3, −1)", "(3t, −t)", "2t"],
          ops: ["乘 t", "求和"],
        },
      },
      {
        calc: t`$2t=1\Rightarrow\alpha=(1.5,-0.5)^\top$`,
        why: "组合梯度为 (0.5, −0.5)，平方长度的一半正好是 1/4。负权重抵消了第一列的一部分。",
        plot: {
          kind: "vectors",
          arrows: [
            [1.5, 0, "第一项"],
            [-1, -0.5, "第二项"],
            [0.5, -0.5, "合成"],
          ],
        },
      },
    ],
  },
};
