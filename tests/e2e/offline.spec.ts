import { expect, test } from "@playwright/test";

test("registration page opens offline after an online visit", async ({ page, context }) => {
  await page.goto("/register/");
  await expect(page.getByRole("heading", { name: "Register your ticket" })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Register your ticket" })).toBeVisible();
  await expect(page.getByText("You are offline. Changes are saved on this phone.")).toBeVisible();
});
