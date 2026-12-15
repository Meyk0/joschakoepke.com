import { expect, test, type Page } from "@playwright/test";
import { atlas, backpack, eligible, fits, flights, limitForBoth, suitcase } from "../app/conversational-ads/fit";

const route = "/conversational-ads";
const tryButton = (page: Page) => page.getByRole("button", { name: "Check Atlas Mini’s fit" });
const compare = (page: Page) => page.getByRole("button", { name: "Compare my suitcase" });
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
  const privateData = /\/api\/|atlas|Barcelona|Ryanair|easyJet|backpack|45\D+36\D+20|40\D+30\D+20|38\D+28\D+18|£\s*\d+|\b\d+\s+trips?\b|\btrips?(?:_count)?["']?\s*[:=]\s*["']?[123]\b/i;
  expect(requests.filter(payload => privateData.test(decodeURI(payload)))).toEqual([]);
}

async function expectBackpackResult(page: Page) {
  const result = page.getByRole("status");
  await expect(result.getByText("Your backpack fits both flights.")).toBeVisible();
  const message = result.getByText(/\b(?:I|my)\b.*\bbackpack\b/i);
  await expect(message).toBeVisible();
  await expect(message).toContainText("38 × 28 × 18 cm");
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
  await expect(page.getByRole("main")).not.toContainText(/Atlas|sponsored|£39/i);
}

test("the offer must meet every limit and fill an unmet need", () => {
  expect(limitForBoth(flights)).toEqual([40, 30, 20]);
  expect(flights.map(flight => fits(suitcase, flight.limit))).toEqual([true, false]);
  expect(flights.map(flight => fits(atlas, flight.limit))).toEqual([true, true]);
  expect(eligible([suitcase], atlas)).toBe(true);
  expect(eligible([suitcase, backpack], atlas)).toBe(false);
  expect(eligible([suitcase], [40, 30, 21])).toBe(false);
  expect(eligible([suitcase], null)).toBe(false);
  expect(eligible([suitcase], [40, 30, NaN])).toBe(false);
  expect(eligible([suitcase], atlas, [flights[0]])).toBe(false);
  expect(eligible([suitcase], atlas, [flights[0], { ...flights[1], source: "" }])).toBe(false);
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
  expect(advice).toContain("5 cm too tall and 6 cm too wide");
  await expect(ad(page).getByRole("heading", { name: "One bag for both flights" })).toHaveCount(0);
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(1);
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await expect(product(page)).toHaveCount(0);

  await tryButton(page).click();
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(2);
  await expect(answer).toHaveText(advice);
  await product(page).click();
  const preview = page.getByRole("dialog", { name: "Product preview" });
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("Atlas Mini 24L");
  await expect(preview).toContainText("£39");
  await expect(preview).toContainText("40 × 30 × 20 cm");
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

  await compare(page).click();
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(1);
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await expect(product(page)).toHaveCount(0);
  await tryButton(page).click();
  await send(page).click();
  await expectBackpackResult(page);
  await expect(answer).toHaveText(advice);
  await page.getByRole("button", { name: "Replay the conversation" }).click();
  await expect(tryButton(page)).toBeVisible();
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await expect(product(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toBeEmpty();
  await page.getByRole("button", { name: "Behind the design" }).click();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "About this ad" }).click();
  await page.getByRole("button", { name: "Dismiss ad" }).click();

  await expectDemoEvents(page, ["try", "product", "product", "restore", "try", "follow_up", "replay", "design", "about", "dismiss"]);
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
    await expect(dialog.getByRole("link", { name: new RegExp(flight.carrier) })).toHaveAttribute("href", flight.source);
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
  await expect(tryButton(page)).toBeVisible();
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
  await expect(send(page)).toHaveAccessibleName(/Check my backpack.*38 × 28 × 18 cm/);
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
  const answer = thread.locator("p").filter({ has: page.getByRole("link", { name: /Ryanair/ }) });
  await expect(answer).toBeVisible();
  const advice = await answer.innerText();
  await expect(answer.getByRole("link", { name: /Ryanair/ })).toHaveAttribute("href", flights[1].source);
  await expect(ad(page).getByRole("heading", { name: /Atlas Mini 24L.*£39/ })).toBeVisible();
  await expect(product(page)).toBeVisible();
  await expect(tryButton(page)).toHaveCount(0);
  await expect(compare(page)).toHaveCount(0);
  await expect(costs(page)).toContainText(/Example fee.*£24.*per return flight/i);
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(costs(page).getByText("£24", { exact: true })).toBeVisible();
  await expect(costs(page).getByText("£39", { exact: true })).toBeVisible();
  await expect(costs(page).getByText(/fee.*£15 less/i)).toBeVisible();

  await tripCount(page, 2).focus();
  await page.keyboard.press("Enter");
  await expect(tripCount(page, 2)).toHaveAttribute("aria-pressed", "true");
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "false");
  await expect(costs(page).getByText("£48", { exact: true })).toBeVisible();
  await expect(costs(page).getByText(/bag.*£9 less/i)).toBeVisible();
  await expect(answer).toHaveText(advice);
  await tripCount(page, 2).click();

  await tripCount(page, 3).click();
  await expect(tripCount(page, 3)).toHaveAttribute("aria-pressed", "true");
  await expect(tripCount(page, 2)).toHaveAttribute("aria-pressed", "false");
  await expect(costs(page).getByText("£72", { exact: true })).toBeVisible();
  await expect(costs(page).getByText("£39", { exact: true })).toBeVisible();
  await expect(costs(page).getByText(/bag.*£33 less/i)).toBeVisible();
  await expect(answer).toHaveText(advice);

  await product(page).click();
  const preview = page.getByRole("dialog", { name: "Product preview" });
  await expect(preview).toContainText("Atlas Mini 24L");
  await expect(preview).toContainText("£39");
  await preview.getByRole("button", { name: "Close", exact: true }).click();
  await send(page).click();
  await expect(page.getByRole("status")).toContainText("£0");
  await fitScenario(page).click();
  await expect(page.getByText(/^Your suitcase fits/)).toContainText("5 cm too tall and 6 cm too wide");
  await expect(fitScenario(page)).toHaveAttribute("aria-pressed", "true");
  await expect(costScenario(page)).toHaveAttribute("aria-pressed", "false");
  await expectDemoEvents(page, ["cost", "trips", "trips", "product", "follow_up", "fit"]);
  expectNoPrivateDemoRequests(requests);
});

test("switching starts a fresh conversation and replay resets the selected scenario", async ({ page }) => {
  await page.goto(route);
  await tryButton(page).click();
  await expect(compare(page)).toBeVisible();
  await costScenario(page).click();
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");
  await tripCount(page, 3).click();
  await fitScenario(page).click();
  await expect(tryButton(page)).toBeVisible();
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await costScenario(page).click();
  await expect(tripCount(page, 1)).toHaveAttribute("aria-pressed", "true");

  await tripCount(page, 2).click();
  await send(page).click();
  await expectBackpackResult(page);
  await expect(page.getByRole("status")).toContainText("£0");
  await fitScenario(page).click();
  await expect(page.getByRole("status")).toBeEmpty();
  await expect(tryButton(page)).toBeVisible();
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
  await tryButton(page).click();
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

    await tryButton(page).click();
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
    await expect(costs(page).getByText(/fee.*£15 less/i)).toBeInViewport({ ratio: 1 });
    const thread = page.getByRole("region", { name: "Travel conversation" });
    expect(await thread.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await tripCount(page, 2).click();
    await expect(costs(page).getByText(/bag.*£9 less/i)).toBeInViewport({ ratio: 1 });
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
    await expect(ad(page).getByText("Too large")).toBeInViewport({ ratio: 1 });
    await expect(tryButton(page)).toBeInViewport({ ratio: 1 });
    await expect(send(page)).toBeInViewport({ ratio: 1 });
    await tryButton(page).click();
    const images = ad(page).locator("svg image");
    await expect(images).toHaveCount(4);
    await expect(images.nth(1)).toHaveCSS("opacity", "1");
    await expect(images.nth(1)).toHaveCSS("transition-delay", "0s");
    await expect(images.nth(3)).toHaveCSS("opacity", "1");
    await expect(ad(page).getByText("Fits", { exact: true }).last()).toBeInViewport({ ratio: 1 });
    const thread = page.getByRole("region", { name: "Travel conversation" });
    expect(await thread.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await expect(compare(page)).toBeInViewport({ ratio: 1 });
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
