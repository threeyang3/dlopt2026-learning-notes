import { useState } from "react";
import { exercises, type Exercise } from "../content/homework";

type Mark = "review" | "independent";
type Marks = Record<string, Mark>;
const key = "dlopt.homework.self-check.v1";
let memory: Marks = {};
let sessionOnly = false;

function load(): Marks {
  if (sessionOnly) return memory;
  try {
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    memory = Object.fromEntries(
      exercises
        .filter(
          (q) =>
            data?.[q.href] === "review" || data?.[q.href] === "independent",
        )
        .map((q) => [q.href, data[q.href]]),
    );
  } catch {
    /* Keep in-session marks if storage cannot be read. */
  }
  return memory;
}

export function SelfCheck({
  q,
  onRetry,
}: {
  q: Exercise;
  onRetry: () => void;
}) {
  const [marks, setMarks] = useState(load);
  function mark(value?: Mark) {
    const next = { ...load() };
    if (value) next[q.href] = value;
    else delete next[q.href];
    memory = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      sessionOnly = true;
    }
    setMarks(next);
  }
  return (
    <section className="hw-review" aria-label="本题自测">
      <h2>合上解答，再做一次</h2>
      <p>不看提示，你能写出关键一步，并说明它为什么成立吗？</p>
      <div className="hw-review-actions">
        <button type="button" onClick={onRetry}>
          收起提示和解答，重新做题
        </button>
        <button
          type="button"
          aria-pressed={marks[q.href] === "review"}
          onClick={() => mark("review")}
        >
          还需复习
        </button>
        <button
          type="button"
          aria-pressed={marks[q.href] === "independent"}
          onClick={() => mark("independent")}
        >
          能独立解出
        </button>
        {marks[q.href] && (
          <button type="button" onClick={() => mark()}>
            清除标记
          </button>
        )}
      </div>
      <p role="status">
        {marks[q.href] === "review"
          ? "已加入复习清单。"
          : marks[q.href] === "independent"
            ? "已标为能独立解出。"
            : "尚未自评。"}
        {sessionOnly ? " 当前仅在本次打开期间保留。" : ""}
      </p>
      <a href="#homework">查看作业复习清单</a>
    </section>
  );
}

export function ReviewQueue() {
  const [marks] = useState(load);
  const pending = exercises.filter((q) => marks[q.href] === "review");
  const mastered = exercises.filter(
    (q) => marks[q.href] === "independent",
  ).length;
  return (
    <section className="hw-review review-queue" aria-label="我的复习清单">
      <div className="section-heading">
        <h2>我的复习清单</h2>
        <span>
          待复习 {pending.length} 题 · 能独立解出 {mastered} 题
        </span>
      </div>
      {pending.length ? (
        <ul>
          {pending.map((q) => (
            <li key={q.href}>
              <a href={q.href}>
                HW{q.book} · 第 {q.number} 题：{q.title}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>暂无待复习题。做题时选「还需复习」，下次就能从这里接着做。</p>
      )}
      <small>
        {sessionOnly
          ? "浏览器无法保存，标记仅在本次打开期间保留。"
          : "自评仅保存在当前浏览器，不会因查看解答而自动改变。"}
      </small>
    </section>
  );
}
