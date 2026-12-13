import { vary, type Traces } from "./schema";

export const sequences: Traces = {
  "批量翻倍时，梯度的均方误差上界为什么减半？": {
    given: String.raw`固定历史，真实梯度为 $2$。两个误差独立，各自等概率取 $\pm1$ 和 $\pm\sqrt3$。`,
    steps: [
      {
        calc: String.raw`若两项都取正号，$e_1=3-2=1$，$e_2=(2+\sqrt3)-2=\sqrt3$，所以 $S^2=1+3+2\sqrt3$。`,
        why: "从真实梯度量到两个样本梯度，这两段距离相加再平方，会多出一个交叉项。",
        plot: {
          kind: "axis",
          points: [
            [2, "真实 2"],
            [3, "样本 3"],
            [2 + Math.sqrt(3), "2+√3"],
          ],
        },
      },
      {
        calc: String.raw`两对乘积各自相消，$\sqrt3-\sqrt3=0$。故 $\mathbb E_k[e_1e_2]=\frac{0+0}{4}=0$。`,
        why: "四种符号组合等可能，同号时的正贡献和异号时的负贡献恰好抵消。",
        plot: {
          kind: "matrix",
          label: "误差乘积",
          cells: [
            ["√3", "−√3"],
            ["−√3", "√3"],
          ],
          mark: [0, 3],
        },
      },
      {
        calc: String.raw`$\mathbb E_k[(S/2)^2]=\frac{1+3}{4}=1$，上界为 $3/2=1.5$。`,
        why: "单项方差上界取 3，批量从 1 增到 2 后上界减半，实际误差还低于上界。",
        plot: {
          kind: "bars",
          items: [
            ["单样本上界", 3],
            ["两样本上界", 1.5],
            ["实际均方误差", 1],
          ],
        },
      },
    ],
  },
  "新噪声怎样进入下一步的均方误差？": {
    given: String.raw`取 $x_0=2$、$\mu=1$、$\gamma=1/2$，每步噪声独立等概率取 $\pm1$。`,
    steps: [
      {
        calc: String.raw`$r=1-1/2=1/2$，$x_1=1-\xi_0/2$。平方得到 $x_1^2=1-\xi_0+1/4$。`,
        why: "无噪声时第一步走到 1，新噪声把落点向左或向右推半格。",
        plot: {
          kind: "axis",
          points: [
            [0.5, "0.5"],
            [1, "无噪声 1"],
            [1.5, "1.5"],
          ],
        },
      },
      {
        calc: String.raw`$0.5-0.5=0$，$1.5-1.5=0$，所以 $\mathbb E[x_1\xi_1]=\frac{0+0}{4}=0$。`,
        why: "固定第一步的落点后，下一次噪声仍有正负两种可能，每行两个乘积相消。",
        plot: {
          kind: "matrix",
          label: "落点 × 新噪声",
          cells: [
            [0.5, -0.5],
            [1.5, -1.5],
          ],
          mark: [0, 1],
        },
      },
      {
        calc: String.raw`$s_1=4/4+1/4=1.25$，$s_2=1.25/4+1/4=0.5625$。`,
        why: "第二步的旧误差只剩四分之一，本轮噪声又添了 0.25。",
        plot: {
          kind: "split",
          items: [
            ["上步留下", 0.3125, "0.3125"],
            ["本轮新增", 0.25, "0.25"],
          ],
        },
      },
    ],
  },
  "为什么均值趋于零，均方误差却会留下来？": {
    given: String.raw`从 $x_0=2$ 出发，$\mu=\sigma^2=1$，$\gamma=1/2$，每步加入独立的零均值噪声。`,
    steps: [
      {
        calc: String.raw`$r=1/2$，初值项为 $4r^4=4/16$，两轮噪声贡献 $\frac14(1+r^2)=5/16$，合计 $s_2=9/16$。`,
        why: "第二步的均方误差里，初值贡献 4 份，两轮噪声合计贡献 5 份。",
        plot: {
          kind: "split",
          items: [
            ["初值", 4 / 16, "4/16"],
            ["旧噪声", 1 / 16, "1/16"],
            ["新噪声", 4 / 16, "4/16"],
          ],
        },
      },
      {
        calc: String.raw`只看累计噪声，$s_\infty=\frac{1/4}{1-1/4}=1/3$。`,
        why: "旧噪声不断衰减，新噪声不断补入，累计贡献从零向虚线靠近。",
        plot: {
          kind: "line",
          points: [
            [0, 0],
            [1, 1 / 4, "¼"],
            [2, 5 / 16, "5/16"],
            [3, 21 / 64, "21/64"],
            [4, 85 / 256, "≈0.332"],
          ],
          mark: 2,
          ref: 1 / 3,
        },
      },
      {
        calc: String.raw`$\mathbb E x_2=2(1/2)^2=1/2$，$s_2-1/3=\frac{4-1/3}{16}=\frac{11}{48}$。`,
        why: "均值每步减半，均方误差到虚线的距离每步缩到四分之一。",
        plot: {
          kind: "line",
          points: [
            [0, 4],
            [1, 1.25],
            [2, 0.5625, "9/16"],
            [3, 0.390625, "25/64"],
            [4, 0.34765625, "≈0.348"],
          ],
          mark: 2,
          ref: 1 / 3,
        },
      },
    ],
  },
  "Adam 为什么要分别修正两个矩？": {
    given: String.raw`两个矩从零开始，$g_1=2$，$\beta_1=0.9$，$\beta_2=0.999$。取 $\eta=0.1$、$\epsilon=0.01$。`,
    steps: [
      {
        calc: String.raw`$m_1=0.1\times2=0.2$，$v_1=0.001\times2^2=0.004$。`,
        why: "上行存梯度，下行存梯度平方，首步实际写入的比例分别只有 10% 和 0.1%。",
        plot: {
          kind: "matrix",
          label: "原值 × 权重 = 存入值",
          cells: [
            [2, 0.1, 0.2],
            [4, 0.001, 0.004],
          ],
          mark: [2, 5],
        },
      },
      {
        calc: String.raw`$\hat m_1=0.2/0.1=2$，$\hat v_1=0.004/0.001=4$。`,
        why: "分别除以各自的权重和，第二个结果恰是第一个结果的平方。",
        plot: {
          kind: "bars",
          items: [
            ["修正一阶矩", 2],
            ["修正二阶矩", 4],
          ],
        },
      },
      {
        calc: String.raw`分母为 $\sqrt4+0.01=2.01$，位移 $\Delta x=\frac{-0.1\times2}{2.01}\approx-0.0995$。`,
        why: "在这组参数下，直接用未修正的两个矩会走得更远，分子和分母的缩放没有抵消。",
        plot: {
          kind: "bars",
          items: [
            ["未修正", (-0.1 * 0.2) / (Math.sqrt(0.004) + 0.01), "−0.2731"],
            ["已修正", -0.2 / 2.01, "−0.0995"],
          ],
        },
      },
    ],
  },
  "RMSProp 给较早的梯度留了多少权重？": vary("旧梯度 g₁", [2, 4, 6], 4, (g) => {
    const first = g ** 2 / 2,
      carried = first / 2,
      next = carried + 2;
    return {
      given: String.raw`同一坐标上，$v_0=0$、$\beta=1/2$，先后观察到 $g_1=${g}$、$g_2=2$。`,
      steps: [
        {
          calc: String.raw`$v_1=${g}^2/2=${first}$，$v_2=${first}/2+2^2/2=${next}$。`,
          why: `第二轮把旧统计量减半到 ${carried}，再加上新梯度带来的 2。`,
          plot: {
            kind: "bars",
            items: [
              ["第一步", first],
              ["旧值衰减后", carried],
              ["第二步", next],
            ],
          },
        },
        {
          calc: String.raw`$v_2=\tfrac14\times${g ** 2}+\tfrac12\times4$，即 $${carried}+2=${next}$。`,
          why:
            g === 2
              ? "两次梯度相同，旧样本多衰减一次，贡献只有新样本的一半。"
              : g === 4
                ? "旧样本的权重只有新样本的一半，但梯度平方是新样本的四倍，最终贡献占三分之二。"
                : "旧样本的权重仍只有一半，但梯度平方已是新样本的九倍，贡献升至总量的 9/11。",
          plot: {
            kind: "split",
            items: [
              ["旧样本", carried],
              ["新样本", 2],
            ],
          },
        },
      ],
    };
  }),
  "因果掩码怎样改变一行注意力？": {
    given: String.raw`三个词各有一维查询、键和值，观察第 2 个词，取 $q_2=1$。`,
    steps: [
      {
        calc: String.raw`取 $K^\top=(0,\ln2,\ln3)$、$V^\top=(3,6,12)$。因 $d_k=1$，$q_2K^\top/\sqrt{1}=K^\top$。`,
        why: "每列对应一个词，上行的键决定匹配分数，下行的值留到最后加权。",
        plot: {
          kind: "matrix",
          label: "上行键，下行值",
          cells: [
            [0, "ln 2", "ln 3"],
            [3, 6, 12],
          ],
          mark: [1, 4],
        },
      },
      {
        calc: String.raw`第二行加掩码后为 $(0,\ln2,-\infty)$，取指数得 $(1,2,0)$。`,
        why: "第三个词的原分数最高，但它在查询位置之后，取指数时贡献变成零。",
        plot: {
          kind: "matrix",
          label: "原分数、掩码后、指数",
          cells: [
            [0, "ln 2", "ln 3"],
            [0, "ln 2", "−∞"],
            [1, 2, 0],
          ],
          mark: [2, 5, 8],
        },
      },
      {
        calc: String.raw`分子为 $3+2\times6+0=15$，分母为 $1+2+0=3$，所以 $o_2=15/3=5$。`,
        why: "三个词对输出分别贡献 1、4 和 0，第三个词的值再大也不会改变结果。",
        plot: {
          kind: "bars",
          items: [
            ["词 1", 1],
            ["词 2", 4],
            ["词 3", 0],
          ],
        },
      },
    ],
  },
  "多个头各算一份输出，怎样拼回模型宽度？": vary(
    "头 2 的首值",
    [0, 4, 8],
    4,
    (v) => {
      const x = v / 2;
      return {
        given: String.raw`输入 $X=I_4$，4 个词、2 个头，每头宽度 2。只改第二个头的值矩阵首行 $(${v},0)$，不加掩码。`,
        steps: [
          {
            calc: String.raw`两个头都做 $(4\times4)(4\times2)$ 的值投影。第一个词得到 $v_1^{(1)}=(2,0)$ 和 $v_1^{(2)}=(${v},0)$。`,
            why: "每行对应一个词，左两列属于第一个头，右两列属于第二个头，只有标记的分量随输入变化。",
            plot: {
              kind: "matrix",
              label: "两个头的值矩阵",
              cells: [
                [2, 0, v, 0],
                [0, 2, 0, 2],
                [2, 2, 0, 2],
                [0, 0, 0, 2],
              ],
              mark: [2],
            },
          },
          {
            calc: String.raw`看第一个词。头 1 的缩放分数全为 0，输出 $(4,4)/4=(1,1)$。头 2 的缩放分数为 $(\ln3,0,0,0)$，输出 $(${3 * v},6)/6=(${x},1)$。`,
            why: "第一个头均分权重。第二个头给首词一半权重，首值每加 4，第二支箭头就向右多伸 2。",
            plot: {
              kind: "vectors",
              arrows: [
                [1, 1, "头 1"],
                [x, 1, "头 2"],
              ],
            },
          },
          {
            calc: String.raw`取 $W_O=I_4$，两个头的输出沿列拼接，首行得到 $(1,1,${x},1)$。`,
            why: "右边两格来自第二个头，改变首值只影响第三格，拼接后的宽度始终为 4。",
            plot: {
              kind: "matrix",
              label: "拼接后的第 1 行",
              cells: [[1, 1, x, 1]],
              mark: [2, 3],
            },
          },
        ],
      };
    },
  ),
  "每层参数量里的十二倍从哪里来？": vary("隐藏宽度 h", [4, 8, 16], 8, (h) => {
    const head = h / 2,
      proj = h * h,
      attn = 4 * proj,
      wide = 4 * h;
    const up = h * wide,
      ffn = 2 * up,
      layer = attn + ffn,
      body = 2 * layer,
      vocab = 10 * h;
    return {
      given: String.raw`隐藏宽度 $h=${h}$，2 个头、2 层，词表大小 10。前馈层中间宽度 $4h=${wide}$，只数权重矩阵。`,
      steps: [
        {
          calc: String.raw`每头宽 $${h}/2=${head}$，查询权重共 $2\times${h}\times${head}=${proj}$ 个。四种投影合计 $4\times${proj}=${attn}$ 个。`,
          why: `查询、键、值各用两份 ${h}×${head} 的权重，输出投影用一份 ${h}×${h}，四块大小相同。`,
          plot: {
            kind: "split",
            items: [
              ["查询", proj],
              ["键", proj],
              ["值", proj],
              ["输出", proj],
            ],
          },
        },
        {
          calc: String.raw`前馈层有 $2\times${h}\times${wide}=${ffn}$ 个权重。单层共 $${attn}+${ffn}=${layer}$ 个，恰好是 $12\times${h}^2$。`,
          why: `升维、降维和注意力各有 ${attn} 个权重，隐藏宽度翻倍，三块的参数量都变为四倍。`,
          plot: {
            kind: "split",
            items: [
              ["注意力", attn],
              ["升维", up],
              ["降维", up],
            ],
          },
        },
        {
          calc: String.raw`主体共 $2\times${layer}=${body}$ 个。词表每份 $10\times${h}=${vocab}$ 个，共享得 $${body + vocab}$，分开得 $${body + 2 * vocab}$。`,
          why: `独立输出头多用 ${vocab} 个参数，这部分只随隐藏宽度线性增长。`,
          plot: {
            kind: "bars",
            items: [
              ["两层主体", body],
              ["共享词表", body + vocab],
              ["独立输出头", body + 2 * vocab],
            ],
          },
        },
      ],
    };
  }),
  "分块读入时，旧的加权和为什么也要缩放？": {
    given: String.raw`两块各有一个位置，按顺序读入的分数是 $0$ 和 $\ln 2$，对应的值是 3 和 6。`,
    steps: [
      {
        calc: String.raw`$m_1=0$，$\ell_1=e^{0-0}=1$，$z_1=1\times3=3$，所以 $o_1=3/1=3$。`,
        why: "第一块只有一个位置，分母就是它的指数权重，分子还要乘上位置的值。",
        plot: {
          kind: "flow",
          nodes: ["分数 0", "权重 1", "分子 3"],
          ops: ["取指数", "× 3"],
        },
      },
      {
        calc: String.raw`$m_2=\ln2$，旧权重乘 $e^{0-\ln2}=1/2$。于是 $3/1=(3/2)/(1/2)=3$。`,
        why: "从上行到下行，分子和分母都减半，最右侧的比值保持不变。",
        plot: {
          kind: "matrix",
          label: "分子、分母、比值",
          cells: [
            [3, 1, 3],
            [1.5, 0.5, 3],
          ],
          mark: [2, 5],
        },
      },
      {
        calc: String.raw`$\ell_2=0.5+1=1.5$，$z_2=1.5+6=7.5$，所以 $o_2=7.5/1.5=5$。`,
        why: "旧块和新块的最终权重之比为 1 比 2，输出 5 更靠近第二个值 6。",
        plot: {
          kind: "split",
          items: [
            ["旧块", 1 / 3, "⅓"],
            ["新块", 2 / 3, "⅔"],
          ],
        },
      },
    ],
  },
  "读到一个词后，交叉熵究竟检查哪个概率？": {
    given: String.raw`序列为 the、students、EOS。两步给真实后继词的概率依次为 $0.8$ 和 $0.5$。`,
    steps: [
      {
        calc: String.raw`3 个词元形成 $T=3-1=2$ 对输入与目标，第一步预测 students，第二步预测 EOS。`,
        why: "上行是输入，下行是标签，每列的目标都是输入后面的那个词元。",
        plot: {
          kind: "matrix",
          label: "第 1 步和第 2 步",
          cells: [
            ["the", "students"],
            ["students", "EOS"],
          ],
          mark: [2, 3],
        },
      },
      {
        calc: String.raw`$\ell_1=-\ln 0.8\approx0.223$，$\ell_2=-\ln 0.5\approx0.693$，平均损失约为 $0.458$。`,
        why: "第二步分给正确词元的概率更低，因此对总损失的贡献更大。",
        plot: {
          kind: "bars",
          items: [
            ["第 1 步", -Math.log(0.8), "0.223"],
            ["第 2 步", -Math.log(0.5), "0.693"],
          ],
        },
      },
      {
        calc: String.raw`两步目标分数均为 $1000$，其余两词第一步各低 $\ln8$，第二步各低 $\ln2$。减去最大值后，$\ell_1=\ln(1+2/8)$，$\ell_2=\ln(1+2/2)$。`,
        why: String.raw`把每行的目标词放在首格，首格除以行和仍得到 $0.8$ 和 $0.5$，无需计算 $e^{1000}$。`,
        plot: {
          kind: "matrix",
          label: "平移后取指数",
          cells: [
            [1, "⅛", "⅛"],
            [1, "½", "½"],
          ],
          mark: [0, 3],
        },
      },
    ],
  },
  "同一个词出现两次，嵌入向量的梯度怎么算？": {
    given: String.raw`两步都读入并预测词 1，嵌入、偏置和初态为零。$U=(1,-1)^\top$，$W_h=1/2$，$W_e=1$。`,
    steps: [
      {
        calc: String.raw`两步的概率减标签都得到 $(-1/2,1/2)^\top$。除以 2 得 $\delta^z_t=(-1/4,1/4)^\top$。`,
        why: "第一个词的预测概率比标签低 0.5，分摊到两步平均损失后，梯度为负四分之一。",
        plot: {
          kind: "bars",
          items: [
            ["词 1", -1 / 4, "−¼"],
            ["词 2", 1 / 4, "¼"],
          ],
        },
      },
      {
        calc: String.raw`两项分别是 $1\times(-1/4)$ 和 $(-1)\times1/4$，合计 $U^\top\delta^z_2=-1/2$，末步的后续贡献为 $0$。`,
        why: "先从末步开始，两条输出分支各传回负四分之一，此时没有更晚的状态传回梯度。",
        plot: {
          kind: "bars",
          items: [
            ["输出 1", -0.25, "−¼"],
            ["输出 2", -0.25, "−¼"],
            ["后续状态", 0],
            ["合计", -0.5, "−½"],
          ],
        },
      },
      {
        calc: String.raw`$1-h_t^2=1$，所以 $\delta^a_2=-1/2$，传回项为 $\frac12(-\frac12)=-\frac14$，因此 $\delta^a_1=-\frac12-\frac14=-\frac34$。`,
        why: "第二步传回的梯度先乘循环权重，再与第一步输出层传回的梯度相加。",
        plot: {
          kind: "flow",
          nodes: ["−½", "−¼", "−¾"],
          ops: ["× ½", "加 −½"],
        },
      },
      {
        calc: String.raw`两次贡献是 $1\times(-3/4)$ 和 $1\times(-1/2)$。相加得 $\nabla_{E_{:,1}}J=-5/4$，$\nabla_{E_{:,2}}J=0$。`,
        why: "两行分别是两个时刻的贡献，都落在第一列，第二列从未被读取。",
        plot: {
          kind: "matrix",
          label: "嵌入梯度按词分列",
          cells: [
            ["−¾", 0],
            ["−½", 0],
          ],
          mark: [0, 2],
        },
      },
    ],
  },
  "为什么隐藏状态不变，梯度却逐步缩小？": vary(
    "循环权重 w",
    [0.5, 1, 2],
    0.5,
    (w) => {
      const label = (k: number) =>
        w === 0.5 ? ["1", "½", "¼", "⅛"][k] : String(w ** k);
      const power = (k: number) => (w === 0.5 ? "1/" + 2 ** k : String(w ** k));
      return {
        given: String.raw`单个隐藏单元，零输入，$h_0=0$，循环权重 $w=${w}$，递推 $h_t=\tanh(wh_{t-1})$。`,
        steps: [
          {
            calc: String.raw`$h_1=\tanh(0)=0$，$J_1=(1-0^2)\times${w}=${power(1)}$。`,
            why: "隐藏状态始终为零，激活函数在这里的斜率为 1，单步导数恰好等于循环权重。",
            plot: {
              kind: "bars",
              max: 2,
              items: [
                ["状态值", 0],
                ["激活斜率", 1],
                ["单步导数", w, label(1)],
              ],
            },
          },
          {
            calc: String.raw`$\partial h_2/\partial h_0=J_2J_1$，代入得到 $${w}\times${w}=${power(2)}$。`,
            why: `从初态对自身的导数 1 开始，每次更新都把敏感度${w === 0.5 ? "减半" : w === 1 ? "保持在 1" : "翻倍"}。`,
            plot: {
              kind: "flow",
              nodes: [label(0), label(1), label(2)],
              ops: [`× ${label(1)}`, `× ${label(1)}`],
            },
          },
          {
            calc: String.raw`$h_3=0$，$\partial h_3/\partial h_0=${w}^3=${power(3)}$。`,
            why:
              w === 0.5
                ? "状态仍为零，第三步对初态的敏感度只剩八分之一。"
                : w === 1
                  ? "状态仍为零，但每步乘 1，敏感度保持不变。"
                  : "沿这条零轨迹，敏感度每步翻倍，三步后已是起点的八倍。",
            plot: {
              kind: "line",
              points: [
                [0, 1, label(0)],
                [1, w, label(1)],
                [2, w ** 2, label(2)],
                [3, w ** 3, label(3)],
              ],
              mark: 3,
              ref: 0,
            },
          },
        ],
      };
    },
  ),
};
