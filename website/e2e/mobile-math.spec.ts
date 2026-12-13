import { test, expect, type Page } from "@playwright/test";

test("窄屏长公式可从首项读到末项，短公式不增加焦点", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("./#lecture/2");
  await checkWideMath(page);
  await expect(
    page.locator(".note-equation .katex-display:not([tabindex])").first(),
  ).toBeVisible();
});

test("展开四层反传解答后，窄屏长公式可用键盘读到两端", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("./#homework/2/11");
  await page.getByText("分步解答", { exact: true }).click();
  await checkWideMath(page);
});

async function checkWideMath(page: Page) {
  const wide = page.getByRole("region", { name: "可横向滚动的公式" }).first();
  await expect(wide).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(wide).toHaveAccessibleDescription(/左右滑动/);
  await wide.focus();
  await page.keyboard.press("ArrowRight");
  expect(await wide.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press("End");
  expect(
    await wide.evaluate((el) =>
      Math.abs(el.scrollWidth - el.clientWidth - el.scrollLeft),
    ),
  ).toBeLessThanOrEqual(1);
  await page.keyboard.press("Home");
  expect(await wide.evaluate((el) => el.scrollLeft)).toBe(0);
  expect(
    await wide.evaluate(
      (el) =>
        el.firstElementChild!.getBoundingClientRect().left >=
        el.getBoundingClientRect().left - 1,
    ),
  ).toBe(true);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
}
