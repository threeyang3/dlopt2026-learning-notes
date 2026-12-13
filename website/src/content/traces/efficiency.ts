import { vary, type Traces } from "./schema";

export const efficiency: Traces = {
  // 第 9 讲
  "只存行均值和列均值，怎样还原一个二阶矩？": {
    given: String.raw`梯度矩阵的两行是 $(1,2,3)$ 和 $(4,5,6)$，试估左上角的平方值。`,
    steps: [
      {
        calc: String.raw`$r_1=(1+4+9)/3=14/3$，$c_1=(1+16)/2=8.5$。`,
        why: "沿第一行横着读三个平方，沿第一列竖着读两个平方，左上角同时参与两次平均。",
        plot: {
          kind: "matrix",
          cells: [
            [1, 4, 9],
            [16, 25, 36],
          ],
          mark: [0, 1, 2, 3],
          label: "逐项平方",
        },
      },
      {
        calc: String.raw`$\mu=(14/3+77/3)/2$ $=91/6$。`,
        why: "两行等长，全局均值恰在两个行均值的中点，行列乘积要除以这个数。",
        plot: {
          kind: "axis",
          points: [
            [14 / 3, "首行 14/3"],
            [91 / 6, "总均值 91/6"],
            [77 / 3, "次行 77/3"],
          ],
        },
      },
      {
        calc: String.raw`$\widehat V_{11}=(14/3)\times8.5$ $\div(91/6)=34/13$。`,
        why: "相同的行列均值也能对应不同的左上角，压缩后这一格高估了约 1.615。",
        plot: {
          kind: "bars",
          items: [
            ["左上原值", 1],
            ["左上估计", 34 / 13, "≈2.615"],
          ],
        },
      },
    ],
  },
  "曲率越大，牛顿法为什么走得越短？": vary(
    "第二轴曲率",
    [2, 4, 10],
    10,
    (h) => {
      const trial = -2 + h / 2;
      const dy = -2 / h;
      return {
        given: String.raw`取 $g=(2,2)^\top$，$H=\mathrm{diag}(1,${h})$，只改变第二轴的曲率。`,
        steps: [
          {
            calc: String.raw`分别试走 $-1$，第一轴变化 $-2+1/2=-1.5$，第二轴变化 $-2+${h}/2=${trial}$。`,
            why:
              trial > 0
                ? "第二轴的曲率代价超过了线性下降量，同样走一步反而上升。"
                : trial === 0
                  ? "第二轴的曲率代价正好抵消线性下降量，试走一步后模型值保持不变。"
                  : "两条轴都能下降，但第二轴的曲率更大，相同步幅下少降了 0.5。",
            plot: {
              kind: "bars",
              items: [
                ["第一轴", -1.5],
                ["第二轴", trial],
              ],
            },
          },
          {
            calc: String.raw`$d_1=-2/1=-2$，$d_2=-2/${h}=${dy}$。`,
            why: String.raw`两轴斜率相同，第二轴曲率是第一轴的 ${h} 倍，所以位移长度只有第一轴的 $1/${h}$。`,
            plot: {
              kind: "bars",
              items: [
                ["第一轴位移", -2],
                ["第二轴位移", dy],
              ],
            },
          },
          {
            calc: String.raw`$g^\top d=2(-2)+2(${dy})$ $=${-4 + 2 * dy}$。`,
            why: "第二轴曲率越大，位移越靠近负横轴，与梯度的夹角仍是钝角。",
            plot: {
              kind: "vectors",
              arrows: [
                [2, 2, "梯度"],
                [-2, dy, "位移"],
              ],
            },
          },
        ],
      };
    },
  ),
  "Shampoo 怎样从左右两侧调整矩阵梯度？": {
    given: String.raw`只看一个参数的第一次更新，取 $g=3$、$\epsilon=1$、$\eta=0.1$。`,
    steps: [
      {
        calc: String.raw`$L_1=R_1=1+3^2=10$。`,
        why: "单个参数只有一行一列，左右两份统计都由初值 1 和梯度平方 9 组成。",
        plot: {
          kind: "split",
          items: [
            ["初值", 1],
            ["梯度平方", 9],
          ],
        },
      },
      {
        calc: String.raw`单侧因子 $10^{-1/4}\approx0.5623$，左乘后 $3\times10^{-1/4}\approx1.687$。`,
        why: "右侧再乘同一个因子，缩放两次后梯度才降到 1 以下。",
        plot: {
          kind: "bars",
          items: [
            ["原梯度", 3],
            ["左乘后", 3 * 10 ** -0.25, "≈1.687"],
            ["再右乘", 3 / Math.sqrt(10), "≈0.949"],
          ],
        },
      },
      {
        calc: String.raw`$\Delta W=-0.1\times3/\sqrt{10}$ $\approx-0.0949$。`,
        why: "两个负四分之一次幂合成负二分之一次幂，最后乘负学习率才得到权重变化量。",
        plot: {
          kind: "flow",
          nodes: ["3", "≈0.949", "≈−0.0949"],
          ops: ["÷√10", "×(−0.1)"],
        },
      },
    ],
  },

  // 第 10 讲
  "随机投影无偏，为什么单次误差还会很大？": vary(
    "横向梯度",
    [1, 3, 6],
    3,
    (x) => {
      const norm2 = x * x + 16;
      return {
        given: String.raw`固定 $g=(${x},4)^\top$，等概率保留横轴或纵轴，$d=2$、$r=1$。`,
        steps: [
          {
            calc: String.raw`$a=1/2$，平均为 $\tfrac12(${x},0)+\tfrac12(0,4)$ $=(${x / 2},2)$。`,
            why: "每条轴都只有一半的机会被选中，平均投影落在原梯度的一半处。",
            plot: {
              kind: "vectors",
              arrows: [
                [x, 0, "选横轴"],
                [0, 4, "选纵轴"],
                [x / 2, 2, "平均"],
              ],
            },
          },
          {
            calc: String.raw`$d/r=2$，放大后 $\tfrac12(${2 * x},0)+\tfrac12(0,8)$ $=(${x},4)$。`,
            why: "改变横向梯度时，纵轴端点不动，两个端点的中点始终回到原梯度。",
            plot: {
              kind: "vectors",
              arrows: [
                [2 * x, 0, "选横轴"],
                [0, 8, "选纵轴"],
                [x, 4, "原梯度"],
              ],
            },
          },
          {
            calc: String.raw`$\mathbb E\Vert\widehat g\Vert^2=(${2 * x}^2+8^2)/2$ $=${2 * norm2}$。`,
            why: String.raw`估计向量的平方长度取平均后，恰好是原梯度平方长度 ${norm2} 的两倍。`,
            plot: {
              kind: "bars",
              items: [
                ["保留横轴", 4 * x * x],
                ["保留纵轴", 64],
                ["平均平方", 2 * norm2],
                ["原梯度平方", norm2],
              ],
            },
          },
          {
            calc: String.raw`均方误差为 $${2 * norm2}-(${x}^2+4^2)=${norm2}$。`,
            why: String.raw`两支误差向量相互抵消，各自的长度却都是 $${norm2 === 25 ? "5" : String.raw`\sqrt{${norm2}}`}$。`,
            plot: {
              kind: "vectors",
              arrows: [
                [x, -4, "选横轴"],
                [-x, 4, "选纵轴"],
              ],
            },
          },
        ],
      };
    },
  ),
  "每次只改一个块，怎样约束整个梯度的大小？": {
    given: String.raw`$f(x,y)=x^2+2y^2$，从 $(1,1)$ 出发，等概率选一轴，步长 $1/4$。`,
    steps: [
      {
        calc: String.raw`先看选中横轴时，$u=-2/4=-0.5$，$\Delta f=2u+u^2=-0.75$。`,
        why: "线性项预测下降 1，曲率修正加回 0.25，目标值从 3 降到 2.25。",
        plot: {
          kind: "bars",
          items: [
            ["线性项", -1],
            ["曲率项", 0.25],
            ["合计变化", -0.75],
          ],
        },
      },
      {
        calc: String.raw`$L_x=2$、$L_y=4$，$1-L_i\gamma/2$ 分别为 $0.75$ 和 $0.5$。`,
        why: "步长取最大曲率的倒数，两条轴都至少保留一半的预测下降量。",
        plot: {
          kind: "bars",
          max: 1,
          items: [
            ["横轴保留", 0.75, "75%"],
            ["纵轴保留", 0.5, "50%"],
          ],
        },
      },
      {
        calc: String.raw`首步平均下降至少为 $\tfrac18\times(2^2+4^2)/2=1.25$。`,
        why: "把两个坐标各自的下降保证等权平均，得到的是期望下界，单次可能只下降 0.75。",
        plot: {
          kind: "bars",
          items: [
            ["横轴下界", 0.5],
            ["纵轴下界", 2],
            ["平均下界", 1.25],
          ],
        },
      },
      {
        calc: String.raw`$\Delta_0=3-0=3$，前 $K$ 步的平均上界为 $2\times2\times3/(\tfrac14 K)$ $=48/K$。`,
        why: "看横轴上的步数，每翻一倍，这条平均值上界就减半。",
        plot: {
          kind: "line",
          points: [
            [20, 2.4],
            [40, 1.2],
            [60, 0.8],
            [80, 0.6],
            [100, 0.48],
          ],
          mark: 1,
        },
      },
      {
        calc: String.raw`$K=100$ 时，最小期望的上界为 $2\times2\times4\times3/100$ $=0.48$。`,
        why: "同走 100 步，步长减半后上界放宽到 0.96，只保证其中至少有一步达标。",
        plot: {
          kind: "bars",
          items: [
            ["步长 ¼", 0.48],
            ["步长 ⅛", 0.96],
          ],
        },
      },
    ],
  },

  // 第 11 讲
  "用两次查询估计一个偏导，误差从哪里来？": vary(
    "差分步长 τ",
    [0.1, 0.2, 0.4],
    0.2,
    (tau) => {
      const right = 1 + tau;
      const value = Number((3 * right ** 2).toFixed(2));
      const error = Number((3 * tau).toFixed(1));
      const estimate = 6 + error;
      const endSlope = 6 + 2 * error;
      return {
        given: String.raw`$f(x)=3x^2$，从 $x=1$ 向右走 $\tau=${tau}$，只查两个端点。`,
        steps: [
          {
            calc: String.raw`$f(${right})=${value}$，$\hat g=(${value}-3)/${tau}=${estimate}$。`,
            why: "左端点固定，右端点离它越远，这条割线的斜率越大。",
            plot: {
              kind: "line",
              points: [
                [1, 3],
                [right, value],
              ],
              mark: 1,
            },
          },
          {
            calc: String.raw`$f'(1+t)=6+6t$，平均斜率比起点斜率高 $${estimate}-6=${error}$。`,
            why: String.raw`横轴是已走距离，斜率从 6 匀速升到 ${endSlope}，虚线在两端的正中间。`,
            plot: {
              kind: "line",
              points: [
                [0, 6],
                [tau / 2, estimate],
                [tau, endSlope],
              ],
              mark: 1,
              ref: estimate,
            },
          },
          {
            calc: String.raw`$L=6$，误差上界为 $\frac{${tau}\times${2 * error}}{2\times${tau}}=${error}$。`,
            why: "这里实际误差恰好达到上界，步长减半，斜率误差也减半。",
            plot: {
              kind: "line",
              points: [
                [0, 0],
                [tau / 2, error],
                [tau, 2 * error],
              ],
              mark: 2,
              ref: error,
            },
          },
        ],
      };
    },
  ),
  "为什么在球面上采样，却得到球体平滑后的梯度？": {
    given: String.raw`一维函数 $f(x)=x^3$，中心 $x=1$，半径 $\tau=1$。`,
    steps: [
      {
        calc: String.raw`$1+[-1,1]=[0,2]$，区间平均 $f_1(1)=\tfrac12\int_0^2 t^3\,dt=2$。`,
        why: "从左端 0 到右端 2 的整段都参与平均，中心点本身的函数值只有 1。",
        plot: {
          kind: "axis",
          points: [
            [0, "左端 0"],
            [1, "中心 1"],
            [2, "右端 2"],
          ],
        },
      },
      {
        calc: String.raw`$\tau=1$，对中心或对 $v$ 求导都得 $3(1+v)^2$，在 $v=0$ 处为 $3$。`,
        why: "从左向右读球内坐标，导数从 0 升到 12，中心的斜率不能代表整个区间。",
        plot: {
          kind: "line",
          points: [
            [-1, 0, "0"],
            [-0.5, 0.75],
            [0, 3, "3"],
            [0.5, 6.75],
            [1, 12, "12"],
          ],
          mark: 2,
        },
      },
      {
        calc: String.raw`$f_1'(1)=\tfrac12\int_0^2 3t^2\,dt$ $=\frac{8-0}{2}=4$。`,
        why: "区间内导数的积分等于两端函数值之差，除以区间长度就得到端点连线的斜率。",
        plot: {
          kind: "line",
          points: [
            [0, 0],
            [2, 8],
          ],
          mark: 1,
        },
      },
      {
        calc: String.raw`向左 $(0-1)(-1)=1$，向右 $(8-1)\times1=7$，平均为 $4$。`,
        why: "两个方向的估计都离平均值 3 个单位，而平滑使平均斜率比原导数多了 1。",
        plot: {
          kind: "bars",
          items: [
            ["向左估计", 1],
            ["向右估计", 7],
            ["平滑导数", 4],
            ["原导数", 3],
          ],
        },
      },
    ],
  },

  // 第 12 讲
  "多个节点同时算梯度，平均后能消掉多少噪声？": {
    given: String.raw`两节点从同一点独立抽样，各以相同概率得到梯度 $1$ 或 $5$，真实梯度为 $3$。`,
    steps: [
      {
        calc: String.raw`$\bar g=(g_1+g_2)/2$，四种组合依次得到 $1,3,3,5$。`,
        why: "行和列分别代表两个节点的抽样结果，两节点取值不同时恰好得到真实梯度。",
        plot: {
          kind: "matrix",
          cells: [
            ["均值", 1, 5],
            [1, 1, 3],
            [5, 3, 5],
          ],
          mark: [5, 7],
          label: "平均梯度",
        },
      },
      {
        calc: String.raw`$1-3=-2$，$5-3=2$，平均梯度的误差依次为 $-2,0,0,2$。`,
        why: "两节点的误差符号相反时完全抵消，同号时平均后大小不变。",
        plot: {
          kind: "bars",
          items: [
            ["(1,1)", -2],
            ["(1,5)", 0],
            ["(5,1)", 0],
            ["(5,5)", 2],
          ],
        },
      },
      {
        calc: String.raw`单节点均方误差 $2^2=4$，双节点为 $(4+0+0+4)/4=2$。`,
        why: "独立抽样让均方误差减半，如果两节点始终抽到同一个结果，这个收益就消失了。",
        plot: {
          kind: "bars",
          items: [
            ["单节点", 4],
            ["独立抽样", 2],
            ["同一结果", 4],
          ],
        },
      },
    ],
  },
  "先更新再平均，和先平均再更新差在哪里？": {
    given: String.raw`甲乙从 $0$ 出发，梯度分别为 $1$ 和 $3$，步长为 $0.1$，两边等权。`,
    steps: [
      {
        calc: String.raw`$X=(0,0)$，$G=(1,3)$，每个节点的权重都是 $(1/2,1/2)^\top$。`,
        why: "读高亮的第一列，第一个节点收到自己和邻居各一半，第二列同理。",
        plot: {
          kind: "matrix",
          cells: [
            ["½", "½"],
            ["½", "½"],
          ],
          mark: [0, 2],
          label: "混合矩阵 W",
        },
      },
      {
        calc: String.raw`$XW-0.1G$ $=(0,0)-0.1(1,3)$ $=(-0.1,-0.3)$。`,
        why: "参数平均后仍为零，各自减掉本地梯度乘步长，两个节点立即分开。",
        plot: {
          kind: "axis",
          points: [
            [-0.3, "乙 −0.3"],
            [-0.1, "甲 −0.1"],
            [0, "起点 0"],
          ],
        },
      },
      {
        calc: String.raw`$(X-0.1G)W$ $=(-0.1,-0.3)W$ $=(-0.2,-0.2)$。`,
        why: "这次平均的是更新后的位置，所以两个节点都落在两点的正中间。",
        plot: {
          kind: "axis",
          points: [
            [-0.3, "−0.3"],
            [-0.2, "共同位置 −0.2"],
            [-0.1, "−0.1"],
          ],
        },
      },
      {
        calc: String.raw`同步更新 $0-0.1\times(1+3)/2$ $=-0.2$。`,
        why: "从相同位置起步，先更新再做全局平均才能让两个节点都复现同步更新的结果。",
        plot: {
          kind: "bars",
          items: [
            ["先平均·甲", -0.1],
            ["先平均·乙", -0.3],
            ["先更新·甲", -0.2],
            ["先更新·乙", -0.2],
            ["同步结果", -0.2],
          ],
        },
      },
    ],
  },
  "随机只发一部分坐标，接收方为什么要放大数值？": vary(
    "第一坐标原值",
    [2, 6, 10],
    6,
    (x) => {
      const scaled = x * 2;
      return {
        given: String.raw`从 $4$ 个坐标中等概率抽 $2$ 个发送，第一坐标的原值为 $${x}$。`,
        steps: [
          {
            calc: String.raw`六种组合中有三种会发送 $${x}$，选中概率为 $3/6=2/4=1/2$。`,
            why: "每格列出一对入选坐标，改变第一坐标的数值不会改变它被选中的概率。",
            plot: {
              kind: "matrix",
              cells: [
                ["1,2", "1,3", "1,4"],
                ["2,3", "2,4", "3,4"],
              ],
              mark: [0, 1, 2],
              label: `高亮组合会发送 ${x}`,
            },
          },
          {
            calc: String.raw`$\mathbb E[Y_1]=\tfrac12\times${x}+\tfrac12\times0$ $=${x / 2}$。`,
            why: String.raw`未选中时补零，两个等可能结果的中点比原值小 ${x / 2}。`,
            plot: {
              kind: "axis",
              points: [
                [0, "未发 0"],
                [x / 2, `平均 ${x / 2}`],
                [x, `选中 ${x}`],
              ],
            },
          },
          {
            calc: String.raw`$${x}\times(4/2)=${scaled}$，$\mathbb E[C(x)_1]=(${scaled}+0)/2$ $=${x}$。`,
            why: String.raw`选中时发 ${scaled} 才能让平均值回到 ${x}，单次接收值仍会在两个端点间跳动。`,
            plot: {
              kind: "axis",
              points: [
                [0, "未发 0"],
                [x, `平均 ${x}`],
                [scaled, `选中 ${scaled}`],
              ],
            },
          },
        ],
      };
    },
  ),

  // 第 13 讲
  "为什么要在反向前放大损失，在更新前再还原？": {
    given: String.raw`两微批各贡献 $2^{-27}$，用 FP16 反向，损失统一放大 $S=2^{13}$ 倍。`,
    steps: [
      {
        calc: String.raw`每份放大后 $2^{13}\times 2^{-27}=2^{-14}$。`,
        why: "数轴按以 2 为底的指数排列，放大后恰好到达 FP16 最小正正规数。",
        plot: {
          kind: "axis",
          points: [
            [-27, "原值 2⁻²⁷"],
            [-24, "最小正值 2⁻²⁴"],
            [-14, "放大 2⁻¹⁴"],
          ],
        },
      },
      {
        calc: String.raw`$2^{-14}+2^{-14}=2^{-13}$。`,
        why: "两段等长表示两个微批对总梯度贡献相同，一起累加后只需还原一次。",
        plot: {
          kind: "split",
          items: [
            ["微批一", 2 ** -14, "2⁻¹⁴"],
            ["微批二", 2 ** -14, "2⁻¹⁴"],
          ],
        },
      },
      {
        calc: String.raw`在 FP32 中还原 $2^{-13}/2^{13}=2^{-26}$。`,
        why: "先转到能保存小数值的精度再除回倍数，得到有限梯度后才可裁剪和更新。",
        plot: {
          kind: "flow",
          nodes: ["2⁻¹³", "2⁻¹³", "2⁻²⁶"],
          ops: ["转 FP32", "÷2¹³"],
        },
      },
    ],
  },
  "怎样选舍入概率，才能让平均结果回到原值？": vary(
    "距左端占比 (%)",
    [0, 25, 50, 75, 100],
    25,
    (percent) => {
      const up = percent / 100;
      const down = 1 - up;
      const delta = 0.125 * up;
      const x = 1 + delta;
      return {
        given: String.raw`E4M3 的相邻值是 $1$ 和 $1.125$，输入 $${x}$ 位于间距的 ${percent}% 处。`,
        steps: [
          {
            calc: String.raw`$b-a=1.125-1=0.125$，$x-a=${x}-1$ $=${delta}$。`,
            why: "上方标出两个端点，下方标出输入。输入离左端越远，所需的向上舍入概率越大。",
            plot: {
              kind: "axis",
              points: [
                [1, "1"],
                [x, String(x)],
                [1.125, "1.125"],
              ],
            },
          },
          {
            calc: String.raw`$1+0.125p=${x}$，所以 $0.125p=${delta}$。`,
            why: String.raw`一次向上舍入会增加整个间距，期望增量只需达到它的 ${percent}%。`,
            plot: {
              kind: "bars",
              items: [
                ["向上增量", 0.125, "0.125"],
                ["平均增量", delta, String(delta)],
              ],
            },
          },
          {
            calc: String.raw`$p=${delta}/0.125=${up}$，$${down}\times1+${up}\times1.125$ $=${x}$。`,
            why:
              up === 0 || up === 1
                ? "输入值正好是端点，无须舍入，结果总等于输入。"
                : up === 0.5
                  ? "输入恰好在中点，向上和向下的概率各占一半。"
                  : up > 0.5
                    ? "右端更近，向上取 1.125 的概率占四分之三。"
                    : "左端更近，向下取 1 的概率占四分之三。",
            plot: {
              kind: "split",
              items: [
                ["向下取 1", down, `${100 - percent}%`],
                ["向上取 1.125", up, `${percent}%`],
              ],
            },
          },
        ],
      };
    },
  ),

  // 第 14 讲
  "LoRA 为什么能用更少的参数改变整个矩阵？": vary(
    "秩 r",
    [4, 8, 32],
    8,
    (r) => {
      const trainable = 2 * r * 1024;
      const full = 1024 ** 2;
      return {
        given: String.raw`冻结 $1024\times1024$ 的权重，取 $\alpha=r=${r}$，保持缩放系数不变。`,
        steps: [
          {
            calc: String.raw`$A$ 为 $${r}\times1024$，$B$ 为 $1024\times${r}$。`,
            why: String.raw`中间只有 ${r} 个通道，输入和输出始终保持 1024 维。`,
            plot: {
              kind: "flow",
              nodes: ["1024 维", `${r} 维`, "1024 维"],
              ops: ["乘 A", "乘 B"],
            },
          },
          {
            calc: String.raw`$\alpha/r=${r}/${r}=1$，$W'=W_0+BA$，$\mathrm{rank}(BA)\le${r}$。`,
            why: String.raw`增量仍有 1024 行、1024 列，每一列都由 B 的 ${r} 列组合出来。`,
            plot: {
              kind: "flow",
              nodes: [`B 的 ${r} 列`, "BA", "W′"],
              ops: ["右乘 A", "加 W₀"],
            },
          },
          {
            calc: String.raw`$2\times${r}\times1024=${trainable}$，占 $1024^2$ 的 $1/${full / trainable}$。`,
            why: "秩翻倍时，两个因子的可训练参数也翻倍，原权重的存储量保持不变。",
            plot: {
              kind: "bars",
              items: [
                ["全量训练", full, "1 048 576"],
                ["LoRA", trainable, String(trainable)],
              ],
            },
          },
        ],
      };
    },
  ),
  "为什么减少键值头数就能缩小缓存？": {
    given: String.raw`两条序列各 $1024$ 个词元，$4$ 层、$8$ 个查询头，每头宽 $64$，每元素 $2$ 字节。`,
    steps: [
      {
        calc: String.raw`每层每词元先用 $8$ 个键值头，$2\times8\times64=1024$ 个元素。`,
        why: "每个头的键和值各占 64 个数，两个等长色块各有 512 个元素。",
        plot: {
          kind: "split",
          items: [
            ["键 K", 512],
            ["值 V", 512],
          ],
        },
      },
      {
        calc: String.raw`$1024\times4\times2=8192$ 字节，即每词元 8 KiB，共 $2048\times8$ KiB $=16$ MiB。`,
        why: "每层为两条序列保存 4 MiB，四层相加得到整批缓存。",
        plot: {
          kind: "split",
          items: [
            ["层一", 4, "4 MiB"],
            ["层二", 4, "4 MiB"],
            ["层三", 4, "4 MiB"],
            ["层四", 4, "4 MiB"],
          ],
        },
      },
      {
        calc: String.raw`每四个查询头共享一对键值，$8/4=2$ 个键值头只占 $16\times2/8=4$ MiB。`,
        why: "查询头仍有 8 个，决定缓存宽度的是实际保存的 2 个键值头。",
        plot: {
          kind: "bars",
          items: [
            ["8 个键值头", 16, "16 MiB"],
            ["2 个键值头", 4, "4 MiB"],
          ],
        },
      },
    ],
  },
  "拒绝候选词元后，怎样补回目标分布？": {
    given: String.raw`只考虑甲、乙两词，目标分布 $p=(0.4,0.6)$，提议分布 $q=(0.7,0.3)$。`,
    steps: [
      {
        calc: String.raw`直接抽到并接受甲的概率为 $0.7\times(0.4/0.7)$ $=0.4$，乙为 $0.3\times1=0.3$。`,
        why: "甲被提议得过多，多出的三成概率会被拒绝，乙只要被提出就会通过。",
        plot: {
          kind: "split",
          items: [
            ["接受甲", 0.4, "40%"],
            ["接受乙", 0.3, "30%"],
            ["拒绝甲", 0.3, "30%"],
          ],
        },
      },
      {
        calc: String.raw`甲还缺 $0.4-0.4=0$，乙还缺 $0.6-0.3=0.3$。`,
        why: "乙的直接接受概率只达到目标的一半，剩余缺口正好等于拒绝甲的概率。",
        plot: {
          kind: "bars",
          items: [
            ["甲目标", 0.4, "40%"],
            ["甲已接受", 0.4, "40%"],
            ["乙目标", 0.6, "60%"],
            ["乙已接受", 0.3, "30%"],
          ],
        },
      },
      {
        calc: String.raw`拒绝后取乙的条件概率 $0.3/0.3=1$，乙的最终概率为 $0.3+0.3=0.6$。`,
        why: "乙有直接通过和拒绝后补采两条路径，合起来正好占六成。",
        plot: {
          kind: "split",
          items: [
            ["直接甲", 0.4, "40%"],
            ["直接乙", 0.3, "30%"],
            ["补采乙", 0.3, "30%"],
          ],
        },
      },
    ],
  },
};
