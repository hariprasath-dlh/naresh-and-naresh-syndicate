import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright-core";
const base=process.env.TEST_URL||"http://127.0.0.1:3191";
const manifest=JSON.parse(readFileSync(".next/prerender-manifest.json","utf8"));
const paths=[...Object.keys(manifest.routes).filter(path=>!path.startsWith("/_")&&!path.includes(".")),"/contact"];
const browser=await chromium.launch({channel:"msedge"});
try{
 for(const width of [1440,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:840},hasTouch:width<1000});
  for(const path of paths){
   const response=await page.goto(base+path,{waitUntil:"domcontentloaded"});
   assert.ok(response.ok(),path);await page.evaluate(()=>document.fonts.ready);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+" overflow "+path);
   const rail=await page.locator(".bridge").boundingBox(),brand=await page.locator("header .brand").boundingBox();
   assert.ok(rail.y===0&&brand.y>=rail.height-1,path+" header");
   if(width<=768){
    for(const link of await page.locator(".catalogue-back,main>a[href$='/lock-stitch-machine'],.help-details a[href^='tel:']").all())
      assert.ok((await link.boundingBox()).height>=44,path+" touch target");
   }
   if(path==="/"){
    await page.locator(".pinned img").evaluate(i=>i.decode());
    const initial=await page.evaluate(()=>performance.getEntriesByType("resource").filter(r=>r.name.includes("-enhanced-")).map(r=>r.transferSize));
    console.log(width,"initial photo bytes",initial.reduce((a,b)=>a+b,0));
    assert.ok(initial.length<=2);
   }
   if(path==="/contact"&&width<=768)assert.ok((await page.locator("#enquiry").boundingBox()).y<(await page.locator(".help-details").boundingBox()).y);
   if(path==="/furniture"&&width===768)assert.ok(await page.locator(".booking-toggle").isVisible());
  }
  console.log(width,paths.length,"routes passed");await page.close();
 }
}finally{await browser.close()}
