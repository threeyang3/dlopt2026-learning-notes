import { useState } from "react";

const blue = "var(--accent)",
  green = "var(--teal)",
  muted = "var(--muted)";

function FactoredMoment() {
  const rows = [14 / 3, 77 / 3],
    cols = [8.5, 14.5, 22.5],
    mean = 91 / 6;
  const [approx, setApprox] = useState(false);
  return (
    <>
      <svg viewBox="0 0 340 145" aria-hidden="true" textAnchor="middle">
        <text x="109" y="15">
          {approx ? "行列均值还原的近似值" : "逐个梯度平方的原值"}
        </text>
        <text x="283" y="15" fill={green}>
          行均值
        </text>
        {rows.map((r, i) => (
          <g key={i} transform={"translate(0 " + (24 + i * 37) + ")"}>
            {cols.map((c, j) => {
              const value = approx ? (r * c) / mean : (3 * i + j + 1) ** 2;
              return (
                <g key={j} transform={"translate(" + (8 + j * 75) + " 0)"}>
                  <rect
                    width="69"
                    height="32"
                    rx="4"
                    fill={blue}
                    fillOpacity={0.045 + value / 125}
                    stroke={i === 0 && j === 0 ? blue : "none"}
                  />
                  <text x="34" y="21" fontWeight={i + j ? 500 : 700}>
                    {approx ? value.toFixed(3) : value}
                  </text>
                </g>
              );
            })}
            <text x="283" y="21" fill={green}>
              {i === 0 ? "14 / 3" : "77 / 3"}
            </text>
          </g>
        ))}
        <path d="M236 22V132M4 100H331" stroke={muted} strokeDasharray="4 4" />
        {cols.map((c, j) => (
          <text key={c} x={42 + 75 * j} y="122" fill={green}>
            {c}
          </text>
        ))}
        <text x="283" y="122" fill={green}>
          91 / 6
        </text>
        <text x="107" y="143" fill={muted}>
          列均值
        </text>
        <text x="283" y="143" fill={muted}>
          总均值
        </text>
      </svg>
      <button
        type="button"
        className="proof-mode"
        onClick={() => setApprox(!approx)}
      >
        {approx ? "对照原值" : "用均值还原"}
      </button>
      <div className="proof-readout" aria-live="polite">
        左上角 {approx ? "≈ 2.615" : "= 1"}，行均值和列均值不变
      </div>
    </>
  );
}

function CoordinateDrop({ value = 3 }: { value?: number }) {
  const scale = Math.min(17, 74 / value);
  const px = 44 + scale * value,
    py = 159 - 4 * scale;
  const distance = Math.hypot(value, 4);
  return (
    <svg viewBox="0 0 340 188" aria-hidden="true">
      <path d="M44 12V159H196" fill="none" stroke={muted} />
      <path
        d={"M44 " + (159 - 8 * scale) + "L" + (44 + 2 * value * scale) + " 159"}
        fill="none"
        stroke={green}
        strokeWidth="1.7"
        strokeDasharray="4 4"
      />
      <path
        d={"M44 159L" + px + " " + py}
        fill="none"
        stroke={blue}
        strokeWidth="2.5"
      />
      <circle cx={px} cy={py} r="5" fill={blue} />
      <circle cx="44" cy={159 - 8 * scale} r="4" fill={green} />
      <circle cx={44 + 2 * value * scale} cy="159" r="4" fill={green} />
      <text x="58" y={159 - 8 * scale} fill={green}>
        (0, 8)
      </text>
      <text x={44 + 2 * value * scale} y="179" textAnchor="middle" fill={green}>
        ({value * 2}, 0)
      </text>
      <text x="29" y="176">
        0
      </text>
      <text x={px + 14} y={py - 2} fill={blue}>
        ({value}, 4)
      </text>
      <g transform="translate(207 30)">
        <text y="0" fill={green}>
          两种估计
        </text>
        <text y="20">各有 ½ 的概率</text>
        <text y="58" fill={blue}>
          平均梯度
        </text>
        <text y="78">两点连线的中点</text>
        <text y="116">
          误差长度{" "}
          {Number.isInteger(distance) ? distance : "≈" + distance.toFixed(2)}
        </text>
      </g>
    </svg>
  );
}

function SmoothedSlope() {
  return (
    <svg viewBox="0 0 340 178" aria-hidden="true">
      <path d="M32 10V144H237" fill="none" stroke={muted} />
      <path d="M32 144H220" stroke={green} strokeWidth="5" opacity=".45" />
      <path
        d="M32 144C94.67 144 157.33 144 220 16"
        stroke={blue}
        strokeWidth="2.5"
        fill="none"
      />
      <path d="M32 144L220 16" stroke={green} strokeWidth="2" />
      <path
        d="M99 142L189 96"
        stroke="var(--trace)"
        strokeWidth="2"
        strokeDasharray="5 3"
      />
      <path d="M126 128V144M220 16V144" stroke={muted} strokeDasharray="3 4" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={32 + i * 94} cy={144 - i ** 3 * 16} fill={blue} r="4" />
          <text x={32 + i * 94} y="164" textAnchor="middle">
            {i}
          </text>
        </g>
      ))}
      <text x="233" y="21" fill={blue}>
        (2, 8)
      </text>
      <text x="118" y="113" textAnchor="end" fill={blue}>
        (1, 1)
      </text>
      <text x="39" y="27" fill={blue}>
        f(x) = x³
      </text>
      <text x="243" y="82" fill={green}>
        割线斜率 4
      </text>
      <text x="243" y="112">
        切线斜率 3
      </text>
    </svg>
  );
}

function Mixing() {
  return (
    <svg viewBox="0 0 340 154" textAnchor="middle" aria-hidden="true">
      {["先平均参数", "先更新参数"].map((label, i) => (
        <g key={label} transform={"translate(0 " + i * 79 + ")"}>
          <text x="63" y="13" fill={muted}>
            {label}
          </text>
          <text x="251" y="13" fill={muted}>
            {i ? "再取平均" : "再各自更新"}
          </text>
          {[0, 1].map((j) => (
            <g key={j}>
              <text x="62" y={39 + j * 26} fill={j ? green : blue}>
                {i ? (j ? "−0.3" : "−0.1") : "0"}
              </text>
              <path
                d={"M90 " + (34 + 26 * j) + "H208l-6 -4m6 4-6 4"}
                stroke={j ? green : blue}
                fill="none"
                strokeWidth="1.6"
              />
              <text x="252" y={39 + j * 26} fill={i ? blue : j ? green : blue}>
                {i ? "−0.2" : j ? "−0.3" : "−0.1"}
              </text>
            </g>
          ))}
          {i === 1 && (
            <path
              d="M90 34L208 60M90 60L208 34"
              stroke={muted}
              strokeDasharray="4 3"
            />
          )}
        </g>
      ))}
      <path d="M15 71H325" stroke="var(--line)" />
    </svg>
  );
}

function Rounding({
  value = 25,
  onChange,
}: {
  value?: number;
  onChange: (n: number) => void;
}) {
  const ratio = value / 100;
  const x = 38 + ratio * 264;
  return (
    <>
      <svg viewBox="0 0 340 122" aria-hidden="true">
        <text x={x} y="18" fill={blue} textAnchor="middle" fontWeight="600">
          {1 + ratio / 8}
        </text>
        <path d="M38 39H302" stroke={muted} strokeWidth="2" />
        <path d={"M" + x + " 23V52"} stroke={blue} strokeWidth="1.5" />
        <circle cx={x} cy="39" r="5" fill={blue} />
        {[38, 302].map((px, i) => (
          <g key={px}>
            <circle cx={px} cy="39" r="4" fill={muted} />
            <text x={px} y="63" textAnchor="middle">
              {i ? "1.125" : "1"}
            </text>
          </g>
        ))}
        <rect x="38" y="80" width="264" height="12" rx="3" fill={green} />
        <rect
          x="38"
          y="80"
          width={(1 - ratio) * 264}
          height="12"
          rx="3"
          fill={blue}
        />
        <text x="38" y="113" fill={blue}>
          向下 {(1 - ratio) * 100}%
        </text>
        <text x="302" y="113" textAnchor="end" fill={green}>
          向上 {ratio * 100}%
        </text>
      </svg>
      <label className="proof-slider">
        相对位置
        <input
          type="range"
          min="0"
          max="1"
          step=".25"
          value={ratio}
          onChange={(e) => onChange(e.currentTarget.valueAsNumber * 100)}
        />
        <output>{ratio * 100}%</output>
      </label>
    </>
  );
}

function HeadCount() {
  return (
    <svg viewBox="0 0 340 164" aria-hidden="true">
      {[8, 2].map((count, k) => (
        <g key={count} transform={"translate(0 " + k * 87 + ")"}>
          <text x="0" y="18">
            查询头
          </text>
          <text x="0" y="66">
            键值头
          </text>
          {Array.from({ length: 8 }, (_, i) => {
            const x = 72 + i * 25;
            const kv = k === 0 ? x : i < 4 ? 109.5 : 209.5;
            return (
              <g key={i}>
                <rect
                  x={x - 9}
                  y="2"
                  width="18"
                  height="18"
                  rx="4"
                  fill={blue}
                  opacity=".75"
                />
                <path d={"M" + x + " 21L" + kv + " 51"} stroke={muted} />
                {i % (8 / count) === 0 && (
                  <rect
                    x={kv - 9}
                    y="51"
                    width="18"
                    height="18"
                    rx="4"
                    fill={green}
                  />
                )}
              </g>
            );
          })}
          <text x="331" y="65" fill={green} textAnchor="end">
            {count * 2} MiB
          </text>
        </g>
      ))}
    </svg>
  );
}

export const efficiencyFigures = {
  "只存行均值和列均值，怎样还原一个二阶矩？": {
    Graphic: FactoredMoment,
    step: 2,
    caption: "对照原值和近似值。即使行列均值完全相同，单个位置仍可能相差很大。",
  },
  "随机投影无偏，为什么单次误差还会很大？": {
    Graphic: CoordinateDrop,
    step: 2,
    caption:
      "只保留一轴并乘 2。蓝点表示真实梯度，位于两个绿色端点的正中间。任一端点到蓝点的距离就是单次误差的长度。",
  },
  "为什么在球面上采样，却得到球体平滑后的梯度？": {
    Graphic: SmoothedSlope,
    caption:
      "在一维，球体是区间 [0, 2]，球面是两个端点。用端点算出的割线斜率，正好是区间内导数的平均值。",
  },
  "先更新再平均，和先平均再更新差在哪里？": {
    Graphic: Mixing,
    step: 3,
    caption:
      "两节点从 0 出发，梯度为 1 和 3，步长为 0.1。下图的交叉线表示每个节点都用到了两边的更新。",
  },
  "怎样选舍入概率，才能让平均结果回到原值？": {
    Graphic: Rounding,
    caption:
      "越靠近右端，向上舍入的概率越大。拖动位置，观察两种结果的概率怎样重新分配。",
  },
  "为什么减少键值头数就能缩小缓存？": {
    Graphic: HeadCount,
    caption:
      "上方每个查询头独享一对键和值。下方每四个查询头共享一对，缓存从 16 MiB 降到 4 MiB。",
  },
};
