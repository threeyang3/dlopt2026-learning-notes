import { useEffect, useState } from "react";
import { course } from "../content/course";

const key = "dlopt-progress";
const ids = course.map((lecture) => lecture.id);
type Progress = { done: number[]; sessionOnly: boolean };

export function parseProgress(raw: string | null): number[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(data) ? ids.filter((id) => data.includes(id)) : [];
  } catch {
    return [];
  }
}

function readProgress(fallback: number[] = []): Progress {
  try {
    return {
      done: parseProgress(localStorage.getItem(key)),
      sessionOnly: false,
    };
  } catch {
    return { done: fallback, sessionOnly: true };
  }
}

export function toggleProgress(current: Progress, id: number): Progress {
  if (!ids.includes(id)) return current;
  // Apply the user's intended checkbox state to the latest marks from other tabs.
  const latest = current.sessionOnly ? current : readProgress(current.done);
  const done = ids.filter((n) =>
    n === id ? !current.done.includes(n) : latest.done.includes(n),
  );
  if (!latest.sessionOnly) {
    try {
      localStorage.setItem(key, JSON.stringify(done));
      return { done, sessionOnly: false };
    } catch {
      // A read can succeed even when the browser disallows writes.
    }
  }
  return { done, sessionOnly: true };
}

export function useCourseProgress() {
  const [progress, setProgress] = useState(() => readProgress());
  useEffect(() => {
    if (progress.sessionOnly) return;
    function sync(event: StorageEvent) {
      // A null key means clear(). Re-read rather than replay a stale event.
      if (event.key === key || event.key === null)
        setProgress(readProgress(progress.done));
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [progress]);

  function toggle(id: number) {
    setProgress(toggleProgress(progress, id));
  }
  return { ...progress, toggle };
}
