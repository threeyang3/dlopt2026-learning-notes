import { memo } from "react";

// A small non-convex loss landscape. Both the wireframe and the steps sample
// the same function, in an oblique projection onto the page.
function loss(x: number, y: number) {
  return (
    1.13 * Math.exp(-4.4 * (x + 0.62) ** 2 - 2.8 * (y + 0.32) ** 2) +
    0.84 * Math.exp(-5.4 * (x - 0.83) ** 2 - 3.2 * (y - 0.04) ** 2) -
    0.3 * Math.exp(-6 * (x - 0.16) ** 2 - 4 * (y - 0.05) ** 2) +
    0.16 * (y - 0.08) ** 2
  );
}

function project(x: number, y: number) {
  return [307 + x * 217 - y * 84, 206 + 22 * x + 60 * y - 128 * loss(x, y)]
    .map((v) => v.toFixed(2))
    .join(",");
}

function descend() {
  let x = -0.58,
    y = -0.21;
  const h = 0.0001;
  return Array.from({ length: 8 }, () => {
    const point = project(x, y);
    const dx = (loss(x + h, y) - loss(x - h, y)) / (2 * h);
    const dy = (loss(x, y + h) - loss(x, y - h)) / (2 * h);
    x -= 0.103 * dx;
    y -= 0.103 * dy;
    return point;
  });
}

const surface = () => {
  // Sample each mesh cell twice along x to smooth the profile at the peaks.
  const rows = 42,
    columns = 48;
  const scan = (row: number) =>
    Array.from({ length: 2 * columns + 1 }, (_, col) =>
      project(col / columns - 1, (2 * row) / rows - 1),
    );
  let far = scan(0);
  return Array.from({ length: rows }, (_, row) => {
    const near = scan(row + 1);
    const grid = far
      .map((pt, i) => (i % 2 ? "" : "M" + pt + "L" + near[i]))
      .join("");
    const strip = (
      <g key={row}>
        <path
          d={"M" + far.join("L") + "L" + [...near].reverse().join("L") + "Z"}
          fill="url(#surface-light)"
        />
        <path
          d={grid + "M" + near.join("L")}
          fill="none"
          stroke="url(#surface-ink)"
          strokeWidth="1.1"
          strokeLinejoin="round"
          opacity={0.6 + (0.4 * row) / rows}
        />
      </g>
    );
    far = near;
    return strip;
  });
};

export const LossSurface = memo(function LossSurface() {
  const steps = descend();
  return (
    <svg
      className="loss-surface"
      viewBox="0 0 614 320"
      role="img"
      aria-label="梯度下降示意图，橙色的迭代点从山坡逐步接近损失谷底"
    >
      <defs>
        <linearGradient
          id="surface-light"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="30"
          x2="0"
          y2="274"
        >
          <stop stopColor="var(--surface)" />
          <stop offset=".72" stopColor="var(--wire-light)" />
          <stop offset="1" stopColor="var(--surface)" />
        </linearGradient>
        <linearGradient
          id="surface-ink"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="30"
          x2="0"
          y2="284"
        >
          <stop stopColor="var(--wire)" />
          <stop offset=".74" stopColor="var(--wire)" />
          <stop offset="1" stopColor="var(--wire)" stopOpacity=".54" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="var(--wire)" strokeOpacity=".14" strokeWidth="1">
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            d={`M${174 + (434 * i) / 12} ${178 + (44 * i) / 12}l-168 120M${174 - (168 * i) / 12} ${178 + (120 * i) / 12}l434 44`}
            transform="translate(0 -34)"
          />
        ))}
      </g>
      {surface()}
      <polyline
        points={steps.join(" ")}
        stroke="var(--surface)"
        strokeWidth="6"
        fill="none"
      />
      <polyline
        points={steps.join(" ")}
        stroke="var(--trace)"
        strokeWidth="3.5"
        fill="none"
      />
      {steps.map((point, i) => (
        <circle
          key={i}
          transform={"translate(" + point + ")"}
          r={i === 0 ? 7.5 : i === steps.length - 1 ? 6 : 4.6}
          fill="var(--trace)"
          stroke="var(--surface)"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
});
