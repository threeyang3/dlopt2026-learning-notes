import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { workbooks, exercises } from "../content/homework";
import { course } from "../content/course";
import { noteText } from "../content/note-text";
import { buildHeadingIndex } from "../components/Notes";
import Homework, { ExerciseText } from "../components/Homework";

describe("作业例题", () => {
  it("按原题号索引，所有先读链接都命中相应讲次的标题", () => {
    expect(workbooks.map((w) => w.questions.length)).toEqual([9, 11, 10]);
    expect(new Set(exercises.map((q) => q.href)).size).toBe(30);
    const directory = renderToStaticMarkup(
      <Homework route="homework/readings" />,
    );
    for (const q of exercises) {
      const page = renderToStaticMarkup(<Homework route={q.href.slice(1)} />);
      const beforeHints = page.split("<details>")[0];
      const path = beforeHints.match(
        /<ol class="problem-readings"[^>]*>[\s\S]*?<\/ol>/,
      )?.[0];
      expect(path, q.href).toBeDefined();
      expect(directory, q.href).toContain(path!);
      expect(q.readings.length, q.href).toBeGreaterThan(0);
      expect(new Set(q.readings.map((r) => r.href)).size, q.href).toBe(
        q.readings.length,
      );
      expect(
        Array.from(path!.matchAll(/<a href="([^"]+)"/g), (m) => m[1]),
      ).toEqual(q.readings.map((r) => r.href));
      for (const r of q.readings) {
        const l = course.find((l) => l.id === r.lecture)!;
        const anchor = decodeURIComponent(r.href.split("/").at(-1)!);
        expect(
          buildHeadingIndex(noteText(l.slug)).map((h) => h.id),
          q.href,
        ).toContain(anchor);
      }
    }
  });
  it("每题的分步解答与变式解答都能直接打开相应的讲义小节", () => {
    const sections = new Set(
      course.flatMap((lecture) =>
        buildHeadingIndex(noteText(lecture.slug)).map(
          (heading) => `#lecture/${lecture.id}/${heading.id}`,
        ),
      ),
    );
    for (const q of exercises) {
      for (const answer of [q.solution, q.answer]) {
        const html = renderToStaticMarkup(
          <ExerciseText>{answer}</ExerciseText>,
        );
        const links = Array.from(html.matchAll(/<a href="([^"]+)"/g));
        expect(links.length, q.href).toBeGreaterThan(0);
        for (const [, href] of links) {
          expect(sections, q.href).toContain(decodeURIComponent(href));
        }
      }
    }
  });
  it.each(workbooks)(
    "题面、提示、解答与变式中的所有公式都能渲染 · $title",
    (w) => {
      for (const q of w.questions) {
        for (const text of [
          q.prompt,
          q.hint,
          q.solution,
          q.challenge,
          q.answer,
        ]) {
          const rendered = renderToStaticMarkup(
            <ExerciseText>{text}</ExerciseText>,
          );
          expect(rendered, q.href).not.toContain("katex-error");
          expect(rendered, q.href).not.toContain("$$");
          if (text.includes("$"))
            expect(rendered, q.href).toContain('class="katex"');
          const displays =
            text.split("\n").filter((line) => line.trim() === "$$").length / 2;
          expect(
            rendered.match(/class="katex-display"/g) ?? [],
            q.href,
          ).toHaveLength(displays);
          expect(
            rendered.match(/class="note-equation"/g) ?? [],
            q.href,
          ).toHaveLength(displays);
        }
      }
    },
  );
});
