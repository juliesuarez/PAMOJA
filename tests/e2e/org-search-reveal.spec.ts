import { expect, test } from "@playwright/test";

test("organizer searches and reveals a number with an audit entry", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Continue as organizer/ }).click();
  await page.goto("/org/fans/");
  await page.getByLabel("Find by ticket code or phone number").fill("DEMO-00002");
  await page.getByRole("button", { name: "Find by ticket code or phone number" }).click();
  const row = page.getByRole("row", { name: /DEMO-00002/ });
  await expect(row).toBeVisible();
  await expect(row).not.toContainText("+256700000");
  await row.getByRole("button", { name: "Reveal number" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reveal number" }).click();
  await expect(row).toContainText("+254700000002");
  await page.goto("/org/audit/");
  await expect(page.getByText("phone.reveal")).toBeVisible();
});
