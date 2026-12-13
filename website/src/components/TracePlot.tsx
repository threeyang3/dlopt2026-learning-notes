import { Fragment } from "react";
import type { Diagram } from "../content/traces/schema";

type Plot<K extends Diagram["kind"]> = Extract<Diagram, { kind: K }>;
const accent = "var(--accent)",
  teal = "var(--teal)",
  axis = "var(--contour)";
const color = (i: number) =>
  [accent, teal, "var(--trace)", "var(--violet)", "var(--muted)"][i % 5];
const fmt = (v: number) => String(+v.toPrecision(5)).replace("-", "−");
const percent = (v: number) => 100 * v + "%";

function Bars({ items, min, max }: Plot<"bars">) {
  const values = items.map((a) => a[1]);
  const low = Math.min(0, min ?? 0, ...values),
    high = Math.max(0, max ?? 0, ...values);
  const width = high - low || 1;
  const zero = -low / width;
  return (
    <div className="trace-bars">
      {items.map(([label, value, display], i) => (
        <Fragment key={i}>
          <span>{label}</span>
          <div className="trace-track">
            <i
              style={{
                left: percent(zero + Math.min(value, 0) / width),
                width: percent(Math.abs(value) / width),
                background: color(i),
              }}
            />
            {low < 0 && <b style={{ left: percent(zero) }} />}
          </div>
          <strong>{display ?? fmt(value)}</strong>
        </Fragment>
      ))}
    </div>
  );
}

function Split({ items }: Plot<"split">) {
  const total = items.reduce((a, b) => a + b[1], 0);
  return (
    <div>
      <div className="trace-strip" aria-hidden="true">
        {items.map(([, value], i) => (
          <i
            key={i}
            style={{ width: percent(value / total), background: color(i) }}
          />
        ))}
      </div>
      <div className="trace-keys">
        {items.map(([name, value, label], i) => (
          <span key={i}>
            <i style={{ background: color(i) }} />
            {name} <b>{label ?? fmt(value)}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function Matrix({ cells, mark, label }: Plot<"matrix">) {
  return (
    <div className="trace-grid-outer">
      {label && <span>{label}</span>}
      <div
        className="trace-grid"
        style={{
          gridTemplateColumns: "repeat(" + cells[0].length + ", minmax(0,1fr))",
        }}
      >
        {cells.flat().map((value, i) =>
          mark?.includes(i) ? (
            <b key={i}>
              <span className="visually-hidden">标记项 </span>
              {value}
            </b>
          ) : (
            <span key={i}>{value}</span>
          ),
        )}
      </div>
    </div>
  );
}

function Flow({ nodes, ops }: Plot<"flow">) {
  return (
    <div className="trace-flow">
      {nodes.map((node, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <div className="trace-arrow">
              <span>{ops[i - 1]}</span>
              <svg width="100%" height="12" aria-hidden="true">
                <line
                  x1="0"
                  y1="6"
                  x2="100%"
                  y2="6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </div>
          )}
          <b>{node}</b>
        </Fragment>
      ))}
    </div>
  );
}

function Axis({ points, range }: Plot<"axis">) {
  const sorted = [...points].sort(([a], [b]) => a - b);
  const min = range?.[0] ?? sorted[0][0],
    span = (range?.[1] ?? sorted[sorted.length - 1][0]) - min;
  return (
    <svg
      viewBox="0 0 300 80"
      role="img"
      aria-label={sorted
        .map(([x, label]) => label + " (" + fmt(x) + ")")
        .join("，")}
    >
      <path
        d="M8 40H292l-5 -4m5 4l-5 4"
        fill="none"
        stroke={axis}
        strokeWidth="1.5"
      />
      {sorted.map(([x, label], i) => {
        const cx = span ? 42 + (216 * (x - min)) / span : 150,
          up = i % 2 === 0;
        return (
          <g key={i} fill={color(i)}>
            <path d={"M" + cx + " 40v" + (up ? -15 : 15)} stroke={color(i)} />
            <circle cx={cx} cy="40" r="4.5" />
            <text x={cx} y={up ? 17 : 73} textAnchor="middle">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
function Line({ points, mark, ref: level, range, quadratic }: Plot<"line">) {
  const ys = points.map((p) => p[1]);
  const min = range?.[0] ?? Math.min(...ys, level ?? Infinity),
    max = range?.[1] ?? Math.max(...ys, level ?? -Infinity);
  const left = points[0][0],
    right = points[points.length - 1][0];
  const X = (x: number) => 30 + (240 * (x - left)) / (right - left || 1);
  const Y = (y: number) =>
    max === min ? 56 : 89 - (62 * (y - min)) / (max - min);
  // For a quadratic, the start, midpoint and end determine the exact Bézier curve.
  const path = quadratic
    ? "M30 " +
      Y(ys[0]) +
      " Q150 " +
      (2 * Y(ys[1]) - (Y(ys[0]) + Y(ys[2])) / 2) +
      " 270 " +
      Y(ys[2])
    : "M" + points.map(([x, y]) => X(x) + "," + Y(y)).join(" L");
  return (
    <svg
      viewBox="0 0 300 119"
      role="img"
      aria-label={
        points
          .map(
            ([x, y, s], i) =>
              (i === mark ? "当前点 " : "") + fmt(x) + " 对应 " + (s ?? fmt(y)),
          )
          .join("，") + (level === undefined ? "" : "，参考线 " + fmt(level))
      }
    >
      <path d="M15 15V98H290" fill="none" stroke={axis} />
      {level !== undefined && (
        <line
          x1="15"
          x2="290"
          y1={Y(level)}
          y2={Y(level)}
          stroke="var(--trace)"
          strokeDasharray="4 3"
          strokeWidth="1.5"
        />
      )}
      <path fill="none" stroke={accent} strokeWidth="2.3" d={path} />
      {points.map(([x, y, label], i) => (
        <g key={i} textAnchor="middle" transform={"translate(" + X(x) + " 0)"}>
          <path d={"M0 98V" + Y(y)} stroke={axis} strokeDasharray="2 3" />
          {i === mark && <circle cy={Y(y)} r="9.5" fill={teal} opacity=".16" />}
          <circle
            cy={Y(y)}
            r={i === mark ? 5 : 3.6}
            fill={i === mark ? teal : accent}
          />
          <text y="115" fill="var(--muted)">
            {fmt(x)}
          </text>
          <text
            y={Y(y) - 11}
            fontWeight="600"
            fill={i === mark ? teal : accent}
          >
            {label ?? fmt(y)}
          </text>
        </g>
      ))}
    </svg>
  );
}
function Vectors({ arrows }: Plot<"vectors">) {
  const xs = arrows.map((a) => a[0]),
    ys = arrows.map((a) => a[1]);
  const xMin = Math.min(0, ...xs),
    xMax = Math.max(0, ...xs),
    yMin = Math.min(0, ...ys),
    yMax = Math.max(0, ...ys);
  // One pixel scale on both axes so angles and lengths stay meaningful.
  const scale = Math.min(120 / (xMax - xMin || 1), 94 / (yMax - yMin || 1));
  const x0 = 76 - ((xMax + xMin) * scale) / 2,
    y0 = 60 + ((yMax + yMin) * scale) / 2;
  return (
    <div className="trace-vectors">
      <svg viewBox="0 0 152 120" aria-hidden="true">
        <path
          d={"M3 " + y0 + "H149 M" + x0 + " 4V116"}
          stroke={axis}
          fill="none"
        />
        {arrows.map(([x, y], i) => {
          const d = Math.hypot(x, y) * scale,
            tip = Math.min(7, d * 0.4);
          return (
            <g
              key={i}
              fill={color(i)}
              transform={
                "translate(" +
                x0 +
                " " +
                y0 +
                ") rotate(" +
                (-Math.atan2(y, x) * 180) / Math.PI +
                ")"
              }
            >
              <line
                x1="0"
                x2={d - tip / 2}
                y1="0"
                y2="0"
                stroke={color(i)}
                strokeWidth="2.6"
              />
              {d > 0 ? (
                <path
                  d={
                    "M" +
                    d +
                    " 0l" +
                    -tip +
                    " " +
                    tip / 1.6 +
                    "v" +
                    -tip * 1.25 +
                    "Z"
                  }
                />
              ) : (
                <circle r="5" />
              )}
            </g>
          );
        })}
        <circle cx={x0} cy={y0} r="2.5" fill="var(--ink)" />
      </svg>
      <div className="trace-keys">
        {arrows.map(([x, y, label], i) => (
          <span key={i}>
            <i style={{ background: color(i) }} />
            {label}{" "}
            <b>
              ({fmt(x)}, {fmt(y)})
            </b>
          </span>
        ))}
      </div>
    </div>
  );
}

// The height scale is fixed across step sizes. Doubling the step quadruples the area.
function Integral({ height }: Plot<"integral">) {
  const top = 116 - 23 * height;
  return (
    <svg
      viewBox="0 0 300 144"
      role="img"
      aria-label={
        "线性上界的三角形，底为 1，高为 " + height + "，面积为 " + height / 2
      }
    >
      <path d="M28 10V116H284" stroke={axis} fill="none" strokeWidth={1.5} />
      <path
        d={"M28 116L223 " + top + "V116Z"}
        fill={accent}
        fillOpacity=".2"
        stroke={accent}
        strokeWidth="2"
      />
      <path
        d={"M28 116V" + top + "H223"}
        fill="none"
        stroke={teal}
        strokeDasharray="4 4"
      />
      <text x="28" y="136" textAnchor="middle">
        0
      </text>
      <text x="223" y="136" textAnchor="middle">
        1
      </text>
      <text x="279" y="136">
        t
      </text>
      <text x="232" y={Math.min(109, top + 12)} fill={accent}>
        高 {height}
      </text>
      <text x="38" y="19" fill={teal}>
        面积 ½ L‖d‖² = {height / 2}
      </text>
    </svg>
  );
}

export function TracePlot({ plot }: { plot: Diagram }) {
  switch (plot.kind) {
    case "bars":
      return <Bars {...plot} />;
    case "split":
      return <Split {...plot} />;
    case "flow":
      return <Flow {...plot} />;
    case "matrix":
      return <Matrix {...plot} />;
    case "line":
      return <Line {...plot} />;
    case "vectors":
      return <Vectors {...plot} />;
    case "integral":
      return <Integral {...plot} />;
    case "axis":
      return <Axis {...plot} />;
  }
}
