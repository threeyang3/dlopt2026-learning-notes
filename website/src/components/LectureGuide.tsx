import { useState } from "react";
import { course, labNames, lectureTitle } from "../content/course";
import { guides, practiceHref } from "../content/path";
import { headingSlug } from "../content/heading-slug";
import { followReadingLink } from "./HomeworkReadingReturn";
import { Icon } from "./Navigation";
import { GeometryExample, geometryCases } from "./GeometryExamples";

const blue = "var(--accent)",
  orange = "var(--trace)",
  teal = "var(--teal)",
  muted = "var(--muted)",
  line = "var(--line)";

const distributions = [
  [0.2, 0.65, 0.15],
  [0.8, 0.15, 0.05],
];
function lossCaption([p]: number[]) {
  return (
    "标签为猫，交叉熵 −ln(" + p + ") = " + (-Math.log(p)).toFixed(3) + "。"
  );
}

const examples: typeof geometryCases = {
  ...geometryCases,
  1: {
    options: ["调整前", "调整后"],
    captions: [lossCaption(distributions[0]), lossCaption(distributions[1])],
  },
  7: {
    options: ["第 1 个词", "第 3 个词"],
    captions: [
      "因果掩码下，第一个词只能读取自己。",
      "若可见分数相同，前三个词各占三分之一。",
    ],
  },
  8: {
    options: ["整行计算", "分两块算"],
    captions: [
      "四个分数相等，输出等于四个值的平均。",
      "两块分别累加，最终仍得到 20 ÷ 4 = 5。",
    ],
  },
  9: {
    options: ["Adam", "Adafactor"],
    captions: [
      "4 × 6 矩阵的二阶矩有 24 个元素。",
      "只存行和列的统计量，共 10 个元素。",
    ],
  },
  10: {
    options: ["秩 1", "秩 2"],
    captions: [
      "3 × 2 梯度左投影，基和两个状态共 7 个数。",
      "保留两个方向，合计已超过原来的 12 个数。",
    ],
  },
  12: {
    options: ["每步同步", "每 4 步同步"],
    captions: [
      "两节点每步平均一次，8 步通信 8 轮。",
      "两节点在第 4、8 步平均，共通信 2 轮。",
    ],
  },
  13: {
    options: ["FP16", "BF16"],
    captions: [
      "10 位尾数，1 的后继数是 1 + 2⁻¹⁰。",
      "7 位尾数，1 的后继数是 1 + 2⁻⁷。",
    ],
  },
  14: {
    options: ["单条序列", "两条序列"],
    captions: [
      "每个词元缓存一对 K 和 V，图中只画一层。",
      "序列等长时缓存翻倍，LoRA 参数量不变。",
    ],
  },
};

function Classification({ changed }: { changed: boolean }) {
  const probabilities = distributions[changed ? 1 : 0];
  return (
    <>
      {probabilities.map((p, i) => (
        <g key={i} transform={`translate(1 ${i * 34 + 12})`}>
          <text
            x="1"
            y="13"
            fill={i === 0 ? blue : muted}
            fontWeight={i === 0 ? 650 : 450}
          >
            {["猫", "狗", "鸟"][i]}
          </text>
          <rect
            x="32"
            y="2"
            width="192"
            height="14"
            rx="4"
            fill={line}
            opacity=".7"
          />
          <rect
            x="32"
            y="2"
            width={p * 192}
            height="14"
            rx="4"
            fill={i === 0 ? blue : muted}
            opacity={i === 0 ? 1 : 0.46}
          />
          <text
            x="270"
            y="13"
            textAnchor="end"
            fill={i === 0 ? blue : muted}
            fontWeight="600"
          >
            {Math.round(p * 100)}%
          </text>
        </g>
      ))}
    </>
  );
}
function AttentionRows({ row }: { row: number }) {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const r = Math.floor(i / 4),
          c = i % 4,
          valid = c <= r;
        return (
          <g key={i} transform={`translate(${12 + c * 32} ${5 + r * 28})`}>
            <rect
              width="28"
              height="24"
              rx="4"
              fill={valid ? blue : line}
              opacity={valid ? (r === row ? 1 : 0.25) : 0.58}
            />
            {!valid && (
              <path d="m11 9 6 6m0-6-6 6" stroke={muted} opacity=".65" />
            )}
          </g>
        );
      })}
      <path d={`M143 ${17 + row * 28}H165`} stroke={orange} strokeWidth="2" />
      <text x="177" y="53">
        可见 {row + 1} 个词
      </text>
      <text x="177" y="76" fill={blue} fontWeight="600">
        权重 {row ? "1 / 3" : "1"}
      </text>
    </>
  );
}
function BlockSum({ split }: { split: boolean }) {
  return (
    <>
      {[2, 4, 6, 8].map((n, i) => (
        <g key={n}>
          <rect
            x={12 + 65 * i}
            y={4}
            width={55}
            height={33}
            rx={6}
            fill={split && i >= 2 ? teal : blue}
            fillOpacity=".13"
          />
          <text x={39 + 65 * i} y={26} textAnchor="middle">
            {n}
          </text>
        </g>
      ))}
      {split ? (
        <>
          <path
            d="M39 43v7h65v-7M72 50v8 M169 43v7h65v-7M202 50v8"
            stroke={muted}
            fill="none"
          />
          <text x="72" y="74" textAnchor="middle" fill={blue}>
            和为 6
          </text>
          <text x="202" y="74" textAnchor="middle" fill={teal}>
            和为 14
          </text>
          <text x="138" y="105" textAnchor="middle">
            (6 + 14) / (2 + 2) = 5
          </text>
        </>
      ) : (
        <>
          <path d="M39 43v7h195v-7M137 50v8" stroke={muted} fill="none" />
          <text x="138" y="74" textAnchor="middle" fill={blue}>
            和为 20
          </text>
          <text x="138" y="105" textAnchor="middle">
            20 / 4 = 5
          </text>
        </>
      )}
    </>
  );
}
function Moment({ factored }: { factored: boolean }) {
  return (
    <>
      {Array.from({ length: 24 }, (_, i) => {
        const x = 21 + (i % 6) * 19,
          y = 27 + Math.floor(i / 6) * 19;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="15"
              height="15"
              rx="2"
              fill={factored ? line : blue}
              opacity=".8"
            />
            {factored && i < 6 && (
              <rect x={x} y="6" width="15" height="15" rx="2" fill={teal} />
            )}
            {factored && i % 6 === 0 && (
              <rect x="139" y={y} width="15" height="15" rx="2" fill={orange} />
            )}
          </g>
        );
      })}
      <text x="215" y="49" textAnchor="middle">
        二阶矩统计
      </text>
      <text x="215" y="77" textAnchor="middle" fontSize="18" fill={blue}>
        {factored ? "4 + 6" : "4 × 6"}
      </text>
    </>
  );
}
function ProjectedStates({ rank }: { rank: number }) {
  return (
    <>
      <text x="10" y="24">
        完整状态
      </text>
      <text x="264" y="24" textAnchor="end">
        12
      </text>
      <rect
        x="10"
        y="33"
        width="216"
        height="14"
        fill={muted}
        opacity=".42"
        rx="3"
      />
      <text x="10" y="70">
        基 + 两个压缩状态
      </text>
      <text x="264" y="70" textAnchor="end" fill={blue}>
        {rank * 3} + {rank * 4} = {rank * 7}
      </text>
      <rect x="10" y="79" width={rank * 54} height="14" fill={teal} rx="3" />
      <rect
        x={10 + rank * 54}
        y="79"
        width={rank * 72}
        height="14"
        fill={blue}
        rx="3"
      />
      <path d="M226 29V104" stroke={muted} strokeDasharray="3 3" />
    </>
  );
}
function Sync({ period }: { period: number }) {
  return (
    <>
      <text x="12" y="16">
        本地更新
      </text>
      <text x="264" y="16" textAnchor="end" fill={blue}>
        同步平均
      </text>
      <path d="M14 58H262" stroke={muted} strokeDasharray="4 4" />
      {[1, -1].map((sign) => (
        <g key={sign}>
          {Array.from({ length: 8 }, (_, i) => {
            const x = 14 + i * 31,
              y = 58 + sign * 9 * (i % period),
              next = y + sign * 9;
            return (
              <g key={i}>
                <path
                  d={`M${x} ${y}l31 ${sign * 9}`}
                  stroke={sign === 1 ? orange : teal}
                  strokeWidth="2"
                />
                <circle
                  cx={x + 31}
                  cy={next}
                  r="3"
                  fill={sign === 1 ? orange : teal}
                />
                {(i + 1) % period === 0 && (
                  <path
                    d={`M${x + 31} ${next}V58`}
                    stroke={blue}
                    strokeWidth="1.5"
                  />
                )}
              </g>
            );
          })}
        </g>
      ))}
      {[0, 4, 8].map((n) => (
        <text key={n} x={14 + 31 * n} y="113" textAnchor="middle">
          {n}
        </text>
      ))}
    </>
  );
}
function PrecisionBits({ exponent }: { exponent: number }) {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={4 + i * 17}
          y="34"
          width="14"
          height="34"
          rx="3"
          fill={i === 0 ? orange : i <= exponent ? blue : teal}
          opacity=".85"
        />
      ))}
      <text x="4" y="21">
        符号
      </text>
      <path d="M11 24V30" stroke={orange} />
      <text
        x={12 + 8.5 * (exponent + 1)}
        y="90"
        fill={blue}
        textAnchor="middle"
      >
        指数 {exponent} 位
      </text>
      <text
        x={12 + 8.5 * (16 + exponent)}
        y="90"
        fill={teal}
        textAnchor="middle"
      >
        尾数 {15 - exponent} 位
      </text>
    </>
  );
}
function Cache({ batch }: { batch: number }) {
  return (
    <>
      {["键 K", "值 V"].map((word, i) => (
        <g key={word} transform={`translate(${i * 143 + 5},0)`}>
          <text x="61" y="19" textAnchor="middle">
            {word}
          </text>
          {Array.from({ length: 4 * batch }, (_, j) => (
            <rect
              key={j}
              x={(j % 4) * 31}
              y={29 + Math.floor(j / 4) * 34}
              width="27"
              height="29"
              rx="4"
              fill={i ? teal : blue}
              opacity={j < 4 ? 0.88 : 0.55}
            />
          ))}
        </g>
      ))}
      <text x="138" y="112" textAnchor="middle">
        {batch} × 4 个词元
      </text>
    </>
  );
}

function Example({ id }: { id: number }) {
  const [variant, setVariant] = useState(0);
  const { options, captions } = examples[id];
  const second = variant === 1;
  return (
    <figure className="lesson-example">
      <div role="group" aria-label="切换图例">
        {options.map((text, i) => (
          <button
            type="button"
            key={text}
            aria-pressed={variant === i}
            onClick={() => setVariant(i)}
          >
            {text}
          </button>
        ))}
      </div>
      {geometryCases[id] ? (
        <GeometryExample lecture={id} variant={variant} />
      ) : (
        <svg
          viewBox="0 0 276 118"
          aria-hidden="true"
          fontSize="13"
          fill={muted}
        >
          {id === 1 && <Classification changed={second} />}
          {id === 7 && <AttentionRows row={second ? 2 : 0} />}
          {id === 8 && <BlockSum split={second} />}
          {id === 9 && <Moment factored={second} />}
          {id === 10 && <ProjectedStates rank={second ? 2 : 1} />}
          {id === 12 && <Sync period={second ? 4 : 1} />}
          {id === 13 && <PrecisionBits exponent={second ? 8 : 5} />}
          {id === 14 && <Cache batch={second ? 2 : 1} />}
        </svg>
      )}
      <figcaption aria-live="polite">{captions[variant]}</figcaption>
    </figure>
  );
}

export function LectureGuide({
  lecture: l,
}: {
  lecture: (typeof course)[number];
}) {
  const g = guides[l.id];
  const root = "#lecture/" + l.id + "/";
  const activity = l.id === 1 ? "调整一次预测" : labNames[l.lab];
  const first = l.topics[g.reading - 1];
  return (
    <>
      <div className="lecture-guide">
        <div className="lesson-idea">
          <h2>{g.question}</h2>
          <p>{g.concept}</p>
          <a
            href={
              root + encodeURIComponent(headingSlug(g.reading + ". " + first))
            }
            onClick={followReadingLink}
          >
            <Icon name="book" size={17} />
            先读 · {first}
          </a>
        </div>
        <Example id={l.id} />
      </div>
      <div className="guide-actions">
        <a
          href={practiceHref(l.id)}
          aria-label={"动手 · " + activity}
          onClick={followReadingLink}
        >
          <Icon name="lab" size={17} />
          动手<span className="action-detail">· {activity}</span>
        </a>
        <a
          href={root + "checkpoint"}
          aria-label="检查理解 · 回答本讲问题"
          onClick={followReadingLink}
        >
          <Icon name="question" size={17} />
          检查理解<span className="action-detail">· 回答本讲问题</span>
        </a>
        {!!l.prerequisites.length && (
          <details className="prior">
            <summary>先修知识</summary>
            {l.prerequisites.map((id) => (
              <a key={id} href={"#lecture/" + id}>
                第 {id} 讲 · {lectureTitle(course[id - 1])}
              </a>
            ))}
          </details>
        )}
      </div>
    </>
  );
}
