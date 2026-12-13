import { vary, type Traces } from "./schema";

export const foundations: Traces = {
  // 第 1 讲
  "分类分数怎样变成两个样本的平均损失？": vary(
    "权重 ln k 中的 k",
    [3, 4, 9],
    3,
    (k) => {
      const score = Math.log(k);
      const p = k / (k + 1);
      const q = 1 / (k + 1);
      const lossA = -Math.log(p);
      const lossB = -Math.log(q);
      const mean = (lossA + lossB) / 2;
      return {
        given: String.raw`甲、乙的特征都是 $h=1$，标签分别为第 1、2 类。取 $w=(\ln ${k},0)$，偏置为零。`,
        steps: [
          {
            calc: String.raw`$s_1=1\times\ln ${k}+0=\ln ${k}$，$s_2=1\times0+0=0$。`,
            why: "两个样本的特征相同，增大 k 会同时提高它们的第 1 类分数。",
            plot: {
              kind: "bars",
              max: Math.log(9),
              items: [
                ["第 1 类", score, `ln ${k} ≈ ${score.toFixed(3)}`],
                ["第 2 类", 0],
              ],
            },
          },
          {
            calc: String.raw`$e^{\ln ${k}}+e^0=${k}+1=${k + 1}$，$p=(${k}/${k + 1},1/${k + 1})$。`,
            why: `两个分数取指数后，数值之比是 ${k} 比 1，归一化保留了这个比例。`,
            plot: {
              kind: "split",
              items: [
                ["第 1 类", p],
                ["第 2 类", q],
              ],
            },
          },
          {
            calc: String.raw`$\ell_1=-\ln ${p}\approx${lossA.toFixed(3)}$，$\ell_2=-\ln ${q}\approx${lossB.toFixed(3)}$。`,
            why: `乙的标签是第 2 类，模型只给它 ${q} 的概率，所以乙的损失更大。`,
            plot: {
              kind: "bars",
              max: Math.log(10),
              items: [
                ["甲的损失", lossA, lossA.toFixed(3)],
                ["乙的损失", lossB, lossB.toFixed(3)],
              ],
            },
          },
          {
            calc: String.raw`$F=\dfrac{-\ln ${p}-\ln ${q}}{2}\approx${mean.toFixed(3)}$。`,
            why: "增大 k 时，乙的损失增幅超过甲的降幅，所以中点标出的平均损失也会增大。",
            plot: {
              kind: "axis",
              range: [0, 2.31],
              points: [
                [lossA, `甲 ${lossA.toFixed(3)}`],
                [mean, `均值 ${mean.toFixed(3)}`],
                [lossB, `乙 ${lossB.toFixed(3)}`],
              ],
            },
          },
        ],
      };
    },
  ),

  // 第 2 讲
  "最小二乘梯度里为什么有转置？": {
    given: String.raw`取 $A=(1,2)^\top$，$b=(1,1)^\top$。从 $x=1$ 出发，沿 $h=1$ 改变步幅 $t$。`,
    steps: [
      {
        calc: String.raw`$r(1+t)=(t,1+2t)^\top$。取 $t=-0.4$，得 $r(0.6)=(-0.4,0.2)^\top$。`,
        why: "比较两支残差箭头，参数减小 0.4 时，第二个分量减小了 0.8。",
        plot: {
          kind: "vectors",
          arrows: [
            [0, 1, "x = 1"],
            [-0.4, 0.2, "x = 0.6"],
          ],
        },
      },
      {
        calc: String.raw`$f(1+t)=\tfrac12[t^2+(1+2t)^2]$ $=0.5+2t+2.5t^2$。`,
        why: "横轴是步幅，起点处的斜率为 2，向左走到 −0.4 时损失从 0.5 降到 0.1。",
        plot: {
          kind: "line",
          points: [
            [-0.8, 0.5],
            [-0.6, 0.2],
            [-0.4, 0.1],
            [-0.2, 0.2],
            [0, 0.5],
            [0.2, 1],
          ],
          mark: 4,
        },
      },
      {
        calc: String.raw`$A^\top r(1)=1\times0+2\times1=2$，$A^\top r(0.6)=-0.4+0.4=0$。`,
        why: "转置后按权重 1 和 2 加总残差，两项在最低点恰好抵消。",
        plot: {
          kind: "bars",
          items: [
            ["x=1 第 1 项", 0],
            ["x=1 第 2 项", 2],
            ["x=0.6 第 1 项", -0.4],
            ["x=0.6 第 2 项", 0.4],
          ],
        },
      },
      {
        calc: String.raw`$A^\top A=1^2+2^2=5$，$\dfrac{f'(1)-f'(0.6)}{1-0.6}=\dfrac{2-0}{0.4}=5$。`,
        why: "横轴换成参数，纵轴画梯度，直线斜率 5 就是损失的曲率。",
        plot: {
          kind: "line",
          points: [
            [0.2, -2],
            [0.6, 0],
            [1, 2],
            [1.4, 4],
          ],
          mark: 2,
          ref: 0,
        },
      },
    ],
  },

  "逻辑损失求两次导数时，负号去了哪里？": {
    given: String.raw`取特征 $a=(2,1)^\top$，标签 $y=1$，在 $x=(0,0)^\top$ 处求导。`,
    steps: [
      {
        calc: String.raw`$c=-1\times(2,1)^\top=(-2,-1)^\top$，$s=-2\times0-1\times0=0$。`,
        why: "两个系数都为负，增加第一个参数时，内层分数下降得更快。",
        plot: {
          kind: "bars",
          items: [
            ["系数 c₁", -2],
            ["系数 c₂", -1],
          ],
        },
      },
      {
        calc: String.raw`$\phi'(0)=\dfrac{1}{1+1}=\tfrac12$，$\phi''(0)=\dfrac{1}{(1+1)^2}=\tfrac14$。`,
        why: "外层的斜率和曲率都为正，下一步再乘上内层的系数。",
        plot: {
          kind: "bars",
          items: [
            ["外层斜率", 0.5],
            ["外层曲率", 0.25],
          ],
        },
      },
      {
        calc: String.raw`$\partial_1 f=\tfrac12(-2)=-1$，$\partial_{11}f=\tfrac14(-2)^2=1$。`,
        why: "左上角把 −2 乘了两次，右上角则把 −2 和 −1 各乘一次。",
        plot: {
          kind: "matrix",
          cells: [
            [1, 0.5],
            [0.5, 0.25],
          ],
          mark: [0],
          label: "Hessian",
        },
      },
      {
        calc: String.raw`$t=0$ 时，$\dfrac{d}{dt}\phi(-t)=-\tfrac12$，$\dfrac{d^2}{dt^2}\phi(-t)=\tfrac14$。`,
        why: String.raw`因 $t=2x_1+x_2$，换回第一个参数时，斜率乘 2，曲率乘 4。`,
        plot: {
          kind: "bars",
          items: [
            ["对 t 一阶", -0.5],
            ["对 x₁ 一阶", -1],
            ["对 t 二阶", 0.25],
            ["对 x₁ 二阶", 1],
          ],
        },
      },
    ],
  },

  "换基后怎样找到同一个特征方向？": vary(
    "特征值 λ",
    [-2, 2, 4],
    2,
    (lambda) => ({
      given: String.raw`取 $A=\mathrm{diag}(${lambda},5)$，$v=(1,0)^\top$，让 $P$ 交换两个坐标。`,
      steps: [
        {
          calc: String.raw`$Av=(${lambda},0)^\top$，$u=P^{-1}v=(0,1)^\top$。`,
          why: `旧基下第一坐标的系数是 ${lambda}，换基后，向量的非零分量移到第二位。`,
          plot: {
            kind: "matrix",
            cells: [
              [lambda, 0],
              [0, 5],
            ],
            mark: [0],
            label: "原矩阵 A",
          },
        },
        {
          calc: String.raw`$B=\mathrm{diag}(5,${lambda})$，$Bu=(0,${lambda})^\top=${lambda}u$。`,
          why:
            lambda < 0
              ? `换基前后特征值都是 ${lambda}，向量长度变成原来的 ${Math.abs(lambda)} 倍，方向反转。`
              : `经过两次坐标交换，向量仍沿原方向，长度变成原来的 ${lambda} 倍。`,
          plot: {
            kind: "flow",
            nodes: ["(0, 1)", "(1, 0)", `(${lambda}, 0)`, `(0, ${lambda})`],
            ops: ["P", "A", "P⁻¹"],
          },
        },
      ],
    }),
  ),

  "为什么实对称矩阵能选满一组正交特征向量？": {
    given: String.raw`取 $A=\mathrm{diag}(4,1)$，在单位圆 $v_1^2+v_2^2=1$ 上选方向。`,
    steps: [
      {
        calc: String.raw`$v^\top Av=4v_1^2+1-v_1^2=1+3v_1^2\le4$。`,
        why: String.raw`横轴是第一坐标，两端都取到最大值 4，选右端 $v=(1,0)^\top$。`,
        plot: {
          kind: "line",
          points: [
            [-1, 4],
            [-0.5, 1.75],
            [0, 1],
            [0.5, 1.75],
            [1, 4],
          ],
          mark: 4,
        },
      },
      {
        calc: String.raw`取 $w=(0,1)^\top$，$g(t)=\dfrac{4+t^2}{1+t^2}$，$g(1)=\dfrac52$。`,
        why: "横轴是沿垂直方向走的步幅，往任一侧走再归一化，二次型都会减小。",
        plot: {
          kind: "line",
          points: [
            [-2, 1.6],
            [-1, 2.5],
            [0, 4],
            [1, 2.5],
            [2, 1.6],
          ],
          mark: 2,
        },
      },
      {
        calc: String.raw`$g'(0)=2(0\times4+1\times0)=0$，$Av=(4,0)^\top=4v$。`,
        why: "第二个分量为零，说明矩阵作用后没有沿垂直方向偏移。",
        plot: {
          kind: "bars",
          items: [
            ["沿 v", 4],
            ["沿 w", 0],
          ],
        },
      },
      {
        calc: String.raw`$Aw=(0,1)^\top=1w$，$v^\top Aw=1\times0+0\times1=0$。`,
        why: "两支箭头仍互相垂直，长度 4 和 1 分别给出两个方向的放大倍数。",
        plot: {
          kind: "vectors",
          arrows: [
            [4, 0, "Av"],
            [0, 1, "Aw"],
          ],
        },
      },
    ],
  },

  // 第 3 讲
  "只提高一个分数，为什么其他类别的概率也会变？": {
    given: String.raw`取 $z=(\ln 5,\ln 3,\ln 2)$，只提高第一个分数 $z_1$。`,
    steps: [
      {
        calc: String.raw`$D=5+3+2=10$，$p=(0.5,0.3,0.2)$，$\partial D/\partial z_1=5$。`,
        why: "提高第一类的分数会增大公共分母，后两类的分子不变，占比就会下降。",
        plot: {
          kind: "split",
          items: [
            ["第 1 类", 0.5],
            ["第 2 类", 0.3],
            ["第 3 类", 0.2],
          ],
        },
      },
      {
        calc: String.raw`$J_{11}=0.5(1-0.5)=0.25$，$J_{21}=-0.3\times0.5=-0.15$，$J_{31}=-0.2\times0.5=-0.10$。`,
        why: "第一类的变化率为正，后两类只有分母在变，变化率都为负。",
        plot: {
          kind: "bars",
          items: [
            ["第 1 类", 0.25],
            ["第 2 类", -0.15],
            ["第 3 类", -0.1, "−0.10"],
          ],
        },
      },
      {
        calc: String.raw`$J_{22}=0.3-0.3^2=0.21$，$J_{23}=-0.3\times0.2=-0.06$。`,
        why: "沿高亮的第一列相加，0.25 − 0.15 − 0.10 等于零，其余两列也一样。",
        plot: {
          kind: "matrix",
          cells: [
            [0.25, -0.15, -0.1],
            [-0.15, 0.21, -0.06],
            [-0.1, -0.06, 0.16],
          ],
          mark: [0, 3, 6],
          label: "雅可比矩阵 J",
        },
      },
    ],
  },

  "反传时，误差怎样穿过两层权重？": {
    given: String.raw`取 $x=2$，$U=3$，$V=0.5$，激活为平方，目标 $y=17$，损失为误差平方的一半。`,
    steps: [
      {
        calc: String.raw`$h=3\times2=6$，$z=6^2=36$，$o=0.5\times36=18$。`,
        why: "记下激活前的 6 和激活后的 36，前者用来求导，后者是末层输入。",
        plot: {
          kind: "flow",
          nodes: ["x = 2", "h = 6", "z = 36", "o = 18"],
          ops: ["×3", "平方", "×0.5"],
        },
      },
      {
        calc: String.raw`$L=\tfrac12(18-17)^2=0.5$，$g=18-17=1$。`,
        why: "输出在目标右侧 1 个单位，反传从有方向的差值 +1 开始。",
        plot: {
          kind: "axis",
          points: [
            [17, "目标 17"],
            [18, "输出 18"],
          ],
        },
      },
      {
        calc: String.raw`$\nabla_V L=1\times36=36$，$\nabla_z L=0.5\times1=0.5$。`,
        why: "同一个输出梯度分成两路，36 留给末层权重，0.5 传回激活层。",
        plot: {
          kind: "bars",
          items: [
            ["∂L/∂V", 36],
            ["∂L/∂z", 0.5],
          ],
        },
      },
      {
        calc: String.raw`$\delta=0.5\times(2\times6)=6$，$\nabla_U L=6\times2=12$。`,
        why: "先乘平方函数在 6 处的导数 12，再乘第一层自己的输入 2。",
        plot: {
          kind: "flow",
          nodes: ["∂L/∂z=0.5", "δ = 6", "∂L/∂U=12"],
          ops: ["×12", "×2"],
        },
      },
    ],
  },

  "怎样从投影残差判断加权内积何时取等？": vary(
    "第二坐标 v₂",
    [0, 1, 3],
    3,
    (y) => {
      const residualSq = y * y;
      const normSq = 16 + residualSq;
      const upper = 4 * normSq;
      const gap = upper - 64;
      return {
        given: String.raw`取 $H=\mathrm{diag}(4,1)$，$u=(1,0)^\top$，$v=(2,${y})^\top$。`,
        steps: [
          {
            calc: String.raw`$\|v-tu\|_H^2=4(2-t)^2+${y}^2$ $=${normSq}-16t+4t^2$。`,
            why: `横轴是倍数 t，最低点始终在 t = 2，第二坐标的平方 ${residualSq} 决定它的高度。`,
            plot: {
              kind: "line",
              points: [0, 1, 2, 3, 4].map((t): [number, number] => [
                t,
                4 * (2 - t) ** 2 + residualSq,
              ]),
              mark: 2,
              ref: 0,
            },
          },
          {
            calc: String.raw`$t=\dfrac{4\times1\times2}{4\times1^2}=2$，$v-2u=(0,${y})^\top$。`,
            why:
              y === 0
                ? "原向量与投影完全重合，原点处的圆点表示零残差。"
                : `横向投影始终是 2u，加上长度为 ${y} 的竖直残差，就得到原向量。`,
            plot: {
              kind: "vectors",
              arrows:
                y === 0
                  ? [
                      [2, 0, "v = 2u"],
                      [0, 0, "残差"],
                    ]
                  : [
                      [2, 0, "2u"],
                      [0, y, "残差"],
                      [2, y, "v"],
                    ],
            },
          },
          {
            calc: String.raw`$${normSq}-8^2/4=${residualSq}$，所以 $8^2=64${gap === 0 ? "=" : "<"}4\times${normSq}$。`,
            why:
              gap === 0
                ? "残差为零，两条柱子等长，内积平方恰好达到上界。"
                : `上界与内积平方相差 ${gap}，正好是残差平方长度 ${residualSq} 乘 4。`,
            plot: {
              kind: "bars",
              max: 100,
              items: [
                ["内积平方", 64],
                ["上界", upper],
                ["差值", gap],
              ],
            },
          },
        ],
      };
    },
  ),

  "怎样用同一次换元化简两个二次型？": {
    given: String.raw`取 $A=\mathrm{diag}(4,1)$，$B$ 的对角元为 0，两个非对角元均为 2。`,
    steps: [
      {
        calc: String.raw`$S^{-1}=\mathrm{diag}(\tfrac12,1)$，$4(z_1/2)^2+z_2^2=z_1^2+z_2^2$。`,
        why: "换元把第一坐标缩小一半，平方后刚好抵消系数 4。",
        plot: {
          kind: "matrix",
          cells: [
            [0.5, 0],
            [0, 1],
          ],
          mark: [0],
          label: "换元矩阵 S⁻¹",
        },
      },
      {
        calc: String.raw`$K_{12}=\tfrac12\times2\times1=1$，$K_{21}=1\times2\times\tfrac12=1$。`,
        why: "两处高亮仍然对称，这个矩阵的作用就是交换两个坐标。",
        plot: {
          kind: "matrix",
          cells: [
            [0, 1],
            [1, 0],
          ],
          mark: [1, 2],
          label: "K = S⁻¹BS⁻¹",
        },
      },
      {
        calc: String.raw`取 $V$ 的两列为 $(1,\pm1)^\top/\sqrt2$，得 $C^\top AC=I_2$，$C^\top BC=\mathrm{diag}(1,-1)$。`,
        why: "交换坐标后，第一个单位向量保持原向，第二个反向，所以对角元分别是 1 和 −1。",
        plot: {
          kind: "matrix",
          cells: [
            [1, 0],
            [0, -1],
          ],
          mark: [0, 3],
          label: "CᵀBC = VᵀKV",
        },
      },
    ],
  },

  // 第 4 讲
  "看到一次观测后，怎样更新两类的概率？": {
    given: String.raw`按第 1 类、第 0 类的顺序，先验为 $(0.25,0.75)$，观测 $x$ 的似然为 $(0.48,0.24)$。`,
    steps: [
      {
        calc: String.raw`$a=0.25\times0.48=0.12$，$b=0.75\times0.24=0.18$。`,
        why: "第 1 类的似然是第 0 类的两倍，但先验只有三分之一，联合概率仍较小。",
        plot: {
          kind: "bars",
          items: [
            ["第 1 类", 0.12],
            ["第 0 类", 0.18],
          ],
        },
      },
      {
        calc: String.raw`$P(x)=0.12+0.18=0.30$，$\dfrac{0.12}{0.30}=0.4$，$\dfrac{0.18}{0.30}=0.6$。`,
        why: "只看出现该观测的情形，第 1 类的占比从原来的四分之一升到五分之二。",
        plot: {
          kind: "split",
          items: [
            ["第 1 类", 0.4],
            ["第 0 类", 0.6],
          ],
        },
      },
      {
        calc: String.raw`$z=\ln(0.12/0.18)=\ln(2/3)$，$\dfrac{1}{1+e^{-z}}=\dfrac{1}{1+3/2}=0.4$。`,
        why: "横轴是对数几率，标记点在零的左边，所以第 1 类后验低于 0.5。",
        plot: {
          kind: "line",
          points: [
            [-1, 1 / (1 + Math.E), "0.269"],
            [Math.log(2 / 3), 0.4],
            [0, 0.5],
            [0.5, 1 / (1 + Math.exp(-0.5)), "0.622"],
            [1, 1 / (1 + Math.exp(-1)), "0.731"],
          ],
          mark: 1,
          ref: 0.5,
        },
      },
    ],
  },

  "输入数量增加时，权重的初始化尺度该怎样变？": vary(
    "增加后的输入数",
    [100, 225, 400],
    100,
    (n) => {
      const root = Math.sqrt(n);
      const factor = n / 25;
      const counts = [25, 100, 225, 400];
      return {
        given: String.raw`各输入与权重相互独立、均值为零。输入方差为 1，初始权重方差为 0.04，输入数从 25 增至 ${n}。`,
        steps: [
          {
            calc: String.raw`单项方差为 $0.04\times1=0.04$，$25\times0.04=1$，$${n}\times0.04=${factor}$。`,
            why: `沿用原来的权重方差，输入数变成 ${factor} 倍，输出方差也会变成 ${factor} 倍。`,
            plot: {
              kind: "bars",
              items: [
                ["25 个输入", 1],
                [`${n} 个输入`, factor],
              ],
            },
          },
          {
            calc: String.raw`$25\sigma_w^2=1$ 得 $\sigma_w^2=1/25$，$${n}\sigma_w^2=1$ 得 $\sigma_w^2=1/${n}$。`,
            why: `要使输出方差回到 1，每个权重的方差就要降到原来的 1/${factor}。`,
            plot: {
              kind: "bars",
              items: [
                ["25 个输入", 1 / 25, "1/25"],
                [`${n} 个输入`, 1 / n, `1/${n}`],
              ],
            },
          },
          {
            calc: String.raw`$\sqrt{1/25}=1/5$，$\sqrt{1/${n}}=1/${root}$。`,
            why: `横轴是输入数量，标记点对应的权重标准差是原来的 1/${root / 5}，因为 ${root / 5} 的平方是 ${factor}。`,
            plot: {
              kind: "line",
              points: counts.map((count): [number, number, string] => [
                count,
                1 / Math.sqrt(count),
                `1/${Math.sqrt(count)}`,
              ]),
              mark: counts.indexOf(n),
            },
          },
        ],
      };
    },
  ),

  "为什么零均值噪声仍会改变平均损失？": {
    given: String.raw`取 $H=\mathrm{diag}(2,8)$，$w=(1,1)^\top$，两个噪声分量独立，各以相同概率取 $\pm0.1$。`,
    steps: [
      {
        calc: String.raw`$\Delta q=2\varepsilon_1+8\varepsilon_2+0.01+0.04$。两项噪声都取 $0.1$ 时，$\Delta q=0.2+0.8+0.05=1.05$。`,
        why: "把两个噪声都反号的情形配成一对，取平均时线性项抵消，平方项仍保留。",
        plot: {
          kind: "bars",
          items: [
            ["＋ ＋", 1.05],
            ["− ＋", 0.65],
            ["＋ −", -0.55],
            ["− −", -0.95],
          ],
        },
      },
      {
        calc: String.raw`$\mathbb E[\varepsilon_i^2]=0.1^2=0.01$，$\mathbb E[\varepsilon_1\varepsilon_2]$ $=\tfrac{0.01-0.01-0.01+0.01}{4}=0$。`,
        why: "四种符号组合等可能，非对角项正负相抵，对角项每次都是 0.01。",
        plot: {
          kind: "matrix",
          cells: [
            [0.01, 0],
            [0, 0.01],
          ],
          mark: [0, 3],
          label: "噪声二阶矩",
        },
      },
      {
        calc: String.raw`$\mathbb E[\Delta q]=\tfrac12(2+8)\times0.01$ $=0.01+0.04=0.05$。`,
        why: "两个方向的噪声方差相同，第二个方向的曲率是四倍，对平均损失的贡献也是四倍。",
        plot: {
          kind: "bars",
          items: [
            ["方向 1", 0.01],
            ["方向 2", 0.04],
            ["合计", 0.05],
          ],
        },
      },
    ],
  },

  "联合正态时，为什么零相关能推出独立？": {
    given: String.raw`设 $X,Y$ 联合正态，均值为 0、标准差为 1，$\rho=0$。在 $(x,y)=(0,1)$ 处验算。`,
    steps: [
      {
        calc: String.raw`$u=0$，$v=1$，$u^2-2\rho uv+v^2=0-0+1=1$。`,
        why: String.raw`此处第一项也为零，但让交叉项在所有点都消失的条件是 $\rho=0$。`,
        plot: {
          kind: "bars",
          items: [
            ["u²", 0],
            ["−2ρuv", 0],
            ["v²", 1],
          ],
        },
      },
      {
        calc: String.raw`$f_X(0)f_Y(1)=\dfrac{1}{\sqrt{2\pi}}\dfrac{e^{-1/2}}{\sqrt{2\pi}}$ $=\dfrac{e^{-1/2}}{2\pi}\approx0.0965$。`,
        why: "前两个边缘密度相乘得到第三个值。相关系数为零时，联合正态密度在每一点都能这样分解。",
        plot: {
          kind: "bars",
          items: [
            ["X 的密度", 1 / Math.sqrt(2 * Math.PI), "0.3989"],
            ["Y 的密度", Math.exp(-0.5) / Math.sqrt(2 * Math.PI), "0.2420"],
            ["联合密度", Math.exp(-0.5) / (2 * Math.PI), "0.0965"],
          ],
        },
      },
    ],
  },

  "为什么协方差的绝对值达到上界时，两个中心化变量必定成比例？": {
    given: String.raw`令 $V$ 等概率取 $-1$ 或 $1$，取 $U=-2V$，两者均值都为零。`,
    steps: [
      {
        calc: String.raw`$a=2^2=4$，$b=(-2)\times1=-2$，$c=1^2=1$，所以 $\mathbb E[(U+tV)^2]=4-4t+t^2$。`,
        why: "两种情形下两个变量都异号，协方差为负，展开后的一次项系数是它的两倍。",
        plot: {
          kind: "bars",
          items: [
            ["U 的方差", 4],
            ["协方差", -2],
            ["V 的方差", 1],
          ],
        },
      },
      {
        calc: String.raw`$\Delta=(-4)^2-4\times1\times4=0$，$b^2=(-2)^2=4=ac$。`,
        why: "抛物线只在 2 处接触横轴，平方的期望在这个重根处降为零。",
        plot: {
          kind: "line",
          points: [
            [0, 4],
            [1, 1],
            [2, 0],
            [3, 1],
            [4, 4],
          ],
          mark: 2,
          ref: 0,
        },
      },
      {
        calc: String.raw`$t=-(-2)/1=2$，$2+2(-1)=0$，$-2+2(1)=0$。`,
        why: String.raw`每行代表一种取值，末列都为零，说明 $U=-2V$ 在两种情形下都成立。`,
        plot: {
          kind: "matrix",
          cells: [
            ["U", "V", "U + 2V"],
            [2, -1, 0],
            [-2, 1, 0],
          ],
          mark: [5, 8],
        },
      },
    ],
  },
};
