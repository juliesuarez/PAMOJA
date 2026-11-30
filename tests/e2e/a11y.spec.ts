import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("main public and organizer pages have no serious accessibility violations", async ({
  page,
}) => {
  for (const path of ["/", "/register/", "/tickets/"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? "")),
      path,
    ).toEqual([]);
  }
  await page.goto("/");
  await page.getByRole("button", { name: /Continue as organizer/ }).click();
  for (const path of ["/org/", "/org/fans/", "/org/broadcasts/"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? "")),
      path,
    ).toEqual([]);
  }
});
