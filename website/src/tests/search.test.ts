import { describe, expect, it } from "vitest";
import { course, labNames } from "../content/course";
import { exercises } from "../content/homework";
import { buildHeadingIndex } from "../content/heading-slug";
import { noteText } from "../content/note-text";
import { searchCourse } from "../content/search";
import supplements from "../content/supplements.json";

const urls = (query: string) =>
  searchCourse(query).map((hit) => decodeURIComponent(hit.href));

describe("课程搜索和本讲目录", () => {
  it("空查询只列入口，打开本讲时按笔记顺序列出全部真实标题", () => {
    const roots = searchCourse("");
    expect(roots.filter((m) => m.kind === "讲义")).toHaveLength(
      course.length + supplements.length,
    );
    expect(roots.filter((m) => m.kind === "习题").map((m) => m.href)).toEqual(
      exercises.map((q) => q.href),
    );
    expect(roots.filter((m) => m.kind === "实验").map((m) => m.href)).toEqual(
      Object.keys(labNames).map((key) => "#" + key),
    );
    for (const doc of [...course, ...supplements]) {
      const base =
        typeof doc.id === "number"
          ? "#lecture/" + doc.id
          : "#supplement/" + doc.id;
      const hits = searchCourse("", doc.slug).filter(
        (h) => h.slug === doc.slug,
      );
      const headings = buildHeadingIndex(noteText(doc.slug));
      expect(hits.map((h) => decodeURIComponent(h.href))).toEqual(
        headings.map(({ id }, i) => (i === 0 ? base : base + "/" + id)),
      );
      expect(new Set(hits.map((h) => h.href)).size).toEqual(headings.length);
    }
  });

  it("全角、多种题号格式和原题清单逐题命中，区分 1 与 11", () => {
    for (const q of exercises) {
      expect(urls("HW" + q.book + " " + q.number)).toEqual([q.href]);
      expect(urls("作业 " + q.book + " 第 " + q.number + " 题")).toEqual([
        q.href,
      ]);
    }
    expect(urls("ＨＷ２／１１")).toEqual(["#homework/2/11"]);
    expect(urls("hw2")).toHaveLength(11);
    expect(urls("hw2 12")).toEqual([]);
  });

  it("标点保留、同名标题与补充笔记的深链可区分", () => {
    expect(urls("lora")[0]).toBe("#lecture/14/lora");
    expect(urls("ＬｏＲＡ＋")[0]).toBe("#lecture/14/lora-2");
    expect(urls("RNN 共享参数")[0]).toMatch(
      /^#supplement\/language-models\/4-rnn/,
    );
    expect(urls("第 5 讲 Hessian")[0]).toBe(
      "#lecture/5/用任意方向检验-hessian",
    );
    expect(urls("FlashAttention")[0]).toMatch(/^#lecture\/8\/3-flashattention/);
    expect(urls("FlashAttention")).toContain("#flash");
    expect(urls("[]+$*?")).toEqual([]);
  });

  it("检索题目与先读任务，隐藏提示和解答内容", () => {
    expect(urls("反向传播")).toContain("#homework/2/11");
    expect(urls("缓存输入与激活")).toContain("#homework/2/11");
    expect(urls("逐元素作用且在计算点可导")).toContain("#homework/2/11");
    for (const term of ["先画两条分支", "逐元素乘积，激活函数在所考察点可导"]) {
      expect(
        searchCourse(term).filter((hit) => hit.kind === "习题"),
      ).toHaveLength(0);
    }
  });

  it("跨讲义、实验检索别名，正文命中不显示截断的公式", () => {
    expect(urls("奇异值分解")).toContain("#linear");
    expect(urls("KV缓存")).toContain("#inference");
    const cache = searchCourse("KV Cache");
    expect(
      cache.find((hit) => hit.label === "第 14 讲" && hit.title === "学习目标")
        ?.snippet,
    ).toContain("KV Cache");
    expect(cache.some((hit) => hit.snippet.includes("Lecture-"))).toBe(false);
    expect(urls("注意力")).toContain("#attention");
    const hits = searchCourse("Lipschitz").filter((h) => h.snippet);
    expect(hits.length).toBeGreaterThan(0);
    hits.forEach((h) => expect(h.snippet).not.toMatch(/[$\\]/));
  });
});
