import { useRef, useState, type ReactNode } from "react";
import { GradientLab } from "../labs/GradientLab";
import { course, labNames, lectureTitle } from "../content/course";
import { nextLesson, resumeTarget, stages } from "../content/path";
import { Icon } from "./Navigation";
import { LossSurface } from "./LossSurface";

function StageArt({ index }: { index: number }) {
  return (
    <svg
      className={"stage-art art-" + index}
      viewBox="0 0 48 48"
      width="48"
      height="48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {index === 0 && (
        <>
          <path
            fill="currentColor"
            fillOpacity=".08"
            d="m24 4 18 10v20L24 44 6 34V14z"
          />
          <path
            fill="currentColor"
            fillOpacity=".16"
            d="m24 24 18-10v20L24 44z"
          />
          <path d="m6 14 18 10 18-10M24 24v20M15 9l18 10v20M33 9 15 19v20M6 24l18 10 18-10" />
        </>
      )}
      {index === 1 && (
        <>
          <g
            transform="rotate(-32 24 24)"
            fill="currentColor"
            fillOpacity=".06"
          >
            <ellipse cx="24" cy="24" rx="23" ry="14" />
            <ellipse cx="24" cy="24" rx="16.5" ry="9" />
            <ellipse cx="24" cy="24" rx="9" ry="4.5" />
          </g>
          <circle cx="24" cy="24" r="1.5" fill="currentColor" />
        </>
      )}
      {index === 2 && (
        <>
          <path
            d="M7 14 24 7 41 14 24 24 7 14 24 41 41 14M7 34 24 7 41 34 24 41 7 34 24 24 41 34"
            strokeOpacity=".8"
          />
          {[
            [7, 14],
            [7, 34],
            [24, 7],
            [24, 24],
            [24, 41],
            [41, 14],
            [41, 34],
          ].map(([cx, cy]) => (
            <circle
              key={cx + "-" + cy}
              cx={cx}
              cy={cy}
              r="3.4"
              fill="var(--surface)"
            />
          ))}
        </>
      )}
      {index === 3 &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            transform={"translate(0 " + (16 - i * 8) + ")"}
            d="m24 5 20 10-20 10L4 15z"
            fill="var(--surface)"
          />
        ))}
    </svg>
  );
}

export function FirstFit({ children }: { children?: ReactNode }) {
  const [w, setW] = useState(0);
  const loss = (x: number) => (x - 2) ** 2 / 2;
  const px = (x: number) => 31 + 48 * (x + 1);
  const py = (x: number) => 122 - 21.5 * loss(x);
  return (
    <div className="first-fit" id="first-fit">
      <div className="fit-title">
        <h3>预测与损失</h3>
        <button
          type="button"
          aria-label="重置预测值"
          title="重置预测值"
          onClick={() => setW(0)}
        >
          <Icon name="reset" size={17} />
        </button>
      </div>
      <p>
        拖动滑块，让预测值 <i>w</i> 接近目标值 2。
      </p>
      <svg
        className="fit-plot"
        viewBox="0 0 350 151"
        role="img"
        aria-label={`预测为 ${w}，损失为 ${loss(w)}。最低点是预测 2、损失 0。`}
      >
        <defs>
          <linearGradient id="fit-area" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="var(--accent)" stopOpacity=".18" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity=".03" />
          </linearGradient>
        </defs>
        {[0, 2, 4].map((y) => (
          <g key={y}>
            <line
              x1="26"
              x2="324"
              y1={122 - y * 21.5}
              y2={122 - y * 21.5}
              stroke="var(--line)"
              strokeDasharray={y ? "3 4" : undefined}
            />
            <text x="10" y={126 - y * 21.5} textAnchor="middle">
              {y}
            </text>
          </g>
        ))}
        <path
          d="M31 25.25Q175 218.75 319 25.25V122H31Z"
          fill="url(#fit-area)"
        />
        <path
          d="M31 25.25Q175 218.75 319 25.25"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
        {[-1, 0, 1, 2, 3, 4, 5].map((x) => (
          <text key={x} x={px(x)} y="143" textAnchor="middle">
            {x}
          </text>
        ))}
        <text x="338" y="126" fontStyle="italic">
          w
        </text>
        <text x="0" y="13">
          损失
        </text>
        <path
          d={`M${px(w)} ${py(w)}V122`}
          stroke="var(--trace)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <circle
          cx={px(w)}
          cy={py(w)}
          r="10"
          fill="var(--trace)"
          opacity=".18"
        />
        <circle
          cx={px(w)}
          cy={py(w)}
          r="5.5"
          fill="var(--trace)"
          stroke="var(--surface)"
          strokeWidth="1.5"
        />
      </svg>
      <div className="fit-result" aria-live="polite">
        <span>
          预测值 <i>w</i> = <b>{w}</b>
        </span>
        <span>
          {w === 2 ? "达到目标，" : ""}损失 = <strong>{loss(w)}</strong>
        </span>
      </div>
      <input
        type="range"
        min={-1}
        max={5}
        step={0.5}
        value={w}
        aria-label="模型预测值 w"
        onChange={(e) => setW(+e.target.value)}
        style={{
          backgroundImage: `linear-gradient(to right,var(--accent) ${((w + 1) / 6) * 100}%,var(--line) 0)`,
        }}
      />
      <div className="fit-bottom">
        <p className="fit-equation">
          损失 = (<i>w</i> − 2)² / 2
        </p>
        {children}
      </div>
    </div>
  );
}

function TryLab() {
  const preview = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <section className="try-lab">
      <div className="home-heading">
        <h2>动手试试</h2>
        <a href="#labs">
          全部实验
          <Icon name="right" size={15} />
        </a>
      </div>
      <FirstFit>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            preview.current?.showModal();
            setOpen(true);
          }}
        >
          预览梯度下降 <Icon name="right" size={15} />
        </button>
      </FirstFit>
      <dialog
        ref={preview}
        aria-labelledby="preview-title"
        className="gd-preview"
        onClose={() => setOpen(false)}
      >
        <div className="preview-heading">
          <h2 id="preview-title">第 5 讲 · 梯度下降</h2>
          <a href="#gd">
            完整实验 <Icon name="arrow" size={16} />
          </a>
          <button
            type="button"
            aria-label="关闭预览"
            onClick={() => preview.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        {open && <GradientLab preview />}
      </dialog>
    </section>
  );
}

function Syllabus({ done }: { done: number[] }) {
  const next = nextLesson(done);
  return (
    <section className="syllabus">
      <div className="home-heading">
        <h2>课程大纲</h2>
        <div className="study-progress">
          <progress
            aria-label="已掌握讲次"
            max={course.length}
            value={done.length}
          />
          <span>
            已掌握 {done.length} / {course.length} 讲
          </span>
        </div>
      </div>
      <div className="unit-list">
        {stages.map(({ ids, subject, topics }, i) => {
          const completed = ids.filter((id) => done.includes(id)).length;
          return (
            <details className="course-unit" key={subject}>
              <summary>
                <StageArt index={i} />
                <span className="unit-copy">
                  <b>{subject}</b>
                  <small>{topics}</small>
                </span>
                <span className="unit-range">
                  {completed === ids.length ? (
                    <>
                      <Icon name="check" size={16} />
                      已掌握
                    </>
                  ) : (
                    `第 ${ids[0]}–${ids.at(-1)} 讲`
                  )}
                </span>
                <Icon name="down" size={17} />
              </summary>
              <ol>
                {ids.map((id) => (
                  <li key={id}>
                    <a
                      href={"#lecture/" + id}
                      aria-current={id === next?.id ? "step" : undefined}
                    >
                      <span>{String(id).padStart(2, "0")}</span>
                      <span>{lectureTitle(course[id - 1])}</span>
                      {done.includes(id) ? (
                        <span aria-label="已掌握">
                          <Icon name="check" size={17} />
                        </span>
                      ) : (
                        <Icon name="right" size={15} />
                      )}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          );
        })}
      </div>
    </section>
  );
}

export function LearningHome({ done }: { done: number[] }) {
  const resume = resumeTarget(done);
  return (
    <>
      <div className="course-cover">
        <div className="cover-copy">
          <h1>深度学习最优化</h1>
          <div className="course-facts">
            <a href="#map">
              <Icon name="book" />
              {course.length} 讲课程
            </a>
            <a href="#labs">
              <Icon name="lab" />
              {Object.keys(labNames).length} 个实验
            </a>
            <a href="#homework">
              <Icon name="pen" />
              30 道习题
            </a>
          </div>
          <div className="cover-actions">
            <a className="begin" href={resume.href}>
              {resume.text}
              <Icon name="arrow" />
            </a>
            <a className="map-link" href="#intro">
              <Icon name="map" size={18} />
              查看学习路线
            </a>
          </div>
        </div>
        <a
          className="cover-art"
          href="#gd"
          aria-label="进入梯度下降实验室"
          title="进入梯度下降实验室"
        >
          <LossSurface />
        </a>
      </div>
      <div className="home-grid">
        <Syllabus done={done} />
        <TryLab />
      </div>
    </>
  );
}
