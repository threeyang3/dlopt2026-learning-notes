import { course, labNames } from "./course";
import { buildHeadingIndex } from "./heading-slug";
import { exercises } from "./homework";
import { modules } from "./modules";
import { takeaway } from "./takeaways";
import { noteText } from "./note-text";
import supplements from "./supplements.json";

export type SearchKind = "讲义" | "习题" | "实验";
type Entry = {
  kind: SearchKind;
  label: string;
  title: string;
  href: string;
  text: string;
  slug?: string;
  depth?: number;
  aliases?: string;
};

// Keep snippets in prose. A fragment of a TeX equation or a raw link target
// can look like a different mathematical claim when cut at the match.
function prose(text: string) {
  return text
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g, "…")
    .replace(
      /\[\[([^\]|#]+)(?:#([^\]|]+))?(?:\|([^\]]+))?\]\]/g,
      (_, target, section, label) =>
        label ||
        section ||
        course.find((l) => l.slug === target)?.title ||
        "相关笔记",
    )
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/-{3,}/g, " ")
    .replace(/[*`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function noteEntries(
  doc: (typeof course)[number] | (typeof supplements)[number],
): Entry[] {
  const lecture = typeof doc.id === "number";
  const root = lecture ? "#lecture/" + doc.id : "#supplement/" + doc.id;
  const label = lecture ? "第 " + doc.id + " 讲" : "补充笔记";
  const text = noteText(doc.slug);
  const lines = text.split(/\r?\n/);
  const headings = buildHeadingIndex(text);
  return headings.map(({ line, title, id, depth }, i) => ({
    kind: "讲义",
    slug: doc.slug,
    label,
    title: title.replace(/^第\s*\d+\s*讲[：:]\s*/, ""),
    href: i === 0 ? root : root + "/" + encodeURIComponent(id),
    depth,
    text:
      i === 0
        ? ""
        : (takeaway(doc.id, headings[i]) ?? "") +
          " " +
          prose(
            lines
              .slice(line, (headings[i + 1]?.line ?? lines.length + 1) - 1)
              .join("\n"),
          ),
  }));
}

const entries: Entry[] = [
  ...[...course, ...supplements].flatMap(noteEntries),
  ...exercises.map((q): Entry => ({
    kind: "习题",
    title: q.title,
    label: `HW${q.book} 第 ${q.number} 题`,
    href: q.href,
    text: prose([q.prompt, ...q.readings.map((r) => r.task)].join(" ")),
  })),
  ...Object.entries(labNames).map(([key, title]): Entry => ({
    kind: "实验",
    label: "实验",
    title,
    href: "#" + key,
    aliases: key === "flash" ? "FlashAttention" : key,
    text: modules[key].goal + modules[key].experiment,
  })),
];

const normalize = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const index = entries.map((entry) => ({
  entry,
  title: normalize(entry.title),
  label: normalize(entry.label),
  body: normalize(entry.text),
  aliases: normalize(entry.aliases ?? ""),
}));

function snippet(text: string, pos: number, length: number) {
  // Map offsets from the compact index back to the original spaced prose.
  let offset = 0,
    count = 0;
  while (count < pos && offset < text.length) {
    count += normalize(text[offset++]).length;
  }
  const start = Math.max(0, offset - 18);
  const end = offset + length + 36;
  return (
    (start ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "")
  );
}

const synonyms = [
  ["反向传播", "反传"],
  ["奇异值分解", "svd"],
  ["注意力", "attention"],
  ["kv缓存", "kvcache"],
];

function queryTerms(query: string) {
  const q = query
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/第\s*(\d+)\s*讲/g, "第$1讲")
    .replace(/kv\s+(cache|缓存)/g, "kv$1");
  const question =
    /^(?:hw|作业)\s*([1-3])(?:[\s./·-]*(?:第\s*)?(\d+)\s*题?)?$/.exec(q);
  if (question)
    return [
      [
        "hw" +
          question[1] +
          (question[2] ? "第" + Number(question[2]) + "题" : ""),
      ],
    ];
  return q
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => {
      const aliases = synonyms.find((group) => group.includes(term)) ?? [];
      return [term, ...aliases.filter((alias) => alias !== term)];
    });
}

// Prefer the actual section to a lecture whose title also mentions the term.
// Only return the brief prose surrounding a hit, never an exercise solution.
export function searchCourse(query: string, currentSlug?: string) {
  const terms = queryTerms(query);
  const matches = [];
  for (const { entry, title, label, body, aliases } of index) {
    if (
      entry.depth &&
      entry.depth > 1 &&
      !terms.length &&
      entry.slug !== currentSlug
    )
      continue;
    let score = 0;
    let excerpt = "";
    const matched = terms.every((group) => {
      const heading = group.find((term) => title.includes(term));
      if (heading) score += title === heading ? 12 : entry.depth === 1 ? 6 : 8;
      else if (group.includes(aliases)) score += 7;
      else if (label.includes(group[0])) score += 5;
      else {
        const hit = group.find((term) => body.includes(term));
        if (!hit) return false;
        excerpt ||= snippet(entry.text, body.indexOf(hit), hit.length);
        score += 1;
      }
      return true;
    });
    if (matched) matches.push({ ...entry, score, snippet: excerpt });
  }
  return matches.sort((a, b) => b.score - a.score);
}
