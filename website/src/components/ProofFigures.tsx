import { foundationFigures } from "./FoundationFigures";
import { sequenceFigures } from "./SequenceFigures";
import { efficiencyFigures } from "./EfficiencyFigures";
import { useState, type ComponentType } from "react";

const blue = "var(--accent)",
  green = "var(--teal)",
  orange = "var(--trace)",
  mute = "var(--muted)";

function Secants() {
  const [t, setT] = useState(0.5);
  const x = 42 + 254 * t,
    y = 150 - 128 * t * t,
    chord = 150 - 128 * t;
  return (
    <>
      <svg viewBox="0 0 340 178" aria-hidden="true">
        <path d="M42 12V150H318" stroke={mute} fill="none" />
        <path
          d="M42 150L296 22"
          stroke={mute}
          fill="none"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />
        <path
          d="M42 150Q169 150 296 22"
          stroke={blue}
          fill="none"
          strokeWidth="2.4"
        />
        <path d={"M42 150L" + x + " " + y} stroke={green} strokeWidth="2.2" />
        <path
          d={"M" + x + " " + y + "L296 22"}
          stroke={orange}
          strokeWidth="2.2"
        />
        <path
          d={"M" + x + " " + chord + "V150"}
          stroke={mute}
          strokeDasharray="3 3"
        />
        <circle cx={x} cy={chord} r="4" fill={mute} />
        <circle cx={x} cy={y} r="5" fill={blue} />
        <text x="16" y="19">
          1
        </text>
        <text x="38" y="168">
          0
        </text>
        <text x="292" y="168">
          1
        </text>
        <text x={x} y="168" textAnchor="middle" fill={blue}>
          t
        </text>
        <text x="54" y="35" fill={mute}>
          两端连线
        </text>
        <text x="54" y="55" fill={blue}>
          曲线 t²
        </text>
      </svg>
      <label className="proof-slider">
        分点 t
        <input
          type="range"
          min=".2"
          max=".8"
          step=".05"
          value={t}
          onChange={(e) => setT(e.currentTarget.valueAsNumber)}
        />
        <output>{t.toFixed(2)}</output>
      </label>
      <div className="proof-values">
        <span>
          左段斜率 <b>{t.toFixed(2)}</b>
        </span>
        <span>
          右段斜率 <b>{(1 + t).toFixed(2)}</b>
        </span>
      </div>
    </>
  );
}

function Curvature() {
  const [angle, setAngle] = useState(45);
  const x = Math.cos((angle * Math.PI) / 180),
    y = Math.sin((angle * Math.PI) / 180);
  return (
    <>
      <svg viewBox="0 0 340 158" aria-hidden="true">
        <path d="M22 134H165 M36 146V12" stroke={mute} />
        <path
          d="M36 26A108 108 0 0 1 144 134"
          stroke={mute}
          strokeDasharray="4 3"
          fill="none"
        />
        <path
          d={"M36 134 l" + 108 * x + " 0 v" + -108 * y}
          stroke={green}
          strokeWidth="2"
          fill="none"
        />
        <path
          d={"M36 134 l" + 108 * x + " " + -108 * y}
          stroke={blue}
          strokeWidth="2.8"
        />
        <circle cx={36 + 108 * x} cy={134 - 108 * y} r="4" fill={blue} />
        <text x="3" y="16" fill={green}>
          纵轴
        </text>
        <text x="135" y="152" fill={green}>
          横轴
        </text>
        <text x="184" y="34" fill={mute}>
          方向权重
        </text>
        <rect x="184" y="46" width="142" height="13" rx="3" fill={green} />
        <rect
          x="184"
          y="46"
          width={142 * x * x}
          height="13"
          rx="3"
          fill={blue}
        />
        <text x="184" y="83" fill={blue}>
          横轴 1 × {(x * x).toFixed(2)}
        </text>
        <text x="184" y="104" fill={green}>
          纵轴 9 × {(y * y).toFixed(2)}
        </text>
        <text x="184" y="134" fontWeight="600">
          曲率 {(x * x + 9 * y * y).toFixed(2)}
        </text>
      </svg>
      <label className="proof-slider">
        方向角
        <input
          type="range"
          min="0"
          max="90"
          step="1"
          value={angle}
          onChange={(e) => setAngle(e.currentTarget.valueAsNumber)}
        />
        <output>{angle}°</output>
      </label>
      <span className="visually-hidden" aria-live="polite">
        方向曲率 {(x * x + 9 * y * y).toFixed(2)}
      </span>
    </>
  );
}

function QuadraticModel() {
  const [d, setD] = useState(-1);
  // x = 2, γ = 1/2. Draw the exact quadratic Bézier curves over [-2.25, 0.5].
  const sx = (t: number) => 36 + 96 * (t + 2.25);
  const sy = (v: number) => 150 - 36 * v;
  const model = (t: number) => 1 + (t + 1) ** 2;
  const real = (t: number) => (2 + t) ** 2 / 2;
  const curve = (fn: (t: number) => number) => {
    const left = sy(fn(-2.25)),
      right = sy(fn(0.5));
    const middle = 2 * sy(fn(-0.875)) - (left + right) / 2;
    return "M36 " + left + " Q168 " + middle + " 300 " + right;
  };
  return (
    <>
      <svg viewBox="0 0 340 180" aria-hidden="true">
        <path d="M36 26V150H314" fill="none" stroke={mute} />
        <path d={curve(model)} fill="none" stroke={blue} strokeWidth="2.3" />
        <path d={curve(real)} fill="none" stroke={green} strokeWidth="2.3" />
        <text x="52" y="18" fill={blue}>
          二次模型
        </text>
        <text x="148" y="18" fill={green}>
          真实函数
        </text>
        <text x="312" y="165" textAnchor="end">
          d
        </text>
        {[-2, -1, 0].map((t) => (
          <text key={t} x={sx(t)} y="169" textAnchor="middle">
            {t}
          </text>
        ))}
        <path
          d={"M" + sx(d) + " " + sy(model(d)) + "V150"}
          stroke={mute}
          strokeDasharray="3 3"
        />
        <circle cx={sx(d)} cy={sy(model(d))} r="5.5" fill={blue} />
        <circle cx={sx(d)} cy={sy(real(d))} r="4" fill={green} />
      </svg>
      <label className="proof-slider">
        位移 d
        <input
          type="range"
          min="-2.25"
          max=".5"
          step=".05"
          value={d}
          onChange={(e) => setD(e.currentTarget.valueAsNumber)}
        />
        <output>{d.toFixed(2)}</output>
      </label>
      <div className="proof-values">
        <span>
          模型值 <b>{model(d).toFixed(3)}</b>
        </span>
        <span>
          真实值 <b>{real(d).toFixed(3)}</b>
        </span>
      </div>
    </>
  );
}

function Cancellation() {
  const [reduced, setReduced] = useState(false);
  return (
    <>
      <div className="proof-sum" aria-live="polite">
        <div>
          <span>第一步</span>
          <b>2</b>
          <span>−</span>
          <b className={reduced ? "cancelled" : "common"}>½</b>
          <span>= 1.5</span>
        </div>
        <div>
          <span>第二步</span>
          <b className={reduced ? "cancelled" : "common"}>½</b>
          <span>−</span>
          <b>⅛</b>
          <span>= 0.375</span>
        </div>
        <div>
          <span>合计</span>
          <b>2</b>
          <span>−</span>
          <b>⅛</b>
          <span>= 1.875</span>
        </div>
      </div>
      <button
        className="proof-mode"
        type="button"
        aria-pressed={reduced}
        onClick={() => setReduced(!reduced)}
      >
        {reduced ? "还原两项" : "划掉相消的两项"}
      </button>
    </>
  );
}

function SpectralStep() {
  const [gamma, setGamma] = useState(0.2);
  const a = 1 - gamma,
    b = 1 - 9 * gamma;
  const map = (n: number) => 170 + 105 * n;
  return (
    <>
      <svg viewBox="0 0 340 144" aria-hidden="true">
        <rect
          x="65"
          y="12"
          width="210"
          height="106"
          rx="4"
          fill={green}
          fillOpacity=".09"
        />
        {[65, 170, 275].map((x) => (
          <path
            key={x}
            d={x === 170 ? "M170 37V53M170 92V108" : "M" + x + " 12V119"}
            stroke={mute}
            strokeDasharray={x === 170 ? undefined : "3 3"}
          />
        ))}
        {[a, b].map((n, i) => (
          <g key={i} transform={"translate(0 " + i * 55 + ")"}>
            <text x="170" y="29" fill={i ? green : blue} textAnchor="middle">
              λ = {i ? 9 : 1}　乘数 {n.toFixed(2)}
            </text>
            <path
              d={"M170 44H" + map(n)}
              stroke={i ? green : blue}
              strokeWidth="3"
            />
            <circle cx={map(n)} cy="44" r="5" fill={i ? green : blue} />
          </g>
        ))}
        <g textAnchor="middle">
          <text x="65" y="137">
            −1
          </text>
          <text x="170" y="137">
            0
          </text>
          <text x="275" y="137">
            1
          </text>
        </g>
      </svg>
      <label className="proof-slider">
        步长 γ
        <input
          type="range"
          min=".01"
          max=".27"
          step=".01"
          value={gamma}
          onChange={(e) => setGamma(e.currentTarget.valueAsNumber)}
        />
        <output>{gamma.toFixed(2)}</output>
      </label>
      <div className="proof-readout" aria-live="polite">
        最坏因子 {Math.max(Math.abs(a), Math.abs(b)).toFixed(2)} ·{" "}
        {Math.abs(b) > 1
          ? "高曲率方向发散"
          : Math.abs(a + b) < 1e-8
            ? "两个方向收缩得一样快"
            : "两个方向都收缩"}
      </div>
    </>
  );
}

function Momentum() {
  return (
    <svg viewBox="0 0 340 132" aria-hidden="true">
      <text x="14" y="23">
        重球法
      </text>
      <text x="14" y="72">
        Nesterov
      </text>
      {[0, 1].map((i) => (
        <g key={i}>
          <path
            d={"M296 " + (21 + i * 49) + "h-100"}
            stroke={mute}
            strokeDasharray="4 3"
          />
          <path
            d={
              "M196 " +
              (21 + i * 49) +
              "h" +
              (i ? -50 : -100) +
              "m7 -5l-7 5 7 5"
            }
            stroke={i ? green : blue}
            fill="none"
            strokeWidth="2.3"
          />
          <circle cx="196" cy={21 + i * 49} r="4" fill={mute} />
          <circle cx="296" cy={21 + i * 49} r="4" fill={mute} />
          <text
            x={i ? 171 : 146}
            y={42 + i * 49}
            fill={i ? green : blue}
            textAnchor="middle"
          >
            {i ? "减 0.5" : "减 1"}
          </text>
        </g>
      ))}
      <path d="M88 102H310" stroke={mute} />
      {["0", "0.5", "外推点 1", "当前点 2"].map((value, i) => (
        <text x={[96, 146, 196, 296][i]} y="123" key={i} textAnchor="middle">
          {value}
        </text>
      ))}
    </svg>
  );
}

type ProofFigure = {
  Graphic: ComponentType<{ value?: number; onChange: (value: number) => void }>;
  caption: string;
  step?: number;
};
export const proofFigures: Record<string, ProofFigure> = {
  ...foundationFigures,
  ...sequenceFigures,
  ...efficiencyFigures,
  "为什么只看一条直线，就能检验多维函数的凸性？": {
    Graphic: Secants,
    caption: "移动分点。蓝色曲线上的点始终低于两端的连线，右段比左段更陡。",
  },
  "哪个方向决定强凸常数，哪个方向限制步长？": {
    Graphic: Curvature,
    step: 3,
    caption:
      "取 Q = diag(1, 9)。转动单位向量，横纵分量的平方决定两种曲率各占多少。",
  },
  "为什么梯度下降要沿负梯度走这一步？": {
    Graphic: QuadraticModel,
    caption:
      "从 x = 2 出发，步长取 0.5。位移为 −1 时蓝线最低，真实函数 f(x) = x²/2 还可以继续下降。",
  },
  "怎样把每一步的保证变成迭代次数？": {
    Graphic: Cancellation,
    step: 1,
    caption: "设连续三次的函数值为 2、½、⅛。把两行相加，中间的 ½ 正好抵消。",
  },
  "怎样选一个能兼顾所有方向的步长？": {
    Graphic: SpectralStep,
    step: 2,
    caption:
      "乘数越靠近 0，收缩越快。把步长从 0.20 调到 0.23，观察下方的点何时移出绿色区域。",
  },
  "两种动量法为什么会走到不同的位置？": {
    Graphic: Momentum,
    caption:
      "虚线表示同一段惯性位移。取步长 0.5，重球法用当前点的斜率 2，Nesterov 用外推点的斜率 1。",
  },
};
