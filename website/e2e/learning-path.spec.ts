import { test, expect } from "@playwright/test";

test("从首页操作预测、精读、检查理解并续学", async ({ page }) => {
  await page.goto("./#home");
  await page
    .getByRole("slider", { name: "模型预测值 w", exact: true })
    .fill("2");
  await expect(page.locator(".fit-result strong")).toHaveText("0");
  await page.getByRole("link", { name: "从第 1 讲开始" }).click();
  await page.getByRole("link", { name: "先读 · 从分类器到训练目标" }).click();
  await expect
    .poll(() =>
      page
        .locator(".note-content h2")
        .filter({ hasText: "1. 从分类器到训练目标" })
        .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
    )
    .toBeLessThan(100);
  await page.getByRole("link", { name: "动手验证第 1 讲" }).click();
  await expect(page).toHaveURL(/first-fit$/);
  await page.getByRole("link", { name: "检查理解 · 回答本讲问题" }).click();
  await page.getByText("对照参考解答", { exact: true }).click();
  await expect(page.locator("#checkpoint details")).toContainText("都是 0.5");
  await page.getByRole("button", { name: "标记已掌握" }).click();
  await page.goto("./#home");
  await page.reload();
  await expect(page.getByRole("link", { name: "继续第 2 讲" })).toHaveAttribute(
    "href",
    "#lecture/2",
  );
});

test("共用实验在刷新后返回自己的检查题，第 14 讲衔接结课练习", async ({
  page,
}) => {
  for (const id of [4, 6, 14]) {
    await page.goto("./#lecture/" + id);
    await page.getByRole("link", { name: /^动手 ·/ }).click();
    await page.reload();
    await expect(page.locator(".practice-guide")).toContainText(
      "第 " + id + " 讲的观察任务",
    );
    await page
      .getByRole("link", { name: "返回第 " + id + " 讲检查理解" })
      .click();
    await expect(page).toHaveURL(new RegExp("#lecture/" + id + "/checkpoint$"));
    await expect(page.locator("#checkpoint h2")).toBeInViewport();
  }
  await page.getByRole("link", { name: "进入结课练习" }).click();
  await expect(page).toHaveURL(/#review$/);
  await expect(
    page.getByRole("heading", { level: 1, name: /^结课练习/ }),
  ).toBeVisible();
});

test("圆形目标推荐步长与控件读数和实际一步计算一致", async ({ page }) => {
  await page.goto("./#practice/5");
  await page.getByRole("button", { name: "圆形", exact: true }).click();
  await page.getByRole("button", { name: "γ = 1/L", exact: true }).click();
  await expect(page.getByRole("slider", { name: "学习率 γ" })).toHaveValue("1");
  await page.getByRole("button", { name: "前进一步" }).click();
  await expect(page.locator(".metrics strong").last()).toHaveText("0.0000");
});
