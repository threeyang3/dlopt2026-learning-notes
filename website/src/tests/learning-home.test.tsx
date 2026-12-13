import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LearningHome } from "../components/LearningHome";
import { LabDirectory } from "../components/Navigation";
import { course, labNames } from "../content/course";
import { exercises } from "../content/homework";

const all = course.map((lecture) => lecture.id);

function links(html: string) {
  return Array.from(
    html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g),
    ([, href, body]) => ({ href, text: body.replace(/<[^>]+>/g, "").trim() }),
  );
}

it.each([
  { done: [], text: "从第 1 讲开始", href: "#lecture/1" },
  { done: [3, 1, 6], text: "继续第 2 讲", href: "#lecture/2" },
  { done: all, text: "进入结课练习", href: "#review" },
])("首页按掌握进度引导到 $text", ({ done, text, href }) => {
  const home = links(renderToStaticMarkup(<LearningHome done={done} />));
  expect(home.filter((link) => link.text === text)).toEqual([{ text, href }]);
});

it("首页大纲按顺序保留全部 14 讲，讲名与目标讲次一致", () => {
  const home = links(renderToStaticMarkup(<LearningHome done={all} />));
  const lectures = home.filter((link) => link.href.startsWith("#lecture/"));
  expect(lectures).toHaveLength(14);
  expect(lectures.map((link) => link.href)).toEqual(
    all.map((id) => "#lecture/" + id),
  );
  course.forEach(({ title }, i) => {
    expect(lectures[i].text).toContain(
      title.replace(/^第\s*\d+\s*讲[：:]\s*/, ""),
    );
  });
  expect(home.some((link) => link.href === "#labs")).toBe(true);
});

it("首页课程、实验和习题统计指向各自的目录", () => {
  const home = links(renderToStaticMarkup(<LearningHome done={[]} />));
  expect(home).toEqual(
    expect.arrayContaining([
      { href: "#map", text: course.length + " 讲课程" },
      { href: "#labs", text: Object.keys(labNames).length + " 个实验" },
      { href: "#homework", text: exercises.length + " 道习题" },
    ]),
  );
});

it("实验目录分三组，每个实验恰好出现一次", () => {
  const html = renderToStaticMarkup(<LabDirectory />);
  const groups = Array.from(
    html.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/g),
    ([, body]) => links(body),
  );
  expect(groups).toHaveLength(3);
  for (const group of groups) expect(group.length).toBeGreaterThan(0);
  const labs = groups.flat();
  expect(labs.map(({ href }) => href).sort()).toEqual(
    Object.keys(labNames)
      .map((key) => "#" + key)
      .sort(),
  );
  for (const { href, text } of labs)
    expect(text).toContain(labNames[href.slice(1)]);
});
