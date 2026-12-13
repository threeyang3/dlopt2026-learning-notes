import {
  createElement,
  isValidElement,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ProofWalkthrough } from "./ProofWalkthrough";
import { HomeworkFocus } from "./HomeworkFocus";
import { sectionPoints } from "../content/homework-focus";
import { readingLayout } from "../content/reading-layout";
import { followReadingLink } from "./HomeworkReadingReturn";
import { Icon } from "./Navigation";
import { noteMathSpan } from "./NoteMath";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import { mathOptions } from "../security/math-options";
import { noteText } from "../content/note-text";
import { course, resource } from "../content/course";
import { guides } from "../content/path";
import supplements from "../content/supplements.json";

import { buildHeadingIndex, headingSlug } from "../content/heading-slug";
export { buildHeadingIndex, headingSlug };

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

function nodeText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  if (Array.isArray(value)) return value.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(value))
    return nodeText(value.props.children);
  return "";
}

function decodeFragment(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function documentHref(slug: string, anchor?: string) {
  const lecture = course.find((entry) => entry.slug === slug);
  const supplement = supplements.find((entry) => entry.slug === slug);
  const base = lecture
    ? "#lecture/" + lecture.id
    : supplement
      ? "#supplement/" + supplement.id
      : undefined;
  if (!base) return undefined;
  if (!anchor) return base;
  const name = decodeFragment(anchor).trim();
  const headings = buildHeadingIndex(noteText(slug));
  const idForTitle = headings.find((entry) => entry.title === name)?.id;
  const idForExistingSlug = headings.find((entry) => entry.id === name)?.id;
  const idForSlug = headings.find(
    (entry) => headingSlug(entry.title) === headingSlug(name),
  )?.id;
  return (
    base +
    "/" +
    encodeURIComponent(
      idForTitle ?? idForExistingSlug ?? idForSlug ?? headingSlug(name),
    )
  );
}
function lectureHref(id: number, anchor?: string) {
  const lecture = course.find((entry) => entry.id === id);
  return lecture ? documentHref(lecture.slug, anchor) : undefined;
}

function headingRenderer(tag: HeadingTag, byLine: Map<number, string>) {
  return ({
    children,
    node,
    ...props
  }: HTMLAttributes<HTMLHeadingElement> & {
    children?: ReactNode;
    node?: { position?: { start?: { line?: number } } };
  }) =>
    createElement(
      tag,
      {
        ...props,
        id:
          byLine.get(node?.position?.start?.line ?? -1) ??
          headingSlug(nodeText(children)),
      },
      children,
    );
}

export function Notes({
  id,
  afterReading,
}: {
  id: number;
  afterReading?: ReactNode;
}) {
  const lecture = course.find((l) => l.id === id)!;
  return (
    <NoteDocument
      slug={lecture.slug}
      lectureId={id}
      afterReading={afterReading}
    />
  );
}
export function SupplementNotes({ id }: { id: string }) {
  const entry = supplements.find((s) => s.id === id);
  return entry ? <NoteDocument slug={entry.slug} /> : null;
}
function NoteDocument({
  slug,
  lectureId,
  afterReading,
}: {
  slug: string;
  lectureId?: number;
  afterReading?: ReactNode;
}) {
  const text = noteText(slug).replace(
    /\[\[([^\]|#]+)(?:#([^\]|]+))?(?:\|([^\]]+))?\]\]/g,
    (_, name, anchor, label) => {
      const target =
        documentHref(name, anchor) ??
        name + ".md" + (anchor ? "#" + encodeURIComponent(anchor) : "");
      const display =
        course.find((l) => l.slug === name)?.title ??
        supplements.find((l) => l.slug === name)?.title;
      return `[${label || anchor || display || name}](${target})`;
    },
  );
  const headings = buildHeadingIndex(text);
  const byLine = new Map(headings.map((h) => [h.line, h.id]));
  const renderHeading = (tag: HeadingTag) => headingRenderer(tag, byLine);
  const layout = readingLayout(
    headings,
    lectureId ?? 0,
    lectureId ? guides[lectureId].reading : undefined,
  );
  return (
    <article className="note-content chapter-notes">
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        skipHtml
        rehypePlugins={[layout, [rehypeKatex, mathOptions]]}
        components={{
          span: noteMathSpan,
          section: ({ node, children, className }) => (
            <section className={className}>
              {children}
              {node?.properties["data-primary"] && afterReading}
            </section>
          ),
          div: ({ node, children, ...props }) => {
            const title = String(node?.properties["data-title"] ?? "");
            const anchor = node?.properties["data-focus"];
            const focus = anchor
              ? sectionPoints(lectureId ?? 0, String(anchor))
              : undefined;
            if (props.className === "homework-slot" && focus)
              return <HomeworkFocus items={focus} />;
            if (props.className === "proof-walkthrough")
              return (
                <ProofWalkthrough key={title} question={title} focus={focus}>
                  {children}
                </ProofWalkthrough>
              );
            if (props.className === "step-body")
              return (
                <>
                  <div className="step-title">{title}</div>
                  <div className="step-narrative">{children}</div>
                </>
              );
            return props.className === "section-point" ? (
              <div className="section-point">
                <Icon name="bulb" size={19} />
                <span>{children}</span>
              </div>
            ) : (
              <div {...props}>{children}</div>
            );
          },
          h2: renderHeading("h2"),
          h3: renderHeading("h3"),
          h4: renderHeading("h4"),
          h5: renderHeading("h5"),
          h6: renderHeading("h6"),
          a: ({ href, children }) => (
            <a
              href={resolveNoteHref(href, lectureId, slug)}
              onClick={followReadingLink}
            >
              {children}
            </a>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </article>
  );
}

export function resolveNoteHref(
  href?: string,
  currentLectureId?: number,
  currentSlug?: string,
) {
  if (!href) return undefined;
  if (/^(https?:|mailto:|#lecture\/|#supplement\/)/.test(href)) return href;

  const hashIndex = href.indexOf("#");
  const clean = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const fragment =
    hashIndex >= 0 ? decodeFragment(href.slice(hashIndex + 1)) : "";

  if (!clean && currentLectureId && fragment)
    return lectureHref(currentLectureId, fragment);

  if (!clean && currentSlug && fragment)
    return documentHref(currentSlug, fragment);
  const document = [...course, ...supplements].find(
    (l) => clean === l.slug + ".md" || clean.endsWith("/" + l.slug + ".md"),
  );
  if (document) return documentHref(document.slug, fragment || undefined);

  const path = new URL(href, "https://course.invalid/notes/current.md");
  return resource(path.pathname.slice(1)) + path.hash;
}
