import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const origin = process.env.TEST_URL || "http://localhost:3000";
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "msedge"});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if(message.type()==="error") errors.push(message.text()); });
  await page.goto(origin);
  const homeRibbon = await page.locator(".ribbon-face").innerHTML();
  await page.goto(origin+"/about-us");
  assert.equal(await page.title(),"About Naresh & Naresh Syndicate");
  assert.equal(await page.locator("h1").allTextContents().then(x=>x.join()),"About Us.");
  assert.equal(await page.locator('nav [aria-current=page]').innerText(),"About Us");
  assert.deepEqual(await page.locator("main section h2").allTextContents(),[
    "Three Decades of Experience. One Commitment to Quality.","Our Story.","Machinery That Moves Your Business.",
    "What Makes Our Machinery Stand Out?","Our Customers Come First.","Let's Find the Right Machinery for Your Business.","Our Brands.","Trusted by Our Customers."
  ]);
  assert.match(await page.locator('link[rel=canonical]').getAttribute("href"),/\/about-us$/);
  assert.match(await page.locator('meta[name=robots]').getAttribute("content"),/noindex/);
  const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
  assert.equal(graph[1].about["@id"],graph[0]["@id"]);
  assert.equal(graph[2]["@type"],"BreadcrumbList");
  assert.equal(await page.locator(".ribbon-face").innerHTML(),homeRibbon);
  assert.equal(await page.locator(".paper-frame").count(),2);
  for(const image of await page.locator(".paper-frame img").all()){await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode())}
  const track = page.locator(".brand-track");
  const ribbon = page.locator(".gold-ribbon");
  for(const width of [320,375,390,768,1024,1280,1440,1920]){
    await page.setViewportSize({width,height:850});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+width);
    assert.ok(await page.locator(".paper-frame img").evaluateAll(images=>images.every(image=>image.width<=image.naturalWidth)));
    assert.ok(await ribbon.evaluate(el=>el.offsetHeight<=75));
    assert.ok(await page.locator(".motion-toggle").evaluateAll(buttons=>buttons.every(btn=>getComputedStyle(btn).clipPath!=="none")));
  }
  await ribbon.scrollIntoViewIfNeeded();
  await page.mouse.move(0,0);
  const playing = state => page.waitForFunction(s=>getComputedStyle(document.querySelector(".brand-track")).animationPlayState===s,state);
  await playing("running");
  await ribbon.hover();
  await playing("paused");
  await page.mouse.move(0,0);
  await playing("running");
  await ribbon.dispatchEvent("pointerdown",{pointerType:"touch"});
  await playing("paused");
  await ribbon.dispatchEvent("pointerup",{pointerType:"touch"});
  await playing("running");
  assert.ok(await track.evaluate(el=>Math.abs(el.offsetWidth/2-el.children[0].offsetWidth*2)<1));
  await ribbon.locator("button").focus();
  await page.keyboard.press("Space");
  assert.equal(await ribbon.locator("button").getAttribute("aria-pressed"),"true");
  await page.keyboard.press("Tab");
  await playing("paused");
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:320,height:740});
  assert.equal(await track.evaluate(el=>getComputedStyle(el).animationName),"none");
  assert.ok(await page.locator(".brand-set").first().evaluate(el=>el.scrollWidth<=el.parentElement.parentElement.clientWidth+1));
  const links=await page.locator("main a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href")));
  assert.ok(links.includes("/#categories") && links.includes("/contact") && links.some(h=>h.startsWith("mailto:")));
  for(const url of new Set(links.filter(h=>h.startsWith("/")))) assert.ok((await page.request.get(origin+url)).ok(),url);
  assert.deepEqual(errors,[]);
  console.log("Passed About headings, photographs, schema, navigation, CTAs, eight widths, shared ribbon, hover/touch/keyboard controls and reduced motion.");
} finally { await browser.close(); }
