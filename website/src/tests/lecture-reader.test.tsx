import { proofId } from "../components/ProofMode";
import { proofFigures } from "../components/ProofFigures";
import { traces } from "../content/traces";
import { groupDerivations } from "../content/derivations";
import type { Element } from "hast";
import { chapterOutline } from "../components/ReaderTools";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { course } from "../content/course";
import supplements from "../content/supplements.json";
import { noteText } from "../content/note-text";
import { buildHeadingIndex } from "../content/heading-slug";
import { keyFormulas } from "../content/reading-layout";
import { takeaway } from "../content/takeaways";
import { Notes, SupplementNotes } from "../components/Notes";
import { LectureGuide } from "../components/LectureGuide";
import { searchCourse } from "../content/search";
import { exercises } from "../content/homework";
import { lecturePoints, sectionPoints } from "../content/homework-focus";
import { HomeworkFocus } from "../components/HomeworkFocus";

describe("讲义阅读层级", () => {
  for (const doc of [...course, ...supplements]) {
    it(doc.title + " 的提要、标题与原文逐节对齐", () => {
      const headings = buildHeadingIndex(noteText(doc.slug));
      const sections = headings.filter(
        (h) => h.depth === 2 && /^\d+\. /.test(h.title),
      );
      const lecture = typeof doc.id === "number";
      const number = typeof doc.id === "number" ? doc.id : 0;
      const html = renderToStaticMarkup(
        typeof doc.id === "number" ? (
          <Notes id={doc.id} afterReading={<div className="after-lesson" />} />
        ) : (
          <SupplementNotes id={doc.id} />
        ),
      );
      expect(
        [...html.matchAll(/<h[2-6] id="([^"]+)"/g)].map((m) => m[1]),
      ).toEqual(headings.filter((h) => h.depth > 1).map((h) => h.id));
      expect([...html.matchAll(/class="section-point"/g)]).toHaveLength(
        sections.length,
      );
      for (const h of sections) {
        const point = takeaway(doc.id, h);
        expect(point, h.title).toBeTruthy();
        expect(html).toContain(point);
        expect(
          searchCourse(point!, doc.slug).some((r) =>
            r.href.endsWith("/" + encodeURIComponent(h.id)),
          ),
          h.title,
        ).toBe(true);
      }
      expect(
        [...html.matchAll(/<figcaption class="formula-label">([^<]+)</g)].map(
          (m) => m[1],
        ),
      ).toEqual(keyFormulas[number].map((pair) => pair[1]));
      expect([...html.matchAll(/class="after-lesson"/g)]).toHaveLength(
        lecture ? 1 : 0,
      );
      expect(html.match(/<details class="worked-example">/g)).toHaveLength(1);
      expect(html.match(/<li class="example-step">/g)).toHaveLength(2);
      expect(html).not.toContain("katex-error");
      const source = noteText(doc.slug);
      const prompts = [...source.matchAll(/^\*\*推导 · (.+?)\*\*$/gm)].map(
        (m) => m[1],
      );
      const titles = [...source.matchAll(/^\*\*第 \d+ 步 · (.+?)\*\*$/gm)].map(
        (m) => m[1],
      );
      expect(prompts.length).toBeGreaterThan(0);
      expect(html.match(/class="proof-walkthrough"/g)).toHaveLength(
        prompts.length,
      );
      expect(html.match(/class="step-example"/g)).toHaveLength(prompts.length);
      expect(html.match(/class="trace-setup"/g)).toHaveLength(prompts.length);
      expect(html.match(/class="trace-result"/g)).toHaveLength(titles.length);
      expect(html).toContain('class="trace-options"');
      expect(
        [...html.matchAll(/class="step-title">([^<]+)</g)].map((m) => m[1]),
      ).toEqual(titles);
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size).toBe(ids.length);
      const points = lecturePoints(doc.id);
      expect(ids.filter((id) => /^hw\d+-\d+$/.test(id)).sort()).toEqual(
        points.map((p) => p.id).sort(),
      );
      for (const p of points) {
        for (const reading of p.q.readings.filter(
          (r) => r.lecture === number && r.anchor !== p.primary,
        )) {
          const part = html
            .slice(html.indexOf(`id="${reading.anchor}"`))
            .split(/<h[2-6] /, 1)[0];
          expect(part.includes(`href="${p.href}"`), reading.task).toBe(true);
        }
        const start = html.indexOf(`id="${p.primary}"`);
        expect(start).toBeGreaterThan(0);
        const passage = html.slice(start).split(/<h[2-6] /, 1)[0];
        expect(passage.includes(`id="${p.id}"`), p.label).toBe(true);
        if (p.step) {
          expect(p.application, p.label).toBeTruthy();
          const proof =
            /class="proof-walkthrough"/.test(passage) &&
            passage.match(/id="(proof-[^"]+)"/)?.[1];
          expect(proof, p.label).toBeTruthy();
          const line = passage
            .split(`id="${proof}-${p.step}"`)[1]
            ?.split("</li>")[0];
          expect(line?.includes(`href="${p.href}"`), p.label).toBe(true);
        }
      }
      if (number === 3) {
        expect(html).toContain('href="#homework/3/6"');
        expect(html).toContain("加权柯西–施瓦茨不等式");
      }
      for (const prompt of prompts) {
        expect(ids).toContain(proofId(prompt));
        const steps = ids.filter((id) => id.startsWith(proofId(prompt) + "-"));
        expect(steps.length).toBeGreaterThanOrEqual(2);
        expect(traces[prompt]?.steps, prompt).toHaveLength(steps.length);
        expect(steps).toEqual(
          steps.map((_, i) => proofId(prompt) + "-" + (i + 1)),
        );
        const figure = proofFigures[prompt];
        if (figure) expect(html.includes(figure.caption)).toBe(true);
      }
      expect(html).toContain('class="proof-figure"');
    });
  }
  it("每道作业在每个涉及的讲次都有一处重点，先读小节与题号双向对应", () => {
    const points = course.flatMap((doc) => lecturePoints(doc.id));
    expect(exercises).toHaveLength(30);
    expect([2, 3, 4, 5, 6].map((id) => lecturePoints(id).length)).toEqual([
      9, 9, 8, 7, 5,
    ]);
    expect(points).toHaveLength(38);
    expect(points.filter((p) => p.step)).toHaveLength(24);
    for (const q of exercises) {
      const guides = points.filter((p) => p.q === q);
      expect(guides.map((p) => p.lecture).sort()).toEqual(
        [...new Set(q.readings.map((r) => r.lecture))].sort(),
      );
      for (const r of q.readings) {
        const item = sectionPoints(r.lecture, r.anchor)?.find(
          (i) => i.point.q === q,
        );
        expect(item?.task, q.href).toBe(r.task);
        expect(item?.main).toBe(r.anchor === item?.point.primary);
        if (!item?.main) continue;
        const html = renderToStaticMarkup(
          <HomeworkFocus items={[item]} proof="proof-example" />,
        );
        for (const label of ["必须掌握", "解题关键", "易错点", q.href, q.title])
          expect(html).toContain(label);
        expect(html).not.toContain("katex-error");
        for (const related of guides.filter((p) => p.lecture !== r.lecture))
          expect(html).toContain(`href="${related.href}"`);
        if (item.point.step)
          expect(html).toContain(
            `href="#lecture/${r.lecture}/proof-example-${item.point.step}"`,
          );
      }
    }
  });
  it("所有插图均附在对应推导里", () => {
    const prompts = [...course, ...supplements].flatMap((doc) =>
      [...noteText(doc.slug).matchAll(/^\*\*推导 · (.+?)\*\*$/gm)].map(
        (m) => m[1],
      ),
    );
    expect(Object.keys(traces).sort()).toEqual([...prompts].sort());
    expect(
      Object.keys(proofFigures).filter((key) => !prompts.includes(key)),
    ).toEqual([]);
  });
  it("推导缺步骤或跨标题时回退到完整原文", () => {
    const text = (value: string): Element => ({
      type: "element",
      tagName: "p",
      properties: {},
      children: [
        {
          type: "element",
          tagName: "strong",
          properties: {},
          children: [{ type: "text", value }],
        },
      ],
    });
    const start = [
      text("推导 · 怎样配方？"),
      text("第 1 步 · 展开"),
      text("展开式"),
    ];
    for (const node of [
      text("第 3 步 · 整理"),
      { ...text("新段"), tagName: "h3" },
    ]) {
      const nodes = [...start, node, text("结论"), text("算例")];
      expect(groupDerivations(nodes)).toEqual(nodes);
    }
  });

  it("侧栏只展开当前推导分支，并保留其他主节", () => {
    const headings = buildHeadingIndex(noteText(course[1].slug));
    const sections = headings.filter((h) => h.depth === 2);
    const root = chapterOutline(headings, "");
    expect(root.visible).toEqual(sections);
    const derivation = headings.find(
      (h) => h.title === "残差和标量复合函数怎样求导",
    )!;
    const sub = headings.find(
      (h) => h.title === "标量复合损失的一阶与二阶导数",
    )!;
    for (const h of [derivation, sub]) {
      const { visible, current } = chapterOutline(headings, h.id);
      expect(current).toEqual(h);
      expect(visible.filter((t) => t.depth > 2)).toEqual([derivation, sub]);
      expect(visible.filter((t) => t.depth === 2)).toEqual(sections);
    }
  });

  it("每讲都有可以比较的两种图示和读、练、查三个入口", () => {
    for (const lecture of course) {
      const html = renderToStaticMarkup(<LectureGuide lecture={lecture} />);
      expect(html.match(/aria-pressed=/g)).toHaveLength(2);
      expect(html).toContain('viewBox="0 0 276 118"');
      expect(html).toContain("先读 · ");
      expect(html).toContain("动手 · ");
      expect(html).toContain("#lecture/" + lecture.id + "/checkpoint");
    }
  });
});
