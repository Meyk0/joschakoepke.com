import { expect, test } from "@playwright/test";

const layouts = [
  { name: "desktop", viewport: { width: 1440, height: 900 } },
  { name: "mobile", viewport: { width: 390, height: 844 } },
];

for (const { name, viewport } of layouts) {
  test.describe(`${name} portfolio`, () => {
    test.use({ viewport });

    test("features Conversational Ads and opens the prototype", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Open Projects", exact: true }).click();

      await expect(page.getByRole("heading", { name: "Conversational Ads" })).toBeVisible();
      await expect(
        page.getByRole("paragraph").filter({ hasText: "What if an ad could prove it solves your problem?" })
      ).toBeVisible();

      const prototype = page.getByRole("link", { name: "Open prototype" });
      await expect(prototype).toHaveAttribute("href", "/conversational-ads");
      await prototype.click();
      await expect(page).toHaveURL("/conversational-ads");
      await expect(page).toHaveTitle(/ads could prove they fit/i);
    });
  });
}

test("shows the current Connectly title in structured data, terminal, and resume", async ({ page }) => {
  await page.goto("/");

  const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(jsonLd ?? "{}")).toMatchObject({
    jobTitle: "Chief Product Officer",
    worksFor: { name: "Connectly AI" },
  });

  const terminal = page.getByRole("textbox", { name: "Terminal command input" });
  await terminal.fill("whoami");
  await terminal.press("Enter");
  await expect(page.getByText("Chief Product Officer @ Connectly AI", { exact: false })).toBeVisible();

  await page.getByRole("button", { name: "Open Resume.pdf", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Chief Product Officer · Connectly AI" })
  ).toBeVisible();
  await expect(page.getByText(/04\/2021 – Present · Previously Head of Product/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Download PDF" })).toHaveAttribute(
    "href",
    "/Joscha-Koepke-Resume.pdf"
  );
});
