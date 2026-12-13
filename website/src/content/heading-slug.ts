export function headingSlug(value: string) {
  return (
    value
      .normalize("NFKC")
      .trim()
      .toLowerCase()
      .replace(/[`*_~]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

export interface NoteHeading {
  line: number;
  depth: number;
  title: string;
  id: string;
}

function headingTitle(value: string) {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[ \t]+#+[ \t]*$/, "")
    .replace(/[`*_~]/g, "")
    .trim();
}

// A shared, deterministic heading index is used both for rendered IDs and
// incoming links. Source-line keys avoid mutable counters during React renders.
export function buildHeadingIndex(markdown: string): NoteHeading[] {
  const headings: NoteHeading[] = [];
  const used = new Set<string>();
  const nextSuffix = new Map<string, number>();
  let fence: { marker: string; length: number } | undefined;
  markdown.split(/\r?\n/).forEach((line, index) => {
    const boundary = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (boundary) {
      const marker = boundary[1][0];
      if (!fence) fence = { marker, length: boundary[1].length };
      else if (fence.marker === marker && boundary[1].length >= fence.length)
        fence = undefined;
      return;
    }
    if (fence) return;
    const match = /^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*$/.exec(line);
    if (!match) return;
    const title = headingTitle(match[2]);
    const base = headingSlug(title);
    let ordinal = nextSuffix.get(base) ?? 1;
    let id = ordinal === 1 ? base : `${base}-${ordinal}`;
    while (used.has(id)) {
      ordinal += 1;
      id = `${base}-${ordinal}`;
    }
    used.add(id);
    nextSuffix.set(base, ordinal + 1);
    headings.push({ line: index + 1, depth: match[1].length, title, id });
  });
  return headings;
}
