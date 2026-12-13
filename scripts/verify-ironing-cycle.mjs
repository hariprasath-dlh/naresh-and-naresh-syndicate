import assert from "node:assert/strict";
import {chromium} from "playwright-core";

const browser=await chromium.launch({channel:"msedge"});
try {
  const page=await browser.newPage({viewport:{width:1440,height:950}});
  await page.goto((process.env.TEST_URL||"http://127.0.0.1:3191")+"/ironing-equipment");
  const gallery=page.locator(".equipment-gallery");
  await gallery.scrollIntoViewIfNeeded();
  const active=()=>gallery.locator("[data-open=true] small").innerText();
  const waitForPanel=number=>page.waitForFunction(n=>document.querySelector("[data-open=true] small")?.textContent===n,number);
  const timing=await gallery.locator("article").first().evaluate(el=>{
    const css=getComputedStyle(el);return [css.transitionDuration,css.transitionTimingFunction];
  });
  assert.deepEqual(timing,["0.45s, 0.25s","ease, ease"]);
  await waitForPanel("02");
  for(const number of ["03","04","01"]){
    const start=Date.now();await waitForPanel(number);
    assert.ok(Math.abs(Date.now()-start-2000)<350,"Two-second interval");
  }
  await gallery.hover();const held=await active();
  await page.waitForTimeout(2200);assert.equal(await active(),held);
  await gallery.locator("h3 button").last().focus();await page.mouse.move(0,0);
  await page.waitForTimeout(2200);assert.equal(await active(),held);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.evaluate(()=>document.activeElement.blur());
  await page.waitForTimeout(2200);assert.equal(await active(),held);
  for(const [width,columns] of [[1440,3],[768,2],[320,1]]){
    await page.setViewportSize({width,height:800});
    assert.equal(await page.locator(".iron-editorial").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length),columns);
    if(width===320){
      const heights=[];
      for(const button of await gallery.locator("h3 button").all()){
        await button.click();heights.push((await gallery.boundingBox()).height);
      }
      assert.ok(Math.max(...heights)-Math.min(...heights)<2,"Stable mobile gallery height");
    }
  }
  console.log("Passed automatic sequence and interval, original transition, hover/focus pause, reduced motion, mobile height and responsive editorial layout.");
}finally{await browser.close()}
