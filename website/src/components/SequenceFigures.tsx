const blue = "var(--accent)";
const teal = "var(--teal)";
const orange = "var(--trace)";
const muted = "var(--muted)";
const rule = "var(--line)";
const paper = "var(--surface)";

function NoiseFloor() {
  const floor = 1 / 3;
  const x = (k: number) => 30 + 38 * k;
  const y = (value: number) => 188 - 37 * value;
  const samples = Array.from({ length: 7 }, (_, k) => ({
    k,
    mean: 2 * 0.5 ** k,
    mse: floor + (4 - floor) * 0.25 ** k,
  }));
  return (
    <svg viewBox="0 0 340 218" aria-hidden="true">
      <path d="M28 13H56" stroke={blue} strokeWidth="2" />
      <circle cx="42" cy="13" r="3.5" fill={blue} />
      <text x="63" y="18">
        均值 E[xₖ]
      </text>
      <path d="M163 13H191" stroke={teal} strokeWidth="2" />
      <rect x="173.5" y="9.5" width="7" height="7" fill={teal} />
      <text x="198" y="18">
        均方误差 E[xₖ²]
      </text>
      {[0, 1, 2, 3, 4].map((v) => (
        <g key={v}>
          <text x="17" y={y(v) + 4} textAnchor="end" fill={muted}>
            {v}
          </text>
          <path d={`M26 ${y(v)}H268`} stroke={rule} />
        </g>
      ))}
      <path
        d={`M26 ${y(floor)}H268`}
        stroke={orange}
        strokeWidth="1.6"
        strokeDasharray="5 4"
      />
      {(["mean", "mse"] as const).map((metric) => (
        <polyline
          key={metric}
          points={samples.map((p) => `${x(p.k)},${y(p[metric])}`).join(" ")}
          fill="none"
          stroke={metric === "mean" ? blue : teal}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      ))}
      {samples.map(({ k, mean, mse }) => (
        <g key={k}>
          {k !== 2 && (
            <>
              <rect
                x={x(k) - 3.5}
                y={y(mse) - 3.5}
                width="7"
                height="7"
                fill={teal}
              />
              <circle
                cx={x(k)}
                cy={y(mean)}
                r="3.5"
                fill={paper}
                stroke={blue}
                strokeWidth="2"
              />
            </>
          )}
          <text x={x(k)} y="209" textAnchor="middle" fill={muted}>
            {k}
          </text>
        </g>
      ))}
      <text x="274" y="172" fill={teal}>
        趋向 ⅓
      </text>
      <text x="274" y="191" fill={blue}>
        趋向 0
      </text>
      <text x="274" y="209" fill={muted}>
        步数 k
      </text>
    </svg>
  );
}

function CausalRow() {
  const scores = ["0", "ln 2", "ln 3"];
  const weights = [1, 2, 0];
  const sum = weights.reduce((a, b) => a + b);
  return (
    <svg viewBox="0 0 340 194" aria-hidden="true">
      {["缩放分数", "加掩码后", "取指数", "归一化"].map((label, i) => (
        <text key={label} x="7" y={52 + 38 * i} fill={muted}>
          {label}
        </text>
      ))}
      {weights.map((weight, j) => {
        const color = j === 2 ? muted : j === 1 ? blue : teal;
        return (
          <g
            key={j}
            transform={`translate(${117 + 87 * j}, 0)`}
            textAnchor="middle"
          >
            <text y="18" fill={color} fontWeight="600">
              {["第 1 个词", "第 2 个词", "第 3 个词"][j]}
            </text>
            <rect
              x="-38"
              y="29"
              width="76"
              height="160"
              rx="7"
              fill={color}
              fillOpacity=".075"
            />
            <text y="52">{scores[j]}</text>
            <path
              d="M-29 66H29"
              stroke={j === 2 ? orange : rule}
              strokeWidth={j === 2 ? 2 : 1}
            />
            <text y="90" fill={color} fontWeight="600">
              {j === 2 ? "−∞" : scores[j]}
            </text>
            <text y="128">{weight}</text>
            <text y="166" fill={color} fontWeight="600">
              {weight ? `${weight}/${sum}` : "0"}
            </text>
            <path d="M-30 178H30" stroke={rule} strokeWidth="5" />
            <rect
              x="-30"
              y="175.5"
              width={(60 * weight) / sum}
              height="5"
              fill={color}
            />
          </g>
        );
      })}
    </svg>
  );
}

function MergeBlocks() {
  // The numerator and denominator use the same row maximum.
  const rescale = Math.exp(-Math.log(2));
  const oldSum = 1 * rescale,
    oldValue = 3 * rescale;
  const sum = oldSum + 1,
    value = oldValue + 6;
  const rows = [
    { name: "分母 ℓ", values: [1, oldSum, sum], add: 1, color: blue },
    { name: "分子 z", values: [3, oldValue, value], add: 6, color: teal },
  ];
  return (
    <svg viewBox="0 0 340 200" aria-hidden="true">
      {["第一块", "换基准", "合并第二块"].map((title, i) => (
        <g
          key={title}
          transform={`translate(${78 + 110 * i}, 0)`}
          textAnchor="middle"
        >
          <text y="17" fontWeight="600">
            {title}
          </text>
          <text y="39" fill={muted}>
            {i === 0 ? "m = 0" : "m = ln 2"}
          </text>
          <text y="188" fontSize="16" fontWeight="600">
            {[3, oldValue / oldSum, value / sum][i]}
          </text>
        </g>
      ))}
      {rows.map(({ name, values, add, color }, i) => (
        <g key={name} transform={`translate(0, ${74 + i * 55})`}>
          <text x="3" y="5" fill={color}>
            {name}
          </text>
          {values.map((v, j) => (
            <g key={j} transform={`translate(${78 + 110 * j}, 0)`}>
              <rect
                x="-23"
                y="-16"
                width="46"
                height="32"
                rx="6"
                fill={color}
                fillOpacity=".1"
              />
              <text
                y="5"
                textAnchor="middle"
                fill={color}
                fontSize="15"
                fontWeight="600"
              >
                {v}
              </text>
            </g>
          ))}
          {["× ½", `+ ${add}`].map((operation, j) => (
            <g key={operation} transform={`translate(${133 + 110 * j}, 0)`}>
              <text y="-3" textAnchor="middle">
                {operation}
              </text>
              <path
                d="M-23 7H23M18 2L23 7L18 12"
                stroke={muted}
                strokeWidth="1.5"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
          ))}
        </g>
      ))}
      <path d="M3 160H334" stroke={rule} strokeWidth="1.5" />
      <text x="3" y="187">
        z / ℓ
      </text>
    </svg>
  );
}

function StateSensitivity({ value = 0.5 }: { value?: number }) {
  return (
    <svg viewBox="0 0 340 193" aria-hidden="true">
      <text x="4" y="17" fill={muted}>
        时刻
      </text>
      <text x="4" y="53" fill={teal}>
        状态
      </text>
      <text x="4" y="138" fill={blue}>
        对初态的
      </text>
      <text x="4" y="157" fill={blue}>
        敏感度
      </text>
      <path d="M68 179H333" stroke={rule} strokeWidth="1.5" />
      {[0, 1, 2, 3].map((t) => {
        const height = (84 * value ** t) / Math.max(1, value ** 3);
        return (
          <g
            key={t}
            transform={`translate(${88 + 74 * t}, 0)`}
            textAnchor="middle"
          >
            <text y="17" fill={muted}>
              t = {t}
            </text>
            <circle
              cy="48"
              r="15"
              fill={teal}
              fillOpacity=".08"
              stroke={teal}
              strokeWidth="1.5"
            />
            <text y="53" fill={teal} fontWeight="600">
              0
            </text>
            {t < 3 && (
              <path
                d="M20 48H54M49 43L54 48L49 53"
                stroke={muted}
                strokeWidth="1.5"
                fill="none"
              />
            )}
            <rect
              x="-17"
              y={179 - height}
              width="34"
              height={height}
              fill={blue}
              rx="2"
            />
            <text y={171 - height} fill={blue} fontWeight="600">
              {t && value < 1 ? "1/" + 2 ** t : String(value ** t)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const sequenceFigures = {
  "为什么均值趋于零，均方误差却会留下来？": {
    Graphic: NoiseFloor,
    caption:
      "从 2 出发，曲率和噪声方差都为 1，步长为 ½。均值每步减半，均方误差逐渐靠近橙色虚线。",
    step: 2,
  },
  "因果掩码怎样改变一行注意力？": {
    Graphic: CausalRow,
    caption:
      "第二个词发出查询。未来的第三个词得分最高，遮住后权重归零，前两个词按 1 比 2 分配权重。",
    step: 2,
  },
  "分块读入时，旧的加权和为什么也要缩放？": {
    Graphic: MergeBlocks,
    caption:
      "最大值升到 ln 2，旧分子和分母同时减半，比值仍为 3。加入新块的值 6 后，输出才变成 5。",
    step: 2,
  },
  "为什么隐藏状态不变，梯度却逐步缩小？": {
    Graphic: StateSensitivity,
    caption:
      "上排记录状态，下排记录对初态的敏感度。切换循环权重，上排始终是零，下排相邻两根柱子的高度比等于循环权重。",
    step: 3,
  },
};
