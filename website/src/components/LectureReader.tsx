import { ProofModeProvider } from "./ProofMode";
import "../styles/reader.css";
import { lazy, memo, Suspense, useEffect, useMemo } from "react";
import { course, lectureTitle } from "../content/course";
import { guides, practiceHref } from "../content/path";
import { buildHeadingIndex } from "../content/heading-slug";
import { noteText } from "../content/note-text";
import supplements from "../content/supplements.json";
import { scheduleAnchorScroll } from "./anchor-scroll";
import { LectureGuide } from "./LectureGuide";
import { Checkpoint } from "./LearningPath";
import { FirstFit } from "./LearningHome";
import { ReaderTools } from "./ReaderTools";
import { Notes, SupplementNotes } from "./Notes";
import { Sources } from "./Sources";
import { SupplementCatalog, SupplementSources } from "./Supplements";
import { followReadingLink } from "./HomeworkReadingReturn";
import { Icon } from "./Navigation";

const LectureHomework = lazy(() =>
  import("./Homework").then((m) => ({ default: m.LectureHomework })),
);

// Changing the active anchor should not reparse KaTeX or replace the headings
// tracked by the table of contents.
const SupplementText = memo(SupplementNotes);
const LectureText = memo(function LectureText({ id }: { id: number }) {
  return (
    <Notes
      id={id}
      afterReading={
        <div className="reading-return">
          <a href={practiceHref(id)} onClick={followReadingLink}>
            动手验证第 {id} 讲 <Icon name="arrow" size={17} />
          </a>
          <p>{guides[id].task}</p>
          <a
            href={"#lecture/" + id + "/checkpoint"}
            onClick={followReadingLink}
          >
            去做检查题
          </a>
        </div>
      }
    />
  );
});

export default function LectureReader({
  route,
  doc,
  anchor,
  done,
  toggle,
}: {
  route: string;
  doc: (typeof course)[number] | (typeof supplements)[number];
  anchor?: string;
  done: number[];
  toggle: (id: number) => void;
}) {
  const headings = useMemo(
    () => buildHeadingIndex(noteText(doc.slug)),
    [doc.slug],
  );
  const lecture = "topics" in doc ? doc : undefined;
  useEffect(() => {
    if (anchor)
      return scheduleAnchorScroll(anchor, () => location.hash === "#" + route);
  }, [anchor, route]);
  return (
    <ProofModeProvider active={anchor}>
      <div className="chapter-layout">
        <ReaderTools route={route} doc={doc} headings={headings} />
        <div className="chapter-body">
          <h1 id={headings[0].id}>
            {lecture ? lectureTitle(lecture) : doc.title}
          </h1>
          {lecture ? (
            <LectureGuide lecture={lecture} />
          ) : (
            <div className="supplement-intro">
              <p>
                先看词元怎样变成向量，再沿着一句话追踪 RNN
                怎样更新记忆。建议在第 7 讲之前阅读。
              </p>
              <a href={"#" + doc.lab}>
                打开语言模型实验室 <Icon name="arrow" size={16} />
              </a>
            </div>
          )}
          {lecture ? (
            <>
              <LectureText id={lecture.id} />
              {lecture.id === 1 && <FirstFit />}
              <Checkpoint lecture={lecture} done={done} toggle={toggle} />
              {lecture.id >= 2 && lecture.id <= 6 && (
                <Suspense fallback={null}>
                  <LectureHomework lecture={lecture.id} />
                </Suspense>
              )}
              {(lecture.id === 1 || lecture.id === 7) && <SupplementCatalog />}
              {lecture.id === 1 && (
                <p>
                  想预览模型内部的加权计算，可进入
                  <a href="#attention">关联实验：Attention</a>。第 7
                  讲会逐步介绍它。
                </p>
              )}
              <Sources ids={[lecture.id]} />
            </>
          ) : (
            <>
              <SupplementText id={String(doc.id)} />
              <p>
                <a href="#lecture/7">补充阅读后进入第 7 讲</a>
              </p>
              <SupplementSources id={String(doc.id)} />
            </>
          )}
        </div>
      </div>
    </ProofModeProvider>
  );
}
