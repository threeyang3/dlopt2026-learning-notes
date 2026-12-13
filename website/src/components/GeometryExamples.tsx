export const geometryCases: Record<
  number,
  { options: [string, string]; captions: [string, string] }
> = {
  2: {
    options: ["单位圆", "横向拉伸"],
    captions: [
      "恒等变换保留两个方向的单位长度。",
      "横向放大 3 倍，纵向半径仍为 1。",
    ],
  },
  3: {
    options: ["保留秩 1", "保留秩 2"],
    captions: [
      "舍去奇异值 2，残差各元素的平方和为 4。",
      "保留奇异值 4 和 2，恰好还原原矩阵。",
    ],
  },
  4: {
    options: ["取 1 次", "取 4 次平均"],
    captions: [
      "等概率取 ±1，均值为 0，方差为 1。",
      "独立取 4 次，平均值的方差降到 ¼。",
    ],
  },
  5: {
    options: ["步长 0.5", "步长 1.5"],
    captions: [
      "每步到最低点的水平距离减半。",
      "每步越过最低点，水平距离仍然减半。",
    ],
  },
  6: {
    options: ["批量 1", "批量 4"],
    captions: [
      "每步取一组 ±1 噪声中的首个，轨迹起伏较大。",
      "每步将同组 4 个噪声平均，这条轨迹更平稳。",
    ],
  },
  11: {
    options: ["τ = 1", "τ = ½"],
    captions: [
      "在 x = 1 处，割线斜率为 4，导数为 3。",
      "扰动减半，割线斜率为 3.25，误差仅余 ¼。",
    ],
  },
};

const accent = "var(--accent)";
const trace = "var(--trace)";
const muted = "var(--muted)";
const line = "var(--line)";

function Stretch({ scale }: { scale: number }) {
  const right = 138 + 34 * scale;
  return (
    <>
      <path d="M12 60H264 M138 6V112" stroke={line} />
      {scale !== 1 && (
        <circle
          cx="138"
          cy="60"
          r="34"
          fill="none"
          stroke={muted}
          strokeDasharray="4 4"
        />
      )}
      <ellipse
        cx="138"
        cy="60"
        rx={34 * scale}
        ry="34"
        fill={accent}
        fillOpacity=".08"
        stroke={accent}
        strokeWidth="2"
      />
      <path
        d={`M${right} 60H138V26`}
        fill="none"
        stroke={trace}
        strokeWidth="2"
      />
      <circle cx={right} cy="60" r="3.5" fill={trace} />
      <circle cx="138" cy="26" r="3.5" fill={trace} />
      <circle cx="138" cy="60" r="2.5" fill={muted} />
      <text x="149" y="19">
        (0, 1)
      </text>
      <text x={right + 3} y="53">
        ({scale}, 0)
      </text>
      <text x="12" y="16">
        diag({scale}, 1)
      </text>
    </>
  );
}

function Truncation({ rank }: { rank: number }) {
  // Two orthogonal 2×2 constant blocks have singular values 4 and 2.
  const singularValues = [4, 2];
  const reconstruct = (r: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const rowBlock = Math.floor(i / 8);
      const colBlock = Math.floor((i % 4) / 2);
      return rowBlock === colBlock && rowBlock < r
        ? singularValues[rowBlock] / 2
        : 0;
    });
  const original = reconstruct(2);
  const approximation = reconstruct(rank);
  const residual = original.map((v, i) => v - approximation[i]);
  return (
    <>
      {[original, approximation, residual].map((matrix, j) => (
        <g
          key={j}
          transform={`translate(${6 + j * 96}, 0)`}
          textAnchor="middle"
        >
          <text x="36" y="18">
            {["原矩阵", "截断近似", "残差"][j]}
          </text>
          {matrix.map((value, i) => (
            <g
              key={i}
              transform={`translate(${(i % 4) * 18}, ${30 + Math.floor(i / 4) * 18})`}
            >
              <rect
                width="17"
                height="17"
                fill={value ? (j === 2 ? trace : accent) : line}
                fillOpacity={value ? value * 0.18 : 0.5}
              />
              <text x="8.5" y="13" fill={value ? "var(--ink)" : muted}>
                {value}
              </text>
            </g>
          ))}
        </g>
      ))}
      <path
        d="M84 66H95 M180 63H191 M180 69H191"
        stroke={muted}
        strokeWidth="1.5"
      />
    </>
  );
}

function SampleMean({ count }: { count: number }) {
  // Each equally likely sign splits every existing outcome in two.
  let ways = [1];
  for (let n = 0; n < count; n++) {
    ways = Array.from(
      { length: ways.length + 1 },
      (_, i) => (ways[i - 1] ?? 0) + (ways[i] ?? 0),
    );
  }
  return (
    <>
      <path d="M14 90H262 M138 10V90" stroke={line} />
      {ways.map((n, i) => {
        const mean = (2 * i) / count - 1;
        const height = (132 * n) / 2 ** count;
        return (
          <g
            key={i}
            transform={`translate(${138 + 100 * mean}, 90)`}
            textAnchor="middle"
          >
            <rect
              x="-14"
              y={-height}
              width="28"
              height={height}
              rx="2"
              fill={mean === 0 ? trace : accent}
            />
            <text y={-height - 7}>
              {n}/{2 ** count}
            </text>
          </g>
        );
      })}
      {["−1", "−½", "0", "½", "1"].map((v, i) => (
        <text key={v} x={38 + i * 50} y="109" textAnchor="middle">
          {v}
        </text>
      ))}
    </>
  );
}

function Descent({ rate }: { rate: number }) {
  const steps = Array.from({ length: 4 }, (_, k) => {
    const x = -4 * (1 - rate) ** k;
    return [138 + 27 * x, 94 - (9 * x ** 2) / 2];
  });
  return (
    <>
      <path d="M12 94H264 M138 27V97" stroke={line} />
      <path
        d="M30 22Q138 166 246 22"
        fill="none"
        stroke={accent}
        strokeWidth="2"
      />
      <text x="138" y="16" textAnchor="middle">
        f(x) = x²/2
      </text>
      <polyline
        points={steps.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke={trace}
        strokeWidth="2"
      />
      {steps.map(([x, y], k) => (
        <g key={k}>
          <circle cx={x} cy={y} r="3.5" fill={trace} stroke="var(--surface)" />
          {k < 2 && (
            <text
              x={k === 1 && rate < 1 ? x + 10 : x}
              y={y - 8}
              textAnchor="middle"
            >
              {k ? "x₁" : "x₀"}
            </text>
          )}
        </g>
      ))}
      {[-4, -2, 0, 2, 4].map((x) => (
        <text key={x} x={138 + 27 * x} y="110" textAnchor="middle">
          {x}
        </text>
      ))}
    </>
  );
}

// Each step uses the same four noise draws for both batch sizes.
const samples = [
  "++-+",
  "+-+-",
  "---+",
  "-+-+",
  "++--",
  "-++-",
  "-+--",
  "+++-",
  "+--+",
  "+++-",
  "--++",
  "-+-+",
  "+-++",
  "-+-+",
  "+---",
  "+-+-",
];

function StochasticSteps({ batch }: { batch: number }) {
  const states = [2];
  for (const row of samples) {
    const total = [...row.slice(0, batch)].reduce(
      (s, sign) => s + (sign === "+" ? 1 : -1),
      0,
    );
    const x = states[states.length - 1];
    states.push(x - 0.5 * (x + total / batch));
  }
  const y = (x: number) => 68 - 26 * x;
  return (
    <>
      {[-1, 0, 1, 2].map((v) => (
        <g key={v}>
          <text x="19" y={y(v) + 4} textAnchor="end">
            {v}
          </text>
          <path
            d={`M26 ${y(v)}H256`}
            stroke={v ? line : muted}
            strokeDasharray={v ? undefined : "4 4"}
          />
        </g>
      ))}
      <text x="252" y="33" textAnchor="end">
        f(x) = x²/2　γ = ½
      </text>
      <polyline
        points={states.map((x, k) => `${28 + k * 14},${y(x)}`).join(" ")}
        fill="none"
        stroke={accent}
        strokeWidth="2"
      />
      {states.map((x, k) => (
        <g key={k}>
          <circle
            cx={28 + k * 14}
            cy={y(x)}
            r={k === samples.length ? 3.8 : 2.4}
            fill={k === samples.length ? trace : accent}
          />
          {k % 4 === 0 && (
            <text x={28 + k * 14} y="111" textAnchor="middle">
              {k}
              {k === samples.length && " 步"}
            </text>
          )}
        </g>
      ))}
    </>
  );
}

function Difference({ tau }: { tau: number }) {
  const x = (v: number) => 32 + 106 * v;
  const y = (v: number) => 94 - 10 * v;
  const lo = 1 - tau,
    hi = 1 + tau;
  return (
    <>
      <path d="M20 94H262 M32 11V100 M138 84V94" stroke={line} />
      <path d="M44 13H63" stroke={accent} strokeWidth="2" />
      <text x="69" y="17">
        f(x) = x³
      </text>
      <path
        d="M44 30H63"
        stroke={muted}
        strokeDasharray="4 3"
        strokeWidth="1.5"
      />
      <text x="69" y="34">
        切线斜率 3
      </text>
      <path d="M44 47H63" stroke={trace} strokeWidth="2" />
      <text x="69" y="51">
        割线斜率 {(hi ** 3 - lo ** 3) / (2 * tau)}
      </text>
      <path
        d={`M${x(0)} ${y(0)}C${x(2 / 3)} ${y(0)} ${x(4 / 3)} ${y(0)} ${x(2)} ${y(8)}`}
        stroke={accent}
        fill="none"
        strokeWidth="2"
      />
      <line
        x1={x(2 / 3)}
        y1={y(0)}
        x2={x(2)}
        y2={y(4)}
        stroke={muted}
        strokeDasharray="4 3"
        strokeWidth="1.5"
      />
      <circle cx={x(1)} cy={y(1)} r="3" fill={accent} />
      <line
        x1={x(lo)}
        y1={y(lo ** 3)}
        x2={x(hi)}
        y2={y(hi ** 3)}
        stroke={trace}
        strokeWidth="2"
      />
      {[lo, hi].map((v) => (
        <g key={v}>
          <path
            d={`M${x(v)} ${y(v ** 3)}V94`}
            stroke={trace}
            strokeDasharray="3 3"
          />
          <circle cx={x(v)} cy={y(v ** 3)} r="3.5" fill={trace} />
          <text x={x(v)} y="110" textAnchor="middle">
            {v}
          </text>
        </g>
      ))}
      <text x={x(1)} y="110" textAnchor="middle">
        1
      </text>
    </>
  );
}

export function GeometryExample({
  lecture,
  variant,
}: {
  lecture: number;
  variant: number;
}) {
  return (
    <svg viewBox="0 0 276 118" aria-hidden="true" fontSize="12" fill={muted}>
      {lecture === 2 && <Stretch scale={variant ? 3 : 1} />}
      {lecture === 3 && <Truncation rank={variant ? 2 : 1} />}
      {lecture === 4 && <SampleMean count={variant ? 4 : 1} />}
      {lecture === 5 && <Descent rate={variant ? 1.5 : 0.5} />}
      {lecture === 6 && <StochasticSteps batch={variant ? 4 : 1} />}
      {lecture === 11 && <Difference tau={variant ? 0.5 : 1} />}
    </svg>
  );
}
