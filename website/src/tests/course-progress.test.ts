import { afterEach, expect, it, vi } from "vitest";
import { parseProgress, toggleProgress } from "../components/useCourseProgress";

afterEach(() => vi.unstubAllGlobals());

it("损坏的数据不影响续学，只保留课程中的有效讲次", () => {
  for (const raw of [null, "[", "{}", "null", '"123"', "true"])
    expect(parseProgress(raw)).toEqual([]);
  expect(parseProgress('[3, 1, 3, null, 0, -1, 2.5, 999, "2", {}]')).toEqual([
    1, 3,
  ]);
});

it("保存前合并其他标签的增删，同讲重复标记不会反转", () => {
  const setItem = vi.fn();
  vi.stubGlobal("localStorage", { getItem: () => "[2,3]", setItem });
  const current = { done: [1, 2], sessionOnly: false };
  expect(toggleProgress(current, 4).done).toEqual([2, 3, 4]);
  expect(setItem).toHaveBeenCalledWith("dlopt-progress", "[2,3,4]");
  expect(toggleProgress(current, 2).done).toEqual([3]);
  expect(toggleProgress(current, 3).done).toEqual([2, 3]);
  expect(toggleProgress(current, 999)).toBe(current);
});

it("写入失败后保留本次标记，后续操作不再被旧记录覆盖", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => "[2]",
    setItem: () => {
      throw new Error("quota");
    },
  });
  const updated = toggleProgress({ done: [], sessionOnly: false }, 1);
  expect(updated).toEqual({ done: [1, 2], sessionOnly: true });
  expect(toggleProgress(updated, 2)).toEqual({ done: [1], sessionOnly: true });
});

it("读取受限时仍可基于已加载的进度继续学习", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw new Error("denied");
    },
  });
  expect(toggleProgress({ done: [1], sessionOnly: false }, 3)).toEqual({
    done: [1, 3],
    sessionOnly: true,
  });
});
