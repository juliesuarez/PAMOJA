import { expect, test } from "@playwright/test";

test("a safety broadcast appears in the fan frame", async ({ page }) => {
  await page.goto("/demo/");
  const fan = page.frameLocator('iframe[name="pamoja-fan"]');
  const org = page.frameLocator('iframe[name="pamoja-org"]');
  await expect(org.getByRole("heading", { name: "Broadcasts" })).toBeVisible();
  await page.frame({ name: "pamoja-fan" })?.goto("http://127.0.0.1:3000/messages/");
  await expect(fan.getByRole("heading", { name: "Messages" })).toBeVisible();
  await org.getByLabel("Template").selectOption("gate");
  await org.getByRole("button", { name: /Send broadcast/ }).click();
  await org.getByRole("dialog").getByRole("button", { name: "Send broadcast" }).click();
  await expect(fan.getByText("Gate C is closed. Please use Gate D.").first()).toBeVisible();
});
