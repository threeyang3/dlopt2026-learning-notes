import { useLayoutEffect, useRef, type MouseEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { exercises, workbooks, type Exercise } from "../content/homework";
import { mathOptions } from "../security/math-options";
import {
  LectureFocusReturn,
  openHomeworkReading,
} from "./HomeworkReadingReturn";
import { SelfCheck, ReviewQueue } from "./HomeworkReview";
import { noteMathSpan } from "./NoteMath";

import "../styles/homework.css";

export function ExerciseText({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[[rehypeKatex, mathOptions]]}
      components={{ span: noteMathSpan }}
    >
      {children}
    </ReactMarkdown>
  );
}

function ExerciseLink({ q }: { q: Exercise }) {
  return (
    <a href={q.href}>
      <span className="problem-number">
        HW{q.book} · {q.number}
      </span>{" "}
      {q.title}
    </a>
  );
}

export function LectureHomework({ lecture }: { lecture: number }) {
  const matches = exercises.filter((q) =>
    q.readings.some((r) => r.lecture === lecture),
  );
  if (!matches.length) return null;
  return (
    <details className="lecture-homework">
      <summary>用作业检验本讲 · {matches.length} 道例题</summary>
      <ul>
        {matches.map((q) => (
          <li key={q.href}>
            <ExerciseLink q={q} />
          </li>
        ))}
      </ul>
      <a href="#homework">查看三份作业的学习顺序</a>
    </details>
  );
}

const sequences = [
  {
    title: "先练矩阵和求导",
    explain:
      "先读第 2、3 讲。手算一个残差的方向导数，再沿四层网络反传。最后用二阶导数证明损失凸。每次落笔先写清输入、输出和矩阵形状。",
    refs: [
      [1, 6],
      [2, 11],
      [3, 1],
    ],
  },
  {
    title: "再练抽样和条件期望",
    explain:
      "读第 4 讲，接上第 6 讲的无偏梯度。先枚举两个样本，再改为一般样本，最后把本轮历史固定。每次展开方差，标出交叉项何时消失。",
    refs: [
      [2, 5],
      [2, 6],
      [3, 8],
    ],
  },
  {
    title: "最后比较更新和收敛",
    explain:
      "读第 5、6 讲。先在两个坐标上算一步，再用特征值覆盖所有方向，最后加入随机噪声。检查结论控制的是哪一个量，以及步长取到边界时会怎样。",
    refs: [
      [3, 2],
      [3, 4],
      [3, 7],
    ],
  },
];

function useHomeworkReturn(route: string) {
  const rootRef = useRef<HTMLElement>(null);
  function rememberReadingLink(event: MouseEvent<HTMLElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return;
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      'a[href^="#lecture/"]',
    );
    if (!link || link.target || link.hasAttribute("download")) return;
    const root = event.currentTarget;
    const priorReading = !!link.closest(".problem-readings");
    const links = root.querySelectorAll(
      priorReading ? ".problem-readings a" : "details a",
    );
    const linkIndex = Array.from(links).indexOf(link);
    if (linkIndex < 0) return;
    event.preventDefault();
    openHomeworkReading(link.hash, {
      question: route,
      priorReading,
      linkIndex,
      open: Array.from(root.querySelectorAll("details"), (d) => d.open),
    });
  }
  useLayoutEffect(() => {
    const saved = history.state?.homeworkReturn;
    if (saved?.question !== route || !rootRef.current) return;
    const link = rootRef.current.querySelectorAll<HTMLAnchorElement>(
      saved.priorReading ? ".problem-readings a" : "details a",
    )[saved.linkIndex];
    if (!link) return;
    rootRef.current.querySelectorAll("details").forEach((d, index) => {
      d.open = saved.open[index] === true;
    });
    link.focus({ preventScroll: true });
    link.scrollIntoView({ block: "center", behavior: "instant" });
  }, [route]);
  return { ref: rootRef, onClick: rememberReadingLink };
}

function ReadingLinks({ q }: { q: Exercise }) {
  return (
    <ol
      className="problem-readings"
      aria-label={`HW${q.book} 第 ${q.number} 题先读小节`}
    >
      {q.readings.map((r) => (
        <li key={r.href}>
          <a href={r.href}>
            {r.task}{" "}
            <span className="reading-lecture">（第 {r.lecture} 讲）</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

function QuestionDirectory({ readingOnly = false }: { readingOnly?: boolean }) {
  const returnProps = useHomeworkReturn(
    readingOnly ? "#homework/readings" : "#homework",
  );
  return (
    <section className="workbook-index" {...returnProps}>
      {readingOnly ? <h1>按题号读讲义</h1> : <h2>按作业题号查找</h2>}
      <p>
        {readingOnly
          ? "找到原题号，依次阅读题目下的推导。读完可用讲义里的「返回先读目录」，接着读下一步。"
          : "先独立写出已知条件和第一步。卡住时展开提示，写完再对照推导。最后合上解答，在「换一道试试」里检查自己能否迁移同一种方法。"}
      </p>
      {workbooks.map((w, i) => (
        <article key={w.title}>
          <p className="trail">
            HW{i + 1} · {w.questions.length} 题
          </p>
          <h3>{w.title}</h3>
          <p>{w.outcome}</p>
          <ol>
            {w.questions.map((q) => (
              <li key={q.href}>
                {readingOnly ? (
                  <>
                    {q.title}
                    <ReadingLinks q={q} />
                  </>
                ) : (
                  <a href={q.href}>{q.title}</a>
                )}
              </li>
            ))}
          </ol>
        </article>
      ))}
    </section>
  );
}

function HomeworkIndex() {
  return (
    <>
      <div className="lab-intro">
        <p>第 2–6 讲 · 书面推导</p>
        <h1>作业习题</h1>
        <p>
          三份作业共 {exercises.length}{" "}
          道题，可按主题练习或按题号查找。题意按原作业重述，页码对应原题 PDF。
        </p>
      </div>
      <p>
        <a className="button primary" href="#homework/readings">
          按题号读讲义
        </a>
      </p>
      <ReviewQueue />

      <section className="workbook-path">
        <h2>三份作业共同考什么？</h2>
        <p>
          从题目要求看，反复出现的能力是把定义变成可核对的推导，并指出结论成立的条件。这里的重点依据
          HW1–3，期末考试的范围和分值仍需以课程通知为准。
        </p>
        {sequences.map((s) => (
          <article key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.explain}</p>
            <ol>
              {s.refs.map(([b, n]) => (
                <li key={b + "-" + n}>
                  <ExerciseLink q={workbooks[b - 1].questions[n - 1]} />
                </li>
              ))}
            </ol>
          </article>
        ))}
      </section>
      <QuestionDirectory />
      <p className="study-links">
        <a href="#intro">回到 14 讲学习路线</a>
      </p>
    </>
  );
}

function Problem({ q }: { q: Exercise }) {
  const i = exercises.indexOf(q),
    previous = exercises[i - 1],
    next = exercises[i + 1];
  const returnProps = useHomeworkReturn(q.href);
  const headingRef = useRef<HTMLHeadingElement>(null);
  function retry() {
    // Reloading or coming back from the next question must not reveal an old solution.
    const { homeworkReturn, ...state } = history.state ?? {};
    if (homeworkReturn?.question === q.href) history.replaceState(state, "");
    returnProps.ref.current?.querySelectorAll("details[open]").forEach((d) => {
      d.removeAttribute("open");
    });
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  return (
    <article {...returnProps} className="workbook-problem note-content">
      <LectureFocusReturn question={q.href} />
      <p className="trail">
        <a href="#homework">作业习题</a> / HW{q.book} · 第 {q.number} 题 ·
        原题第 {q.pages} 页
      </p>
      <h1 ref={headingRef} tabIndex={-1}>
        {q.title}
      </h1>
      <h2>题目</h2>
      <ExerciseText>{q.prompt}</ExerciseText>
      <h2>先读小节</h2>
      <ReadingLinks q={q} />
      <details>
        <summary>起笔提示</summary>
        <ExerciseText>{q.hint}</ExerciseText>
      </details>
      <details>
        <summary>分步解答</summary>
        <ExerciseText>{q.solution}</ExerciseText>
      </details>
      <h2>换一道试试</h2>
      <ExerciseText>{q.challenge}</ExerciseText>
      <details>
        <summary>核对思路</summary>
        <ExerciseText>{q.answer}</ExerciseText>
      </details>
      <SelfCheck q={q} onRetry={retry} />

      <nav className="workbook-turn" aria-label="例题翻页">
        {previous && <a href={previous.href}>上一题 · {previous.title}</a>}
        {next ? (
          <a href={next.href}>下一题 · {next.title}</a>
        ) : (
          <a href="#homework">回到作业题目目录</a>
        )}
      </nav>
    </article>
  );
}

export default function Homework({ route }: { route: string }) {
  if (route === "homework") return <HomeworkIndex />;
  if (route === "homework/readings")
    return (
      <>
        <p className="trail">
          <a href="#homework">作业习题</a>
        </p>
        <QuestionDirectory readingOnly />
      </>
    );
  const q = exercises.find((q) => q.href === "#" + route);
  return q ? (
    <Problem key={q.href} q={q} />
  ) : (
    <section>
      <h1>未找到例题</h1>
      <a href="#homework">返回作业习题</a>
    </section>
  );
}
