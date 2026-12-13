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
    "Naresh & Naresh Syndicate",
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
    const rail=await page.locator(".bridge").boundingBox();
    const brand=await page.locator("header .brand").boundingBox();
    assert.equal(rail.y,0);
    assert.ok(brand.y>=rail.y+rail.height-1);
    const photos=page.locator(".archive-print img");
    await photos.evaluateAll(nodes=>Promise.all(nodes.map(img=>img.decode())));
    assert.deepEqual(await photos.evaluateAll(nodes=>nodes.map(img=>img.src.split("/").pop())),Array.from({length:8},(_,i)=>"about-slide-0"+(i+1)+".png"));
    assert.ok(await photos.evaluateAll(nodes=>nodes.every(img=>Math.abs(img.offsetHeight-img.offsetWidth*img.naturalHeight/img.naturalWidth)<2)));
    if(width>=1024)assert.ok(await page.locator("h1").evaluate(h=>h.offsetHeight/parseFloat(getComputedStyle(h).lineHeight)<3.1));
    if(width<=680){
      const board=await page.locator(".photos").boundingBox(),video=await page.locator("video").boundingBox();
      assert.ok(video.y-board.y-board.height>=24);
    }
  }
  const photos = page.locator(".photos img");
  assert.equal(await photos.count(), 8);
  await photos.evaluateAll(images => Promise.all(images.map(image => image.decode())));
  await photos.first().scrollIntoViewIfNeeded();
  const currentPhoto=()=>document.querySelector(".photos img.visible").src;
  const first=await page.evaluate(currentPhoto);
  await page.waitForFunction(src=>document.querySelector(".photos img.visible").src!==src,first);
  const tick=Date.now(),second=await page.evaluate(currentPhoto);
  await page.waitForFunction(src=>document.querySelector(".photos img.visible").src!==src,second);
  assert.ok(Math.abs(Date.now()-tick-2000)<400);
  await page.emulateMedia({reducedMotion:"reduce"});
  const still=await page.evaluate(currentPhoto);
  await page.waitForTimeout(2100);
  assert.equal(await page.evaluate(currentPhoto),still);
  await page.emulateMedia({reducedMotion:"no-preference"});
  const video = page.locator("video");
  await video.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const v = document.querySelector("video");
    return v && v.videoWidth > 0 && !v.paused && v.currentTime > .1 && v.muted && v.loop && v.playsInline;
  });
  for (const width of [390,768,1440]) {
    await page.setViewportSize({width, height: 850});
    const carousel = page.locator(".machine-rail");
    await carousel.focus();
    await carousel.evaluate(el => {el.scrollLeft = 0});
    await page.getByRole("button",{name:"Next machine"}).click();
    const position = await carousel.evaluate(el => el.scrollLeft);
    assert.ok(position > 0);
    const cycle = await carousel.locator(".group").first().evaluate(el => el.offsetWidth);
    const fraction = await page.locator(".machine-controls progress").evaluate(el => el.value);
    assert.ok(Math.abs(fraction - position / cycle) < .002);
    await page.getByRole("button",{name:"Previous machine"}).click();
    assert.ok(await carousel.evaluate(el => el.scrollLeft < 3));
    await carousel.press("ArrowRight");
    assert.ok(await carousel.evaluate(el => el.scrollLeft > 0));
    assert.ok(await page.locator(".rail").evaluateAll(els => els.every(el => getComputedStyle(el).scrollbarWidth === "none")));
    assert.equal(await page.locator(".review-excerpt").first().evaluate(el => getComputedStyle(el).webkitLineClamp),"2");
    assert.ok(await page.locator(".footer-brand").evaluate(el => getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)"));
  }
  assert.equal(await page.locator("header .brand a, header a.brand").count(),0);
  const rail=page.locator(".bridge-links");
  for(const url of new Set(await rail.locator("a").evaluateAll(nodes=>nodes.map(n=>n.href)))){
    assert.ok((await page.request.get(url)).ok(),url);
  }
  const parent=rail.getByRole("link",{name:"Sewing Machines",exact:true});
  await parent.hover();
  await rail.getByText("Needle Detector",{exact:true}).hover();
  assert.ok(
    await rail.locator(".expanded").getByText("Needle Detector").isVisible(),
  );
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-menu="0"] .dropdown-mark'),"::after").transform === "matrix(1, 0, 0, 1, 0, 0)");
  await rail.getByRole("button",{name:"Sewing Machines submenu"}).focus();
  await page.keyboard.press("Escape");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-menu="0"] .dropdown-mark'),"::after").transform === "matrix(0, 1, -1, 0, 0, 0)");
  assert.equal(await page.locator(".expanded").count(), 0);
  await parent.click();
  await page.waitForURL("**/sewing-machines");
  await page.goto(origin);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Menu/ }).click();
  await page.getByRole("link", { name:"Ironing Equipment",exact:true }).click();
  await page.locator("dialog .expanded").getByText("Oil Fired Boiler").waitFor();
  await page.getByRole("link",{name:"Ironing Equipment",exact:true}).click();
  await page.waitForURL("**/ironing-equipment");
  await page.goto(origin);
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  await page.mouse.click(5,5);
  assert.equal(await page.locator("dialog[open]").count(),0);
  assert.ok(await page.getByRole("button",{name:"Menu",exact:true}).evaluate(el=>el===document.activeElement));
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
    await page.locator(".testimonial-group:not([aria-hidden]) .review-excerpt").allTextContents(),
    reviews.map((r) => r[1]),
  );
  assert.deepEqual(
    await page
      .locator(".testimonial-group:not([aria-hidden]) strong")
      .allTextContents(),
    reviews.map((r) => r[0]),
  );
  const marquee = page.locator(".testimonial-marquee");
  await marquee.locator(".motion-toggle").focus();
  await page.keyboard.press("Space");
  const groups = marquee.locator(".testimonial-group:not([aria-hidden])");
  assert.deepEqual(await groups.evaluateAll(nodes=>nodes.map(n=>n.children.length)),[6,5]);
  assert.deepEqual(await groups.evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).animationDirection)),["normal","reverse"]);
  assert.ok(await groups.evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).animationPlayState==="paused")));
  await groups.first().locator("button").first().focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.getByRole("dialog").locator("p").textContent(),reviews[0][1]);
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(),0);
  await page.emulateMedia({reducedMotion:"reduce"});
  assert.equal(await groups.first().evaluate(el=>getComputedStyle(el).animationName),"none");
  assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"),"Garment Machinery in Tiruppur | Naresh & Naresh Syndicate");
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
