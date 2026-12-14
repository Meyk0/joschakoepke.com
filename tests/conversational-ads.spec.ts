import { expect, test, type Page } from "@playwright/test";
import { atlas, backpack, eligible, fits, flights, limitForBoth, suitcase } from "../app/conversational-ads/fit";

const route = "/conversational-ads";
const tryButton = (page: Page) => page.getByRole("button", { name: "Try the Atlas Mini" });
const send = (page: Page) => page.getByRole("button", { name: /Actually, I have a backpack/ });
const ad = (page: Page) => page.getByRole("complementary", { name: "Sponsored by Atlas Travel" });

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

test("try, compare, follow up and replay without changing the independent answer", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", request => {
    if (["xhr", "fetch", "ping"].includes(request.resourceType())) {
      requests.push(request.url() + " " + (request.postData() ?? ""));
    }
  });
  await page.goto(route);
  const answer = page.getByText(/Your suitcase fits/);
  const advice = await answer.innerText();
  expect(advice).toContain("5 cm too tall and 6 cm too wide");
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(1);
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await tryButton(page).click();
  await expect(ad(page).getByText("Fits", { exact: true })).toHaveCount(2);
  await expect(ad(page).getByText("Meets both published size limits.")).toBeVisible();
  await expect(answer).toHaveText(advice);
  await page.getByRole("button", { name: "Compare my bag" }).click();
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await tryButton(page).click();
  await send(page).click();
  await expect(ad(page)).toHaveCount(0);
  await expect(page.getByRole("main")).not.toContainText(/Atlas|sponsored|£39/i);
  await expect(page.getByText(/take the one you already own/)).toBeVisible();
  await expect(answer).toHaveText(advice);
  await page.getByRole("button", { name: "Replay the conversation" }).click();
  await expect(tryButton(page)).toBeVisible();
  await expect(ad(page).getByText("Too large")).toBeVisible();
  await page.getByRole("button", { name: "Behind the design" }).click();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "About this ad" }).click();
  await page.getByRole("button", { name: "Dismiss ad" }).click();

  const events = await page.evaluate(() => (window.dataLayer ?? [])
    .map(entry => Array.from(entry as ArrayLike<unknown>))
    .filter(([type, name]) => type === "event" && String(name).startsWith("ads_demo_"))
  );
  expect(events).toEqual(["try", "restore", "try", "follow_up", "replay", "design", "about", "dismiss"].map(
    action => ["event", "ads_demo_" + action, {}]
  ));
  const privateData = /\/api\/|atlas|Barcelona|Ryanair|easyJet|backpack|45\D+36\D+20|40\D+30\D+20|38\D+28\D+18/i;
  expect(requests.filter(payload => privateData.test(decodeURI(payload)))).toEqual([]);
});

test("keyboard users can inspect, dismiss and replay the placement", async ({ page }) => {
  await page.goto(route);
  const about = page.getByRole("button", { name: "About this ad" });
  const answer = page.getByText(/Your suitcase fits/);
  const advice = await answer.innerText();
  await about.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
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
  await expect(page.getByRole("status").filter({ hasText: "That works for both flights." })).toBeVisible();
  await page.getByRole("button", { name: "Replay demo" }).click();
  await expect(tryButton(page)).toBeVisible();
  await page.getByRole("button", { name: "Behind the design" }).click();
  await expect(dialog).toContainText("How I’d test it");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toHaveCount(0);
});

test("the demo is shareable and links to both sources", async ({ page }) => {
  await page.goto(route);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.joschakoepke.com" + route);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /conversational-ads\/opengraph-image/);
  for (const flight of flights) {
    await expect(page.getByRole("link", { name: new RegExp(flight.carrier) })).toHaveAttribute("href", flight.source);
  }
  await send(page).click();
  await expect(ad(page)).toHaveCount(0);
  await expect(page.getByText(/take the one you already own/)).toBeVisible();
});

for (const [width, height] of [[375, 667], [375, 812], [390, 844], [768, 1024], [1440, 900]]) {
  test(`the two actions fit at ${width} × ${height} and support reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    await expect(tryButton(page)).toBeInViewport({ ratio: 1 });
    await expect(send(page)).toBeInViewport({ ratio: 1 });
    await tryButton(page).click();
    const images = ad(page).locator("svg image");
    await expect(images).toHaveCount(4);
    await expect(images.nth(1)).toHaveCSS("opacity", "1");
    await expect(images.nth(1)).toHaveCSS("transition-delay", "0s");
    await expect(images.nth(3)).toHaveCSS("opacity", "1");
    const thread = page.getByRole("region", { name: "Travel conversation" });
    expect(await thread.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await expect(page.getByRole("button", { name: "Compare my bag" })).toBeInViewport({ ratio: 1 });
  });
}
