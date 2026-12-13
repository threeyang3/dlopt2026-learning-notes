import { test, expect } from "@playwright/test";

test("从讲义返回后重新做题，刷新和后退都保持解答收起", async ({ page }) => {
  await page.goto("./#homework/1/6");
  await page.getByText("分步解答", { exact: true }).click();
  const reading = page.getByRole("link", { name: "残差的平方展开" });
  await reading.click();
  await page.getByRole("button", { name: /返回 HW1 第 6 题/ }).click();
  await expect(reading).toBeFocused();
  await page.getByRole("button", { name: "收起提示和解答，重新做题" }).click();
  const problem = page.locator(".workbook-problem");
  await expect(problem.locator("h1")).toBeFocused();
  await page.reload();
  await expect(problem.locator("h1")).toHaveText(
    "从残差的微分得到最小二乘梯度",
  );
  await expect(problem.locator("details[open]")).toHaveCount(0);
  await page.getByRole("link", { name: /下一题/ }).click();
  await expect(page).toHaveURL(/#homework\/1\/7$/);
  await page.goBack();
  await expect(problem.locator("h1")).toHaveText(
    "从残差的微分得到最小二乘梯度",
  );
  await expect(problem.locator("details[open]")).toHaveCount(0);
});

test("自测标记跨刷新保留，复习后可移出清单", async ({ page }) => {
  await page.goto("./#homework");
  const queue = page.getByRole("region", { name: "我的复习清单" });
  await expect(queue).toContainText("待复习 0 题");
  await page.locator('.workbook-index a[href="#homework/1/6"]').click();
  await page.getByText("分步解答", { exact: true }).click();
  const check = page.getByRole("region", { name: "本题自测" });
  await expect(check.getByRole("status")).toHaveText("尚未自评。");
  await check.getByRole("button", { name: "还需复习" }).click();
  await check.getByRole("button", { name: "收起提示和解答，重新做题" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.locator(".workbook-problem details[open]")).toHaveCount(0);
  await expect(check.getByRole("button", { name: "还需复习" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await check.getByRole("link").click();
  await page.reload();
  await expect(queue).toContainText("待复习 1 题");
  await queue.getByRole("link", { name: /HW1 · 第 6 题/ }).click();
  await expect(check.getByRole("button", { name: "还需复习" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await check.getByRole("button", { name: "能独立解出" }).click();
  await check.getByRole("link").click();
  await expect(queue).toContainText("待复习 0 题 · 能独立解出 1 题");
  await page.locator('.workbook-index a[href="#homework/1/6"]').click();
  await check.getByRole("button", { name: "清除标记" }).click();
  await expect(check.getByRole("status")).toHaveText("尚未自评。");
});
