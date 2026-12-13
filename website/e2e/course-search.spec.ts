import { test, expect } from "@playwright/test";

test("搜索区分同名标题，键盘可选中结果，目录能跳回本讲小节", async ({
  page,
}) => {
  await page.goto("./#home");
  const open = page.getByRole("button", { name: "搜索课程" });
  await open.focus();
  await page.keyboard.press("/");
  const dialog = page.getByRole("dialog", { name: "课程搜索" });
  const input = dialog.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("LoRA+");
  const result = dialog.getByRole("link", { name: /第 14 讲\s*LoRA\+$/ });
  await expect(result).toHaveAttribute("href", "#lecture/14/lora-2");
  await input.press("ArrowDown");
  await expect(result).toBeFocused();
  await result.press("Enter");
  await expect(page).toHaveURL(/#lecture\/14\/lora-2$/);
  await expect(dialog).toBeHidden();
  const target = page.getByRole("heading", { name: "LoRA+", exact: true });
  await expect(target).toBeInViewport();
  await page.getByRole("button", { name: "本讲目录与搜索" }).click();
  await dialog.getByRole("link", { name: "DoRA", exact: true }).click();
  await expect(page).toHaveURL(/#lecture\/14\/dora$/);
  await expect(
    page.getByRole("heading", { name: "DoRA", exact: true }),
  ).toBeInViewport();
  await expect(page.locator(".reader-location")).toContainText("DoRA");
});

test("可从无结果状态恢复，按题号打开习题，换小节后仍可返回原题", async ({
  page,
}) => {
  await page.goto("./#home");
  await page.getByRole("button", { name: "搜索课程" }).click();
  const dialog = page.getByRole("dialog");
  const input = dialog.getByRole("searchbox");
  await input.fill("没有这个知识点");
  await dialog.getByRole("button", { name: "清空关键词" }).click();
  await expect(input).toBeFocused();
  await input.fill("HW1 6");
  await dialog.getByRole("button", { name: "习题", exact: true }).click();
  await expect(dialog.getByRole("link")).toHaveCount(1);
  await dialog.getByRole("link").click();
  await expect(page.locator(".workbook-problem details[open]")).toHaveCount(0);
  await page.getByText("分步解答", { exact: true }).click();
  const source = page.getByRole("link", { name: "残差的平方展开" });
  await source.click();
  await page.getByRole("button", { name: "本讲目录与搜索" }).click();
  await dialog
    .getByRole("link", { name: "标量复合损失的一阶与二阶导数" })
    .click();
  await expect(
    page.getByRole("heading", { name: "标量复合损失的一阶与二阶导数" }),
  ).toBeInViewport();
  await page.getByRole("button", { name: /返回 HW1 第 6 题/ }).click();
  await expect(source).toBeFocused();
  await expect(page.locator(".workbook-problem details[open]")).toHaveCount(1);
});
