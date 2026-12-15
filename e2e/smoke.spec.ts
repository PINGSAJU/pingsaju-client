import { expect, test } from "@playwright/test";

test("첫 페이지가 오류 없이 열린다", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle(/핑사주/);
  await expect(page.getByRole("heading", { name: "핑사주" })).toBeVisible();
  expect(errors).toEqual([]);
});
