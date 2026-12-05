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
  await expect(directory.locator("article > ol > li")).toHaveCount(30);
  await expect(directory.locator('a:not([href^="#lecture/"])')).toHaveCount(0);
  const steps = directory.getByRole("list", { name: "HW3 第 6 题先读小节" });
  await expect(steps.getByRole("link")).toHaveCount(3);
  const equality = steps.getByRole("link").first();
  await expect(equality).toHaveText(/用平方长度判断欧氏内积何时取等/);
  await equality.click();
  await expect(
    page.getByRole("heading", { name: "用平方长度控制内积", exact: true }),
  ).toBeInViewport();
  await page.goBack();
  const gram = steps.getByRole("link", { name: /从满列秩证明正定/ });
  await gram.click();
  await expect(
    page.getByRole("heading", { name: "把加权内积写成欧氏内积", exact: true }),
  ).toBeInViewport();
  await page.goBack();
  await expect(gram).toBeFocused();
  const optimum = steps.getByRole("link", { name: /把约束写成内积/ });
  await optimum.click();
  await expect(
    page.getByRole("heading", {
      name: "从系数约束找到唯一最优组合",
      exact: true,
    }),
  ).toBeInViewport();
  await page.goBack();
  await expect(optimum).toBeInViewport();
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
  const steps = page.getByRole("list", { name: "HW3 第 1 题先读小节" });
  const readings = steps.getByRole("link");
  await expect(readings).toHaveCount(3);
  await expect(readings.nth(0)).toContainText("从残差平方");
  await expect(readings.nth(1)).toContainText("先对带符号间隔求导");
  const convexity = steps.getByRole("link", { name: /检验方向曲率/ });
  await convexity.click();
  await expect(
    page.getByRole("heading", { name: "用任意方向检验 Hessian", exact: true }),
  ).toBeInViewport();
  await page.goBack();
  await expect(convexity).toBeFocused();
  await expect(page.locator(".workbook-problem details[open]")).toHaveCount(0);
  await convexity.click();
  await page.locator(".lecture-homework summary").click();
  await page
    .locator(".lecture-homework")
    .getByRole("link", { name: /从梯度与 Hessian/ })
    .click();
  await expect(page).toHaveURL(/#homework\/3\/1$/);
});
