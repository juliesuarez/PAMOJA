import { expect, test } from "@playwright/test";

test("CSV export follows the current filter and masks phones by default", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Continue as organizer/ }).click();
  await page.goto("/org/fans/");
  await page.getByLabel("Find by ticket code or phone number").fill("DEMO-00002");
  await page.getByRole("button", { name: "Find by ticket code or phone number" }).click();
  await page.getByRole("button", { name: "Export CSV" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("dialog").getByRole("button", { name: "Download CSV" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const csv = Buffer.concat(chunks).toString("utf8");
  expect(csv).toContain("DEMO-00002");
  expect(csv).not.toContain("DEMO-00001");
  expect(csv).toContain("*");
  expect(csv).not.toContain("+256700000002");
});
