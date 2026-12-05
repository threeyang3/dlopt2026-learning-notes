import { test, expect } from "@playwright/test";

test("从解答查讲义后，返回到原来的知识点链接", async ({ page }) => {
  await page.goto("./#homework/1/6");
  await page.getByText("分步解答", { exact: true }).click();
  await page.getByText("核对思路", { exact: true }).click();
  const link = page.getByRole("link", { name: "残差的平方展开" });
  await link.click();
  await expect(
    page.getByRole("heading", {
      name: "残差和标量复合函数怎样求导",
      exact: true,
    }),
  ).toBeInViewport();
  await page.goBack();
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await expect(
    page.getByRole("link", { name: "最小二乘的二阶导数" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /下一题/ }).click();
  await expect(page).toHaveURL(/#homework\/1\/7$/);
  await expect(page.locator(".workbook-problem details[open]")).toHaveCount(0);
});

test("从菜单打开习题并按原题号进入讲义", async ({ page, isMobile }) => {
  await page.goto("./#intro");
  if (isMobile)
    await page.getByRole("button", { name: "打开导航菜单" }).click();
  const navigation = page.getByRole("navigation", {
    name: isMobile ? "移动主导航" : "主导航",
    exact: true,
  });
  await navigation.getByRole("link", { name: "作业习题" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "作业习题" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "按题号读讲义" }).click();
  await page.reload();
  const directory = page.locator(".workbook-index");
  await expect(directory.getByRole("listitem")).toHaveCount(30);
  await expect(directory.locator('a:not([href^="#lecture/"])')).toHaveCount(0);
  const entry = directory
    .getByRole("listitem")
    .filter({ hasText: "用取等条件求 Anderson 组合系数" });
  await entry.getByRole("link", { name: /第 5 讲/ }).click();
  await expect(
    page.getByRole("heading", {
      name: "从系数约束找到唯一最优组合",
      exact: true,
    }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "按题号读讲义",
  );
});

test("从目录练题、展开推导和变式并返回对应讲义", async ({ page }) => {
  await page.goto("./#homework");
  const index = page.locator(".workbook-index");
  await expect(index.getByRole("link")).toHaveCount(30);
  await index.getByRole("link", { name: "把标量损失反传过四层网络" }).click();
  await page.reload();
  const solution = page
    .locator("details")
    .filter({ has: page.locator("summary", { hasText: "分步解答" }) });
  await expect(solution).not.toHaveAttribute("open", "");
  await solution.locator("summary").click();
  await expect(
    solution.getByText("前向传播", { exact: false }).first(),
  ).toBeVisible();
  await expect(solution.locator(".katex").first()).toBeVisible();
  const check = page
    .locator("details")
    .filter({ has: page.locator("summary", { hasText: "核对思路" }) });
  await check.locator("summary").click();
  await expect(check.locator("p")).toContainText("同形");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByRole("link", { name: /下一题/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "从梯度与 Hessian 证明两种损失凸",
  );
  await expect(page.locator(".workbook-problem details[open]")).toHaveCount(0);
  await page
    .getByRole("link", { name: /第 5 讲 · 凸性的四条等价线索/ })
    .click();
  await expect(
    page.getByRole("heading", { name: "1. 凸性的四条等价线索", exact: true }),
  ).toBeVisible();
  await page.locator(".lecture-homework summary").click();
  await page
    .locator(".lecture-homework")
    .getByRole("link", { name: /从梯度与 Hessian/ })
    .click();
  await expect(page).toHaveURL(/#homework\/3\/1$/);
});
