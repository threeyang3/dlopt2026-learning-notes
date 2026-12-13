import { ProofMode } from "./ProofMode";
import { flushSync } from "react-dom";
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { SearchButton } from "./CourseSearch";
import {
  HomeworkReadingReturn,
  followReadingLink,
} from "./HomeworkReadingReturn";
import type { NoteHeading } from "../content/heading-slug";
import { takeaway } from "../content/takeaways";
import { lecturePoints } from "../content/homework-focus";
import { stages } from "../content/path";
import { Icon } from "./Navigation";

type Props = {
  doc: { slug: string; id: number | string };
  headings: NoteHeading[];
  route: string;
};

// Build the index from the rendered article on demand. Only complete
// derivations can be linked, including steps hidden in guided mode.
function readProofs() {
  return Array.from(
    document.querySelectorAll(".chapter-notes .proof-walkthrough"),
    (group) => ({
      id: group.id,
      title: group.querySelector(".proof-question")?.textContent,
      steps: Array.from(group.querySelectorAll(".proof-line"), (step) => ({
        id: step.id,
        title: step.querySelector(".step-title")?.textContent,
      })),
    }),
  );
}

function Highlights({
  doc,
  headings,
  route,
  kind = "recap",
}: Props & { kind?: "recap" | "proof" | "homework" }) {
  const [entries, setEntries] = useState<ReturnType<typeof readProofs>>([]);
  const { steps, diagrams, reset } = useContext(ProofMode);
  const proofs = kind === "proof";
  const homework = kind === "homework";
  const title = homework ? "作业重点" : proofs ? "推导目录" : "重点速览";
  const titleId = homework
    ? "homework-list-title"
    : proofs
      ? "proof-list-title"
      : "recap-title";
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.close();
  }, [route]);
  function select(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    dialog.current?.close();
    if (Object.keys(steps).length || Object.values(diagrams).some(Boolean))
      flushSync(reset);
    followReadingLink(event);
  }
  return (
    <>
      <button
        className="recap-open"
        aria-label={title}
        aria-haspopup="dialog"
        onClick={() => {
          if (proofs) setEntries(readProofs());
          dialog.current?.showModal();
          if (dialog.current) dialog.current.scrollTop = 0;
        }}
      >
        <Icon
          name={homework ? "bookmark" : proofs ? "pen" : "bulb"}
          size={18}
        />
        <span>{title.slice(0, 2)}</span>
        <span className="long-action">{title.slice(2)}</span>
      </button>
      <dialog
        aria-labelledby={titleId}
        ref={dialog}
        className="recap"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="recap-top">
          <h2 id={titleId}>
            {typeof doc.id === "number" ? "第 " + doc.id + " 讲" : "补充单元"} ·
            {title}
          </h2>
          <button
            aria-label={"关闭" + title}
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <ol>
          {homework
            ? lecturePoints(doc.id).map((point) => (
                <li key={point.id}>
                  <a href={point.href} onClick={select}>
                    <b>
                      {point.label} · {point.q.title}
                    </b>
                    <span>{point.task}</span>
                    <Icon name="right" size={17} />
                  </a>
                </li>
              ))
            : proofs
              ? entries.map((entry) => (
                  <li className="proof-entry" key={entry.id}>
                    <a href={sectionHref(doc.id, entry.id)} onClick={select}>
                      <b>{entry.title}</b>
                      <Icon name="right" size={17} />
                    </a>
                    <div>
                      {entry.steps.map((step, i) => (
                        <a
                          key={step.id}
                          onClick={select}
                          href={sectionHref(doc.id, step.id)}
                        >
                          <span>{i + 1}</span>
                          {step.title}
                        </a>
                      ))}
                    </div>
                  </li>
                ))
              : headings.map((h) => {
                  const point = takeaway(doc.id, h);
                  return (
                    point && (
                      <li key={h.id}>
                        <a href={sectionHref(doc.id, h.id)} onClick={select}>
                          <b>{h.title}</b>
                          <span>{point}</span>
                          <Icon name="right" size={17} />
                        </a>
                      </li>
                    )
                  );
                })}
        </ol>
      </dialog>
    </>
  );
}

function sectionHref(doc: number | string, id?: string) {
  const root = typeof doc === "number" ? "#lecture/" : "#supplement/";
  return root + doc + (id ? "/" + encodeURIComponent(id) : "");
}

// Show each level of the current branch, including the next derivations
// underneath it, without listing every proof in the whole lecture.
export function chapterOutline(headings: NoteHeading[], activeId: string) {
  const currentIndex = headings.findIndex((h) => h.id === activeId);
  const current = headings[currentIndex];
  const branch: NoteHeading[] = [];
  for (let i = currentIndex; i >= 0; i--) {
    const h = headings[i];
    if (!branch.length || h.depth < branch[branch.length - 1].depth)
      branch.push(h);
    if (h.depth <= 2) break;
  }
  const parents: NoteHeading[] = [];
  const visible = headings.filter((h) => {
    parents.length = h.depth;
    const parent = parents[h.depth - 1];
    parents[h.depth] = h;
    return h.depth === 2 || (h.depth > 2 && branch.includes(parent));
  });
  return { current, visible, branch };
}

export function ReaderTools(props: Props) {
  const { doc, route, headings } = props;
  const [active, setActive] = useState("");
  const outline = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const lecture = typeof doc.id === "number" ? doc.id : undefined;
  const stage = lecture
    ? stages.find((s) => s.ids.includes(lecture))?.subject
    : "语言模型";
  useEffect(() => {
    let frame = 0;
    const body = document.querySelector(".chapter-body");
    const readTargets = () =>
      Array.from(
        body?.querySelectorAll<HTMLElement>(
          ".note-content :is(h2,h3,h4,h5,h6)[id], #checkpoint, #first-fit",
        ) ?? [],
      );
    let targets = readTargets();
    function track() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!targets[0]?.isConnected) targets = readTargets();
        let id = "";
        for (const target of targets) {
          if (target.getBoundingClientRect().top > 88) break;
          id = target.id;
        }
        setActive(id);
        if (progress.current) {
          const range =
            document.documentElement.scrollHeight - window.innerHeight;
          progress.current.style.transform =
            "scaleX(" +
            Math.min(1, Math.max(0, window.scrollY / Math.max(1, range))) +
            ")";
        }
      });
    }
    const resize = new ResizeObserver(track);
    if (body) resize.observe(body);
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
    };
  }, [headings]);
  useEffect(() => {
    const rail = outline.current;
    const link = rail?.querySelector<HTMLElement>("[aria-current]");
    if (!rail || !link) return;
    // Keep the active row visible without scrolling the document.
    const { top, bottom } = link.getBoundingClientRect();
    const box = rail.getBoundingClientRect();
    if (top < box.top) rail.scrollTop += top - box.top - 36;
    else if (bottom > box.bottom) rail.scrollTop += bottom - box.bottom + 36;
  }, [active]);
  const { current, visible, branch } = chapterOutline(headings, active);
  const activeTitle =
    active === "first-fit"
      ? "预测与损失"
      : active === "checkpoint"
        ? "检查理解"
        : current?.title;
  const toc = (id: string, title: string, depth = 2) => {
    const numbered = /^(\d+)\.\s+(.+)$/.exec(title);
    return (
      <a
        key={id}
        href={sectionHref(doc.id, id)}
        onClick={followReadingLink}
        aria-current={id === active ? "location" : undefined}
        className={
          depth > 3
            ? "toc-sub toc-detail"
            : depth === 3
              ? "toc-sub"
              : branch.some((h) => h.id === id)
                ? "toc-parent"
                : ""
        }
      >
        {numbered && <span>{numbered[1].padStart(2, "0")}</span>}
        {numbered?.[2] || title}
      </a>
    );
  };
  return (
    <>
      <div className="reader-bar">
        <HomeworkReadingReturn route={route} />
        <a
          className="reader-path"
          href="#intro"
          aria-label={lecture === 1 ? "课程导论与学习路线" : undefined}
        >
          {lecture === 1 && <span className="long-path">课程导论与</span>}
          学习路线
        </a>
        <span aria-hidden="true" className="reader-divider">
          /
        </span>
        <span className="reader-location">
          {lecture ? `第 ${lecture} 讲` : "补充单元"} / {activeTitle || stage}
        </span>
        <Highlights {...props} />
        <Highlights {...props} kind="proof" />
        {!!lecturePoints(doc.id).length && (
          <Highlights {...props} kind="homework" />
        )}
        <SearchButton key={doc.slug} slug={doc.slug} current={active} />
        <div className="reading-progress" ref={progress} />
      </div>
      <nav className="chapter-toc" aria-label="本讲章节">
        <h2>本讲目录</h2>
        {toc("", "导读")}
        {visible.map((h) => toc(h.id, h.title, h.depth))}
        {lecture === 1 && toc("first-fit", "预测练习")}
        {lecture && toc("checkpoint", "检查理解")}
      </nav>
    </>
  );
}
