const blue = "var(--accent)";
const teal = "var(--teal)";
const orange = "var(--trace)";
const muted = "var(--muted)";
const line = "var(--line)";
const paper = "var(--surface)";

function CrossEntropy({ value = 3 }: { value?: number }) {
  const pA = value / (value + 1),
    pB = 1 / (value + 1);
  const x = (p: number) => 36 + 278 * p;
  const y = (loss: number) => 162 - 60 * loss;
  const curve = Array.from({ length: 91 }, (_, i) => {
    const p = (10 + i) / 100;
    return [x(p), y(-Math.log(p))].map((n) => n.toFixed(2)).join(",");
  });
  const average = -(Math.log(pA) + Math.log(pB)) / 2;
  return (
    <svg viewBox="0 0 340 208" aria-hidden="true">
      <text x="36" y="15" fontWeight="600">
        交叉熵
      </text>
      <text x="314" y="15" textAnchor="end" fill={blue}>
        −ln p
      </text>
      {[0, 0.5, 1, 1.5, 2].map((v) => (
        <g key={v}>
          <line x1="36" x2="314" y1={y(v)} y2={y(v)} stroke={line} />
          <text x="27" y={y(v) + 4} textAnchor="end" fill={muted}>
            {v}
          </text>
        </g>
      ))}
      <path d="M36 24V162H317" fill="none" stroke={muted} />
      <path
        d={`M36 ${y(average)}h278`}
        fill="none"
        stroke={teal}
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <text
        x="313"
        y={y(average) - 7}
        textAnchor="end"
        fill={teal}
        fontWeight="600"
      >
        平均损失 {average.toFixed(3)}
      </text>
      <polyline
        points={curve.join(" ")}
        stroke={blue}
        strokeWidth="2.5"
        fill="none"
      />
      {[pB, pA].map((p) => {
        const loss = -Math.log(p);
        return (
          <g key={p}>
            <line
              x1={x(p)}
              x2={x(p)}
              y1={y(loss)}
              y2="162"
              stroke={muted}
              strokeDasharray="3 3"
            />
            <circle
              cx={x(p)}
              cy={y(loss)}
              r="5"
              fill={orange}
              stroke={paper}
              strokeWidth="1.5"
            />
            <text
              x={x(p) + (p > 0.85 ? -10 : 10)}
              y={y(loss) - 5}
              textAnchor={p > 0.85 ? "end" : "start"}
              fontWeight="600"
            >
              {loss.toFixed(3)}
            </text>
            <text x={x(p)} y="180" textAnchor="middle">
              {p}
            </text>
          </g>
        );
      })}
      <text x="314" y="180" textAnchor="middle" fill={muted}>
        1
      </text>
      <text x="175" y="202" textAnchor="middle">
        真实类别的预测概率 p
      </text>
    </svg>
  );
}

function ResidualProjection() {
  // The attainable predictions lie on the line (x, 2x).
  // The origin is (24, 181), with 74 SVG units per coordinate.
  return (
    <svg viewBox="0 0 340 206" aria-hidden="true">
      <path d="M24 9V181H153" fill="none" stroke={muted} />
      <path
        d="M24 33H98M24 107H98V181"
        fill="none"
        stroke={line}
        strokeDasharray="4 3"
      />
      <g fill={muted} textAnchor="middle">
        <text x="12" y="185">
          0
        </text>
        <text x="12" y="111">
          1
        </text>
        <text x="12" y="37">
          2
        </text>
        <text x="98" y="199">
          1
        </text>
      </g>
      <path d="M24 181L109 11" stroke={blue} strokeWidth="2.5" />
      <path d="M98 107V33" stroke={orange} strokeWidth="2.5" />
      <path d="M93 46L98 35L103 46Z" fill={orange} />
      <path d="M98 107L68.4 92.2" stroke={teal} strokeWidth="2.5" />
      <path
        d="M72.4 84.2l8 4-4 8"
        fill="none"
        stroke={teal}
        strokeWidth="1.5"
      />
      <circle cx="98" cy="33" r="4.5" fill={blue} />
      <circle cx="68.4" cy="92.2" r="4.5" fill={teal} />
      <circle cx="98" cy="107" r="4.5" fill="currentColor" />
      <g fontWeight="600" fontSize="14">
        <text x="110" y="38" fill={blue}>
          Ax
        </text>
        <text x="110" y="75">
          r
        </text>
        <text x="110" y="112">
          b
        </text>
      </g>
      <g transform="translate(158 0)">
        <path d="M0 23v56" stroke={orange} strokeWidth="3" />
        <text x="12" y="33" fontWeight="600">
          x = 1
        </text>
        <text x="12" y="55">
          残差 (0, 1)ᵀ
        </text>
        <text x="12" y="77">
          梯度 1 × 0 + 2 × 1 = 2
        </text>
        <path d="M0 115v56" stroke={teal} strokeWidth="3" />
        <text x="12" y="125" fontWeight="600" fill={teal}>
          x = 0.6
        </text>
        <text x="12" y="147">
          残差 (−0.4, 0.2)ᵀ
        </text>
        <text x="12" y="169">
          梯度 −0.4 + 2 × 0.2 = 0
        </text>
      </g>
    </svg>
  );
}

function Backpropagation() {
  const forward = ["x", "h", "z", "o"];
  const x = (i: number) => 29 + 94 * i;
  return (
    <svg viewBox="0 0 340 206" aria-hidden="true">
      <g fontSize="14" fontWeight="600">
        <text x="6" y="15" fill={blue}>
          前向计算
        </text>
        <text x="334" y="15" textAnchor="end">
          目标 17，损失 0.5
        </text>
        <text x="6" y="101" fill={teal}>
          反向传递
        </text>
        <text x="334" y="101" textAnchor="end">
          输出梯度 18 − 17 = 1
        </text>
      </g>
      <g textAnchor="middle">
        {forward.map((name, i) => (
          <g key={name} transform={`translate(${x(i)} 0)`}>
            <rect
              x="-25"
              y="29"
              width="50"
              height="44"
              rx="7"
              fill={blue}
              fillOpacity=".1"
            />
            <text y="45" fill={blue}>
              {name}
            </text>
            <text y="64" fontWeight="600" fontSize="16">
              {[2, 6, 36, 18][i]}
            </text>
            <rect
              x="-25"
              y="115"
              width="50"
              height="44"
              rx="7"
              fill={teal}
              fillOpacity=".1"
            />
            <text y="131" fill={teal}>
              ∂L/∂{name}
            </text>
            <text y="150" fontWeight="600" fontSize="16">
              {[18, 6, 0.5, 1][i]}
            </text>
          </g>
        ))}
        {["×3", "平方", "×0.5"].map((op, i) => (
          <g key={op} transform={`translate(${x(i) + 47} 0)`}>
            <text y="45" fill={blue}>
              {op}
            </text>
            <path
              d="M-16 56H16m-6-5 6 5-6 5"
              fill="none"
              stroke={blue}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <text y="131" fill={teal}>
              {["×3", "×12", "×0.5"][i]}
            </text>
            <path
              d="M16 142H-16m6-5-6 5 6 5"
              fill="none"
              stroke={teal}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
        ))}
        <path d="M6 173H334" stroke={line} />
        <text x="81" y="195" fontSize="14">
          ∂L/∂U = 6 × 2 = 12
        </text>
        <text x="258" y="195" fontSize="14">
          ∂L/∂V = 1 × 36 = 36
        </text>
      </g>
    </svg>
  );
}

function BayesUpdate() {
  const rows = [
    { label: "先验", values: [0.25, 0.75] },
    { label: "联合", values: [0.12, 0.18] },
    { label: "后验", values: [0.4, 0.6] },
  ].map(({ label, values }, i) => {
    const [a, b] = values;
    const left = 190 - 138 * (a + b);
    return {
      label,
      values,
      edges: [left, left + 276 * a, left + 276 * (a + b)],
      y: 25 + 72 * i,
    };
  });
  return (
    <svg viewBox="0 0 340 204" aria-hidden="true">
      {rows.map(({ label, values, edges, y }, i) => (
        <g key={label}>
          <text x="6" y={y + 19}>
            {label}
          </text>
          {[blue, teal].map((color, j) => {
            const a = edges[j],
              b = edges[j + 1],
              mid = (a + b) / 2;
            const next = rows[i + 1];
            return (
              <g key={color} textAnchor="middle">
                {i === 0 && (
                  <text x={mid} y="16" fill={color} fontWeight="600">
                    第 {1 - j} 类
                  </text>
                )}
                {next && (
                  <path
                    d={`M${a} ${y + 28}H${b}L${next.edges[j + 1]} ${next.y}H${next.edges[j]}Z`}
                    fill={color}
                    fillOpacity=".095"
                  />
                )}
                <rect
                  x={a}
                  y={y}
                  width={b - a}
                  height="28"
                  fill={color}
                  fillOpacity=".18"
                />
                <path d={`M${a} ${y}H${b}`} stroke={color} strokeWidth="2" />
                <text x={mid} y={y + 19} fontWeight="600">
                  {values[j].toFixed(2)}
                </text>
                {next && (
                  <text
                    x={j ? 265 : 110}
                    y={y + 55}
                    fontWeight="600"
                    fill={color}
                  >
                    {i === 0 ? (j ? "× 0.24" : "× 0.48") : "÷ 0.30"}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

export const foundationFigures = {
  "分类分数怎样变成两个样本的平均损失？": {
    Graphic: CrossEntropy,
    caption:
      "两个橙点各代表一个样本。沿曲线读出两个损失，虚线标出它们的平均值。试着增大 k，看看哪一个点移动得更快。",
    step: 4,
  },
  "最小二乘梯度里为什么有转置？": {
    Graphic: ResidualProjection,
    caption:
      "取 A = (1, 2)ᵀ，b = (1, 1)ᵀ。预测 Ax 沿蓝线移动，残差从 b 指向预测点。当 x 降到 0.6，残差与 A 垂直，内积 Aᵀr 为零。",
    step: 3,
  },
  "反传时，误差怎样穿过两层权重？": {
    Graphic: Backpropagation,
    caption:
      "上行从左向右算输出，下行从右向左传梯度。平方函数在 h = 6 处的导数为 12，把传回来的 0.5 变成 6。",
    step: 4,
  },
  "看到一次观测后，怎样更新两类的概率？": {
    Graphic: BayesUpdate,
    caption:
      "每段色带的宽度代表对应的概率。观测出现的总概率为 0.12 + 0.18 = 0.30。把这部分重新看作整体，第 1 类所占的比例就是 40%。",
    step: 2,
  },
};
