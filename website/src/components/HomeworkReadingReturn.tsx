import type { MouseEvent } from "react";
type HomeworkReturn = {
  question: string;
  priorReading: boolean;
  linkIndex: number;
  open: boolean[];
};

export function openHomeworkReading(
  href: string,
  homeworkReturn: HomeworkReturn,
) {
  const oldURL = location.href;
  history.replaceState({ ...history.state, homeworkReturn }, "");
  // Store the origin on this destination entry, not in tab-global state:
  // normal deep links and other lecture visits must not inherit a stale return.
  history.pushState(
    { readingFrom: homeworkReturn.question, readingTo: href },
    "",
    href,
  );
  notifyRoute(oldURL);
}

// Return to the same attempt if the reader came here from this question.
// Otherwise bookmark this exact passage before opening a fresh attempt.
export function openFocusQuestion(
  e: MouseEvent<HTMLAnchorElement>,
  origin: string,
) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
    return;
  e.preventDefault();
  const question = e.currentTarget.hash;
  const reading = history.state?.readingTo === location.hash;
  if (reading && history.state.readingFrom === question) {
    history.back();
    return;
  }
  const oldURL = location.href;
  const state = reading
    ? { ...history.state, readingTo: origin }
    : history.state;
  history.replaceState(state, "", origin);
  history.pushState(
    { lectureOrigin: origin, lectureQuestion: question },
    "",
    question,
  );
  notifyRoute(oldURL);
}

export function LectureFocusReturn({ question }: { question: string }) {
  if (
    typeof history === "undefined" ||
    history.state?.lectureQuestion !== question
  )
    return null;
  const match = /^#lecture\/(\d+)\/hw\d+-\d+$/.exec(
    history.state.lectureOrigin,
  );
  return match ? (
    <button
      type="button"
      className="lecture-focus-return"
      onClick={() => history.back()}
    >
      ← 返回第 {match[1]} 讲作业重点
    </button>
  ) : null;
}

// Keep the exercise one Back away after a directory jump, including the
// companion passage of the same question in a different lecture.
export function changeHomeworkSection(href: string) {
  const state = history.state;
  const prefix = /^#lecture\/\d+(?=\/|$)/.exec(location.hash)?.[0];
  const focus = /^#lecture\/\d+\/hw(\d+)-(\d+)$/.exec(href);
  const sameExercise =
    focus && state?.readingFrom === `#homework/${focus[1]}/${focus[2]}`;
  if (
    !prefix ||
    state?.readingTo !== location.hash ||
    (!sameExercise && href !== prefix && !href.startsWith(prefix + "/"))
  )
    return false;
  const oldURL = location.href;
  history.replaceState({ ...state, readingTo: href }, "", href);
  notifyRoute(oldURL);
  return true;
}

function notifyRoute(oldURL: string) {
  window.dispatchEvent(
    new HashChangeEvent("hashchange", {
      oldURL,
      newURL: location.href,
    }),
  );
}

export function HomeworkReadingReturn({ route }: { route: string }) {
  const state = history.state;
  if (state?.readingTo !== "#" + route) return null;
  const question = /^#homework\/(\d+)\/(\d+)$/.exec(state.readingFrom);
  const label = question
    ? `返回 HW${question[1]} 第 ${question[2]} 题`
    : state.readingFrom === "#homework/readings"
      ? "返回先读目录"
      : "返回作业习题";
  return (
    <div className="homework-reading-return">
      <button type="button" onClick={() => history.back()}>
        ← {label}
      </button>
    </div>
  );
}

export function followReadingLink(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
    return;
  if (!e.currentTarget.getAttribute("href")?.startsWith("#")) return;
  const hash = e.currentTarget.hash;
  if (hash === location.hash) {
    e.preventDefault();
    const id = /^#(?:lecture|supplement)\/[^/]+\/(.+)$/.exec(hash)?.[1];
    const target = id && document.getElementById(decodeURIComponent(id));
    if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  } else if (changeHomeworkSection(hash)) e.preventDefault();
}
