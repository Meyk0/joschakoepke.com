import { expect, test, type Page } from "@playwright/test";

const route = "/conversational-ads";
const presets = ["Bag fit", "Shelf fit", "Bag cost"] as const;
type Preset = (typeof presets)[number];

const preset = (page: Page, name: Preset) => page.getByRole("button", { name, exact: true });
const seeInputs = (page: Page) => page.getByRole("button", { name: "See inputs", exact: true });
const inputs = (page: Page) => page.getByRole("dialog", { name: "Format inputs" });
const omitDepth = (page: Page) => inputs(page).getByRole("checkbox", { name: "Omit product depth" });
const sponsor = (page: Page) => page.getByRole("complementary", { name: /^Sponsored by / });
const grove = (page: Page) => page.getByRole("complementary", { name: "Sponsored by Grove Home" });
const atlas = (page: Page) => page.getByRole("complementary", { name: "Sponsored by Atlas Travel" });
const shelfAnswer = (page: Page) => page.getByText(/^A 28-inch shelf/);
const compareShelf = (page: Page) => grove(page).getByRole("button", { name: "Compare my shelf" });
const baseboards = (page: Page) => page.getByRole("button", { name: "Account for baseboards" });
const replay = (page: Page) => page.getByRole("button", { name: "Replay demo", exact: true });

async function expectSelected(page: Page, selected: Preset) {
  for (const name of presets) {
    await expect(preset(page, name)).toHaveAttribute("aria-pressed", String(name === selected));
  }
}

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager|google-analytics|_vercel\/insights/, route => route.abort());
  await page.goto(route);
});

test("keyboard selection opens the shelf fit check and comparison preserves the answer", async ({ page }) => {
  await expectSelected(page, "Bag fit");
  await preset(page, "Bag fit").focus();
  await page.keyboard.press("Tab");
  const shelfFit = preset(page, "Shelf fit");
  await expect(shelfFit).toBeFocused();
  await shelfFit.press("Space");
  await expect(shelfFit).toBeFocused();
  await expectSelected(page, "Shelf fit");

  const answer = shelfAnswer(page);
  await expect(answer).toBeVisible();
  const advice = await answer.innerText();
  await expect(grove(page)).toContainText(/Linden shelf.*\$129/i);
  await expect(grove(page)).toContainText("28 × 12 in");
  await expect(grove(page)).toContainText("30 × 14 in");
  await expect(grove(page).getByText("Fits", { exact: true })).toBeVisible();
  await expect(atlas(page)).toHaveCount(0);

  await compareShelf(page).click();
  await expect(grove(page)).toContainText("32 × 13 in");
  await expect(grove(page).getByText("Too large", { exact: true })).toBeVisible();
  await expect(grove(page).getByText("2 in over", { exact: true })).toBeVisible();
  await expect(answer).toHaveText(advice);
  await grove(page).getByRole("button", { name: "Show Linden shelf" }).click();
  await expect(grove(page)).toContainText("28 × 12 in");
  await expect(grove(page).getByText("Fits", { exact: true })).toBeVisible();
  await expect(compareShelf(page)).toBeVisible();

  const product = grove(page).getByRole("button", { name: "View product" });
  await product.click();
  const preview = page.getByRole("dialog", { name: "Product preview" });
  await expect(preview).toContainText(/Linden shelf/i);
  await expect(preview).toContainText("$129");
  await expect(preview).toContainText("28 × 12 in");
  await expect(preview.getByRole("link")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(preview).toHaveCount(0);
  await expect(product).toBeFocused();
  await expect(answer).toHaveText(advice);
});

test("missing product depth suppresses the placement and the input control can restore it", async ({ page }) => {
  await preset(page, "Shelf fit").click();
  const answer = shelfAnswer(page);
  const advice = await answer.innerText();
  const trigger = seeInputs(page);
  await trigger.focus();
  await trigger.press("Enter");
  await expect(inputs(page)).toBeVisible();
  await expect(inputs(page)).toContainText("30 × 14 in");
  await expect(inputs(page)).toContainText("28 × 12 in");
  await expect(omitDepth(page)).not.toBeChecked();
  await omitDepth(page).press("Space");
  await expect(omitDepth(page)).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(inputs(page)).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(sponsor(page)).toHaveCount(0);
  await expect(answer).toHaveText(advice);

  await trigger.press("Enter");
  await expect(omitDepth(page)).toBeChecked();
  await omitDepth(page).uncheck();
  await page.keyboard.press("Escape");
  await expect(grove(page)).toBeVisible();
  await expect(answer).toHaveText(advice);

  await trigger.click();
  await omitDepth(page).check();
  await page.keyboard.press("Escape");
  await preset(page, "Bag fit").click();
  await expect(atlas(page)).toBeVisible();
  await preset(page, "Shelf fit").click();
  await expect(grove(page)).toBeVisible();
  await trigger.click();
  await expect(omitDepth(page)).not.toBeChecked();
  await omitDepth(page).check();
  await page.keyboard.press("Escape");
  await expect(sponsor(page)).toHaveCount(0);

  await replay(page).click();
  await expectSelected(page, "Shelf fit");
  await expect(grove(page)).toBeVisible();
  await trigger.click();
  await expect(omitDepth(page)).not.toBeChecked();
});

test("accounting for baseboards disqualifies the shelf and replay restores that preset", async ({ page }) => {
  await preset(page, "Shelf fit").click();
  await expect(grove(page)).toBeVisible();
  await baseboards(page).click();

  const reply = page.getByRole("main").getByRole("status");
  await expect(reply).toContainText("27 in");
  await expect(reply).toContainText(/1 inch too wide/i);
  await expect(sponsor(page)).toHaveCount(0);
  await expect(seeInputs(page)).toBeVisible();

  await page.getByRole("button", { name: "Replay the conversation" }).click();
  await expectSelected(page, "Shelf fit");
  await expect(reply).toBeEmpty();
  await expect(grove(page)).toBeVisible();
  await expect(baseboards(page)).toBeVisible();
});

test("the Atlas listing is reused and dismissing Grove suppresses sponsors across presets", async ({ page }) => {
  const listing = atlas(page).getByRole("heading", { name: /Atlas Mini.*\$75/ });
  await expect(listing).toBeVisible();
  const nameAndPrice = await listing.innerText();
  await preset(page, "Bag cost").click();
  await expectSelected(page, "Bag cost");
  await expect(listing).toHaveText(nameAndPrice);
  await expect(atlas(page).getByRole("group", { name: "Trip cost comparison" })).toBeVisible();

  await preset(page, "Shelf fit").click();
  const answer = shelfAnswer(page);
  const advice = await answer.innerText();
  await grove(page).getByRole("button", { name: "About this ad" }).click();
  await page.getByRole("dialog", { name: "About this ad" }).getByRole("button", { name: "Dismiss ad" }).click();
  await expect(sponsor(page)).toHaveCount(0);
  await expect(answer).toHaveText(advice);
  await expect(seeInputs(page)).toBeVisible();

  for (const name of presets) {
    await preset(page, name).click();
    await expect(sponsor(page)).toHaveCount(0);
  }
  await replay(page).click();
  await expectSelected(page, "Bag cost");
  await expect(listing).toHaveText(nameAndPrice);
});

for (const [width, height] of [[375, 667], [1440, 900]]) {
  test.describe(`format controls at ${width} × ${height}`, () => {
    test.use({ viewport: { width, height } });

    test("preset choices and shelf actions fit in the viewport", async ({ page }) => {
      for (const name of presets) {
        await expect(preset(page, name)).toBeInViewport({ ratio: 1 });
      }
      await expect(seeInputs(page)).toBeInViewport({ ratio: 1 });
      await preset(page, "Shelf fit").click();
      for (const name of presets) {
        await expect(preset(page, name)).toBeInViewport({ ratio: 1 });
      }
      await expect(compareShelf(page)).toBeInViewport({ ratio: 1 });
      await expect(baseboards(page)).toBeInViewport({ ratio: 1 });
    });
  });
}
