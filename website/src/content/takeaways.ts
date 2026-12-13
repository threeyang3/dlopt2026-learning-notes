import type { NoteHeading } from "./heading-slug";
import { earlyTakeaways } from "./takeaways-early";
import { middleTakeaways } from "./takeaways-middle";
import { lateTakeaways } from "./takeaways-late";

// The language-model supplement has its own outline and is not a 15th lecture.
const points: Record<number, string[]> = {
  ...earlyTakeaways,
  ...middleTakeaways,
  ...lateTakeaways,
};

export function takeaway(lecture: number | string, heading: NoteHeading) {
  if (heading.depth !== 2) return;
  const match = /^(\d+)\.\s/.exec(heading.title);
  if (!match) return;
  const key = lecture === "language-models" ? 0 : Number(lecture);
  return points[key]?.[Number(match[1]) - 1];
}
