import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const origin = process.env.TEST_URL || "http://localhost:3000";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  headless: true,
});
try {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page.title(),
    "Garment Machinery in Tiruppur | Naresh & Naresh Syndicate",
  );
  assert.equal(await page.locator("h1").count(), 1);
  assert.match(
    await page.locator("meta[name=robots]").getAttribute("content"),
    /noindex/,
  );
  assert.equal(
    JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    )["@type"],
    "LocalBusiness",
  );
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow at " + width,
    );
  }
  await page.getByRole("button", { name: /Sewing Machines/ }).click();
  assert.ok(
    await page.locator(".expanded").getByText("Needle Detector").isVisible(),
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".expanded").count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Menu/ }).click();
  await page.getByRole("button", { name: /Ironing Equipment/ }).click();
  assert.ok(
    await page.locator(".expanded").getByText("Oil Fired Boiler").isVisible(),
  );
  await page.locator("h1").click();
  const search = page.getByRole("combobox");
  await search.fill("xyzz");
  assert.ok(
    await page
      .getByRole("status")
      .filter({ hasText: "No machinery" })
      .isVisible(),
  );
  await search.fill("steam gen");
  await search.press("ArrowDown");
  await search.press("Enter");
  await page.waitForURL("**/ironing-equipment/steam-generator");
  assert.equal(await page.locator("h1").textContent(), "Steam Generator");
  await page.goto(origin);
  const reviews = JSON.parse(readFileSync("data/reviews.json"));
  assert.deepEqual(
    await page.locator(".group:not(.duplicate) .review p").allTextContents(),
    reviews.map((r) => r[1]),
  );
  assert.deepEqual(
    await page
      .locator(".group:not(.duplicate) .review strong")
      .allTextContents(),
    reviews.map((r) => r[0]),
  );
  const rail = page.locator(".ribbon").last();
  await rail.locator(".control").click();
  assert.equal(
    await rail
      .locator(".track")
      .evaluate((el) => getComputedStyle(el).animationPlayState),
    "paused",
  );
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "mail@nareshsyndicate.com",
  );
  const urls = await page
    .locator('a[href^="/"],img[src^="/"]')
    .evaluateAll((nodes) =>
      Array.from(
        new Set(
          nodes.map((n) => n.getAttribute("href") || n.getAttribute("src")),
        ),
      ),
    );
  for (const url of urls)
    assert.ok((await page.request.get(origin + url)).ok(), url);
  assert.deepEqual(errors, []);
  console.log(
    "Passed nine responsive widths, menus, keyboard search, review fidelity, pause, clipboard, metadata and " +
      urls.length +
      " local URLs. No browser errors.",
  );
} finally {
  await browser.close();
}
