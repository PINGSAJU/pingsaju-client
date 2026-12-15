import { expect, test } from "@playwright/test";

test("첫 화면에서 입장 버튼과 소리 버튼이 보인다", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle(/핑사주/);
  await expect(
    page.getByRole("button", { name: "연애운 보러 가기" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "음소거" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("입장하면 방 화면으로 넘어가고 숨은 화면은 키보드로 닿지 않는다", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "연애운 보러 가기" }).click();

  const active = page.locator("section:not([inert])");
  await expect(active).toHaveCount(1);
  await expect(active.locator("button")).toHaveCount(0, { timeout: 20_000 });

  await page.keyboard.press("Tab");
  await expect(page.locator("button:focus")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "음소거" })).toBeFocused();
});

test("소리 버튼이 눌림 상태를 바꾼다", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "음소거" });

  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});
