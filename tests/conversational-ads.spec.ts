import { expect, test, type Page } from "@playwright/test";
import { atlas, backpack, eligible, fits, flights, limitForBoth, suitcase } from "../app/conversational-ads/fit";

const route = "/conversational-ads";
const compareOwn = (page: Page) => page.getByRole("button", { name: "Compare my bag" });
const showOffer = (page: Page) => page.getByRole("button", { name: "Show Atlas Mini" });
const product = (page: Page) => page.getByRole("button", { name: "View product" });
const send = (page: Page) => page.getByRole("button", { name: /Check my backpack/ });
const ad = (page: Page) => page.getByRole("complementary", { name: "Sponsored by Atlas Travel" });
const fitScenario = (page: Page) => page.getByRole("button", { name: "Will it fit?", exact: true });
const costScenario = (page: Page) => page.getByRole("button", { name: "Is it worth it?", exact: true });
const costs = (page: Page) => ad(page).getByRole("group", { name: "Trip cost comparison" });
const tripCount = (page: Page, count: number) => costs(page).getByRole("button", {
  name: count === 1 ? "1 trip" : `${count} trips`,
  exact: true,
});
const rationale = (page: Page) => page.getByRole("region", { name: "Design rationale" });

function collectDemoRequests(page: Page) {
  const requests: string[] = [];
  page.on("request", request => {
    if (["xhr", "fetch", "ping"].includes(request.resourceType())) {
      requests.push(request.url() + " " + (request.postData() ?? ""));
    }
  });
  return requests;
}

async function expectDemoEvents(page: Page, actions: string[]) {
  const events = await page.evaluate(() => (window.dataLayer ?? [])
    .map(entry => Array.from(entry as ArrayLike<unknown>))
    .filter(([type, name]) => type === "event" && String(name).startsWith("ads_demo_"))
  );
  expect(events).toEqual(actions.map(action => ["event", "ads_demo_" + action, {}]));
}

function expectNoPrivateDemoRequests(requests: string[]) {
  const privateData = /\/api\/|atlas|Breeze|American|backpack|18\D+14\D+8|16\D+12\D+7|15\D+11\D+7|\$\s*\d+|\b\d+\s+trips?\b|\btrips?(?:_count)?["']?\s*[:=]\s*["']?[123]\b/i;
  expect(requests.filter(payload => privateData.test(decodeURI(payload)))).toEqual([]);
}

async function expectBackpackResult(page: Page) {
  const result = page.getByRole("status");
  await expect(result.getByText("Your backpack fits both flights.")).toBeVisible();
  const message = result.getByText(/\b(?:I|my)\b.*\bbackpack\b/i);
  await expect(message).toBeVisible();
  await expect(message).toContainText("15 × 11 × 7 in");
  await expect(result.getByRole("link")).toHaveCount(2);
  await expect(result.getByText("Fits", { exact: true })).toHaveCount(2);
  for (const flight of flights) {
    const carrierLink = page.getByRole("link", { name: flight.carrier, exact: true });
    const verdict = result.getByRole("listitem").filter({ has: carrierLink });
    const source = verdict.getByRole("link");
    await expect(source).toBeVisible();
    await expect(source).toHaveAttribute("href", flight.source);
    await expect(verdict.getByText("Fits", { exact: true })).toBeVisible();
  }
  await expect(ad(page)).toHaveCount(0);
  await expect(product(page)).toHaveCount(0);
  await expect(page.getByRole("main")).not.toContainText(/Atlas|sponsored|\$75/i);
}

test("the offer must meet every limit and fill an unmet need", () => {
  expect(limitForBoth(flights)).toEqual([17, 13, 8]);
  expect(flights.map(flight => fits(suitcase, flight.limit))).toEqual([true, false]);
  expect(flights.map(flight => fits(atlas, flight.limit))).toEqual([true, true]);
  expect(eligible([suitcase], atlas, "check-policy")).toBe(false);
  expect(eligible([suitcase], atlas, "find-alternative")).toBe(true);
  expect(eligible([suitcase], atlas, "compare-cost")).toBe(true);
  expect(eligible([suitcase, backpack], atlas, "find-alternative")).toBe(false);
  expect(eligible([suitcase], [17, 13, 9], "find-alternative")).toBe(false);
  expect(eligible([suitcase], null, "compare-cost")).toBe(false);
  expect(eligible([suitcase], [16, 12, NaN], "compare-cost")).toBe(false);
  expect(eligible([suitcase], atlas, "find-alternative", [flights[0]])).toBe(false);
  expect(eligible([suitcase], atlas, "find-alternative", [flights[0], { ...flights[1], source: "" }])).toBe(false);
});

test.beforeEach(async ({ page }) => {
  // Keep demo events local during tests.
  await page.route(/googletagmanager|google-analytics|_vercel\/insights/, route => route.abort());
});

test("try, preview, compare, follow up and replay without changing the independent answer", async ({ page }) => {
  const requests = collectDemoRequests(page);
  await page.goto(route);
  const answer = page.getByText(/^Your suitcase fits/);
  const advice = await answer.innerText();
  expect(advice).toContain("1 inch too tall and 1 inch too wide");
  await expect(page.getByRole("main")).not.toContainText(/£|Ryanair|easyJet|15 × 11 × 7|\bcm\b/);
  await expect(ad(page)).toContainText("Atlas Mini · 16 × 12 × 7 in");
  await expect(ad(page).getByText("Too large")).toHaveCount(0);
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(2);
  await expect(answer).toHaveText(advice);
  await product(page).click();
  const preview = page.getByRole("dialog", { name: "Product preview" });
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("Atlas Mini");
  await expect(preview).toContainText("$75");
  await expect(preview).toContainText("16 × 12 × 7 in");
  await expect(preview).toContainText(/fictional/i);
  await expect(preview.getByRole("link")).toHaveCount(0);
  await preview.getByRole("button", { name: "Close", exact: true }).click();
  await expect(preview).toHaveCount(0);
  await expect(product(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(preview).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(preview).toHaveCount(0);
  await expect(product(page)).toBeFocused();

  await compareOwn(page).click();
  await expect(ad(page)).toContainText("Your suitcase · 18 × 14 × 8 in");
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(1);
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await expect(product(page)).toBeVisible();
  await showOffer(page).click();
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(2);
  await send(page).click();
  await expectBackpackResult(page);
  await expect(answer).toHaveText(advice);
  await page.getByRole("button", { name: "Replay the conversation" }).click();
  await expect(compareOwn(page)).toBeVisible();
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(2);
  await expect(product(page)).toBeVisible();
  await expect(page.getByRole("status")).toBeEmpty();
  await page.getByRole("button", { name: "Behind the design" }).click();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "About this ad" }).click();
  await page.getByRole("button", { name: "Dismiss ad" }).click();

  await expectDemoEvents(page, ["product", "product", "restore", "try", "follow_up", "replay", "design", "about", "dismiss"]);
  expectNoPrivateDemoRequests(requests);
});

test("keyboard users can inspect, dismiss and replay the placement", async ({ page }) => {
  await page.goto(route);
  const about = page.getByRole("button", { name: "About this ad" });
  const answer = page.getByText(/Your suitcase fits/);
  const advice = await answer.innerText();
  await about.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "About this ad" });
  await expect(dialog).toContainText("Why this ad?");
  await expect(dialog).toContainText("fictional");
  for (const flight of flights) {
    await expect(dialog.getByRole("link", { name: flight.carrier + " policy ↗", exact: true })).toHaveAttribute("href", flight.source);
  }
  await page.keyboard.press("Escape");
  await expect(about).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Dismiss ad" }).click();
  await expect(ad(page)).toHaveCount(0);
  await expect(answer).toHaveText(advice);
  await expect(send(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expectBackpackResult(page);
  await page.getByRole("button", { name: "Replay demo" }).click();
  await expect(compareOwn(page)).toBeVisible();
  const behind = page.getByRole("button", { name: "Behind the design" });
  await behind.click();
  const design = page.getByRole("dialog", { name: "Behind the design" });
  await design.getByText("How the format could scale", { exact: true }).click();
  await expect(design.getByText(/verified dimensions/)).toBeVisible();
  await design.getByText("What the advertiser pays for", { exact: true }).click();
  await expect(design.getByText(/charge for a verified visit/)).toBeVisible();
  await design.getByText("How I’d test it", { exact: true }).click();
  await expect(design.getByText(/orders kept after returns per eligible traveler/)).toBeVisible();
  await design.getByRole("button", { name: "Close" }).click();
  await expect(design).toHaveCount(0);
  await expect(behind).toBeFocused();
});

test("the demo is shareable and links to both sources", async ({ page }) => {
  await page.goto(route);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.joschakoepke.com" + route);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /conversational-ads\/opengraph-image/);
  const answer = page.getByText(/^Your suitcase fits/);
  for (const flight of flights) {
    await expect(answer.getByRole("link", { name: new RegExp(flight.carrier) })).toHaveAttribute("href", flight.source);
  }
  await expect(send(page)).toHaveAccessibleName("Check my backpack");
  await send(page).click();
  await expectBackpackResult(page);
});

test("cost comparison shows example totals and tracks actions without sending values", async ({ page }) => {
  const requests = collectDemoRequests(page);
  await page.goto(route);
  await expect(fitScenario(page)).toHaveAttribute("aria-pressed", "true");
  await expect(costScenario(page)).toHaveAttribute("aria-pressed", "false");
  await fitScenario(page).focus();
  await page.keyboard.press("Tab");
  await expect(costScenario(page)).toBeFocused();
  await page.keyboard.press("Space");
  await expect(costScenario(page)).toBeFocused();
  await expect(costScenario(page)).toHaveAttribute("aria-pressed", "true");
  await expect(fitScenario(page)).toHaveAttribute("aria-pressed", "false");

  const thread = page.getByRole("region", { name: "Travel conversation" });
  const answer = thread.locator("p").filter({ has: page.getByRole("link", { name: /Breeze/ }) });
  await expect(answer).toBeVisible();
  const advice = await answer.innerText();
  await expect(answer.getByRole("link", { name: /Breeze/ })).toHaveAttribute("href", flights[1].source);
  await expect(ad(page).getByRole("heading", { name: /Atlas Mini.*\$75/ })).toBeVisible();
  await expect(product(page)).toBeVisible();
  await expect(compareOwn(page)).toHaveCount(0);
  await expect(showOffer(page)).toHaveCount(0);
  await expect(costs(page)).toContainText(/Example fee.*\$45.*per flight home/i);
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(costs(page).getByText("$45", { exact: true })).toBeVisible();
  await expect(costs(page).getByText("$75", { exact: true })).toBeVisible();
  await expect(costs(page).getByText(/fee.*\$30 less/i)).toBeVisible();

  await tripCount(page, 2).focus();
  await page.keyboard.press("Enter");
  await expect(tripCount(page, 2)).toHaveAttribute("aria-pressed", "true");
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "false");
  await expect(costs(page).getByText("$90", { exact: true })).toBeVisible();
  await expect(costs(page).getByText(/bag.*\$15 less/i)).toBeVisible();
  await expect(answer).toHaveText(advice);
  await tripCount(page, 2).click();

  await tripCount(page, 3).click();
  await expect(tripCount(page, 3)).toHaveAttribute("aria-pressed", "true");
  await expect(tripCount(page, 2)).toHaveAttribute("aria-pressed", "false");
  await expect(costs(page).getByText("$135", { exact: true })).toBeVisible();
  await expect(costs(page).getByText("$75", { exact: true })).toBeVisible();
  await expect(costs(page).getByText(/bag.*\$60 less/i)).toBeVisible();
  await expect(answer).toHaveText(advice);

  await product(page).click();
  const preview = page.getByRole("dialog", { name: "Product preview" });
  await expect(preview).toContainText("Atlas Mini");
  await expect(preview).toContainText("$75");
  await preview.getByRole("button", { name: "Close", exact: true }).click();
  await send(page).click();
  await expect(page.getByRole("status")).toContainText("$0");
  await fitScenario(page).click();
  await expect(page.getByText(/^Your suitcase fits/)).toContainText("1 inch too tall and 1 inch too wide");
  await expect(fitScenario(page)).toHaveAttribute("aria-pressed", "true");
  await expect(costScenario(page)).toHaveAttribute("aria-pressed", "false");
  await expectDemoEvents(page, ["cost", "trips", "trips", "product", "follow_up", "fit"]);
  expectNoPrivateDemoRequests(requests);
});

test("switching starts a fresh conversation and replay resets the selected scenario", async ({ page }) => {
  await page.goto(route);
  await compareOwn(page).click();
  await expect(showOffer(page)).toBeVisible();
  await costScenario(page).click();
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");
  await tripCount(page, 3).click();
  await fitScenario(page).click();
  await expect(compareOwn(page)).toBeVisible();
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(2);
  await costScenario(page).click();
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");

  await tripCount(page, 2).click();
  await send(page).click();
  await expectBackpackResult(page);
  await expect(page.getByRole("status")).toContainText("$0");
  await fitScenario(page).click();
  await expect(page.getByRole("status")).toBeEmpty();
  await expect(compareOwn(page)).toBeVisible();
  await costScenario(page).click();
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status")).toBeEmpty();

  await tripCount(page, 3).click();
  await send(page).click();
  await page.getByRole("button", { name: "Replay the conversation" }).click();
  await expect(costScenario(page)).toHaveAttribute("aria-pressed", "true");
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status")).toBeEmpty();
  await expect(send(page)).toBeVisible();
});

test("dismissal persists when switching conversations until replay", async ({ page }) => {
  await page.goto(route);
  await costScenario(page).click();
  await tripCount(page, 3).click();
  await page.getByRole("button", { name: "About this ad" }).click();
  await page.getByRole("button", { name: "Dismiss ad" }).click();
  await expect(ad(page)).toHaveCount(0);
  await fitScenario(page).click();
  await expect(ad(page)).toHaveCount(0);
  await expect(send(page)).toBeVisible();
  await costScenario(page).click();
  await expect(ad(page)).toHaveCount(0);
  await expect(send(page)).toBeVisible();
  await page.getByRole("button", { name: "Replay demo" }).click();
  await expect(costScenario(page)).toHaveAttribute("aria-pressed", "true");
  await expect(ad(page)).toBeVisible();
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");
});

test("rotating a phone keeps the active design note visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  const note = rationale(page).locator('[aria-live="polite"] p:visible');
  const initial = await note.innerText();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(note).toBeInViewport({ ratio: 1 });
  await expect(note).toHaveText(initial);
  await compareOwn(page).click();
  await expect(note).not.toHaveText(initial);
  await expect(note).toBeInViewport({ ratio: 1 });
  await costScenario(page).click();
  await tripCount(page, 2).click();
  await expect(note).toBeInViewport({ ratio: 1 });
  await send(page).click();
  await expect(note).toBeInViewport({ ratio: 1 });
});

for (const [width, height] of [[320, 650], [375, 667], [390, 844], [1440, 900]]) {
  test(`visible rationale follows the conversation at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(route);
    await expect(fitScenario(page)).toBeInViewport({ ratio: 1 });
    await expect(costScenario(page)).toBeInViewport({ ratio: 1 });
    await expect(rationale(page)).toBeVisible();
    const note = rationale(page).locator('[aria-live="polite"] p:visible');
    await expect(note).toBeInViewport({ ratio: 1 });
    await expect(note).not.toHaveText("");
    const fitReason = await note.innerText();

    await compareOwn(page).click();
    await expect(note).toBeVisible();
    await expect(note).not.toHaveText(fitReason);
    const fitTrialReason = await note.innerText();
    await send(page).click();
    await expect(note).toBeVisible();
    await expect(note).not.toHaveText(fitTrialReason);
    const fitReplyReason = await note.innerText();

    await costScenario(page).click();
    await expect(note).toBeVisible();
    await expect(note).not.toHaveText(fitReason);
    await expect(note).not.toHaveText(fitReplyReason);
    const costReason = await note.innerText();
    await expect(product(page)).toBeInViewport({ ratio: 1 });
    await expect(send(page)).toBeInViewport({ ratio: 1 });
    for (const count of [1, 2, 3]) {
      await expect(tripCount(page, count)).toBeInViewport({ ratio: 1 });
    }
    await expect(costs(page).getByText(/fee.*\$30 less/i)).toBeInViewport({ ratio: 1 });
    const thread = page.getByRole("region", { name: "Travel conversation" });
    expect(await thread.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await tripCount(page, 2).click();
    await expect(costs(page).getByText(/bag.*\$15 less/i)).toBeInViewport({ ratio: 1 });
    await expect(note).toBeInViewport({ ratio: 1 });
    await expect(note).not.toHaveText(costReason);
    const tripReason = await note.innerText();
    await send(page).click();
    await expect(note).toBeVisible();
    await expect(note).not.toHaveText(tripReason);
  });
}

for (const [width, height] of [[320, 650], [375, 667], [375, 812], [390, 844], [768, 1024], [1440, 900]]) {
  test(`conversation actions fit at ${width} × ${height} and support reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    await expect(ad(page).getByText("Fits", { exact: true }).last()).toBeInViewport({ ratio: 1 });
    await expect(compareOwn(page)).toBeInViewport({ ratio: 1 });
    await expect(send(page)).toBeInViewport({ ratio: 1 });
    const images = ad(page).locator("svg image");
    await expect(images).toHaveCount(4);
    const ownedBags = ad(page).locator("svg g:has(> image)");
    await expect(ownedBags).toHaveCount(2);
    await expect(ownedBags.first()).toHaveCSS("opacity", "0");
    await expect(images.nth(1)).toHaveCSS("opacity", "1");
    await expect(images.nth(1)).toHaveCSS("transition-delay", "0s");
    await expect(images.nth(3)).toHaveCSS("opacity", "1");
    await compareOwn(page).click();
    await expect(ownedBags.first()).toHaveCSS("opacity", "1");
    await expect(ownedBags.last()).toHaveCSS("opacity", "1");
    await expect(images.nth(1)).toHaveCSS("opacity", "0");
    await expect(images.nth(3)).toHaveCSS("opacity", "0");
    await expect(ad(page).getByText("Too large")).toBeInViewport({ ratio: 1 });
    await expect(ad(page).getByText("Fits", { exact: true }).last()).toBeInViewport({ ratio: 1 });
    const thread = page.getByRole("region", { name: "Travel conversation" });
    expect(await thread.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await expect(showOffer(page)).toBeInViewport({ ratio: 1 });
    await expect(product(page)).toBeInViewport({ ratio: 1 });
    await expect(send(page)).toBeInViewport({ ratio: 1 });
  });
}

for (const [width, height] of [[320, 650], [375, 667]]) {
  test(`dismiss is fully visible at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(route);
    await page.getByRole("button", { name: "About this ad" }).click();
    const dismiss = page.getByRole("dialog", { name: "About this ad" }).getByRole("button", { name: "Dismiss ad" });
    await expect(dismiss).toBeInViewport({ ratio: 1 });
    await dismiss.click();
    await expect(ad(page)).toHaveCount(0);
    await expect(send(page)).toBeFocused();
  });
}
