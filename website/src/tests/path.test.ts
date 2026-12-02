import { describe, expect, it } from "vitest";
import { course } from "../content/course";
import { noteText } from "../content/note-text";
import { guides, stages, nextLesson, practiceHref } from "../content/path";
import { buildHeadingIndex, headingSlug } from "../components/Notes";
import supplements from "../content/supplements.json";

describe("入门路线", () => {
  it("每一讲都出现在先修之后，指定精读链接命中原文标题", () => {
    const order = stages.flatMap((s) => s.ids);
    expect(order).toEqual(course.map((l) => l.id));
    expect(Object.keys(guides).map(Number)).toEqual(order);
    for (const l of course) {
      expect(
        l.prerequisites.every((id) => order.indexOf(id) < order.indexOf(l.id)),
      ).toBe(true);
      expect(buildHeadingIndex(noteText(l.slug)).map((h) => h.title)).toContain(
        "自测",
      );
      const g = guides[l.id],
        section = g.reading + ". " + l.topics[g.reading - 1];
      expect(buildHeadingIndex(noteText(l.slug))).toContainEqual(
        expect.objectContaining({ title: section, id: headingSlug(section) }),
      );
    }
    for (const s of supplements)
      expect(noteText(s.slug)).toContain(s.title.split("：")[0]);
    expect(noteText("README")).toBe("");
  });
  it("按第一个未掌握的讲次续学，共用实验保留来源讲次", () => {
    expect(nextLesson([])?.id).toBe(1);
    expect(nextLesson([3, 1, 6])?.id).toBe(2);
    expect(nextLesson(course.map((l) => l.id))).toBeUndefined();
    expect(practiceHref(1)).toBe("#lecture/1/first-fit");
    expect(practiceHref(4)).not.toBe(practiceHref(6));
  });
});
