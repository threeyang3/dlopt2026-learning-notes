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
