import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright-core";
const {items}=JSON.parse(readFileSync("data/ironing.json","utf8"));
const origin=process.env.TEST_URL || "http://127.0.0.1:3191";
const browser=await chromium.launch({channel:"msedge"});
try{
 const page=await browser.newPage();
 // Catalogue navigation checks run independently of the third-party map.
 await page.route("https://maps.google.com/**",route=>route.fulfill({status:200,contentType:"text/html",body:""}));
 const errors=[], submissions=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",req=>{if(req.url().endsWith("/api/enquiry"))submissions.push(req.method())});
 const catalogue=origin+"/ironing-equipment";
 await page.goto(catalogue);
 assert.equal(await page.locator("h1").textContent(),"Ironing Equipment");
 assert.equal(await page.locator(".iron-editorial article").count(),3);
 assert.equal(await page.locator(".iron-editorial li").count(),4);
 for(const width of [320,390,768,1024,1440,1920]){
   await page.setViewportSize({width,height:760});
   for(const item of items){
     const panel=page.locator(".equipment-panel").filter({has:page.getByRole("heading",{name:new RegExp(item.name)})});
     const trigger=panel.locator("h3 button");await trigger.focus();await page.keyboard.press("Enter");
     assert.equal(await trigger.getAttribute("aria-expanded"),"true");
     assert.equal(await page.locator('.equipment-panel[data-open=true]').count(),1);
     await panel.locator("img").evaluate(img=>img.decode());
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
 }
 await page.setViewportSize({width:390,height:720});
 for(const item of items){
   const panel=page.locator(".equipment-panel").filter({has:page.getByRole("heading",{name:new RegExp(item.name)})});
   await panel.locator("h3 button").click();
   await panel.getByText("Explore Equipment").scrollIntoViewIfNeeded();

   await panel.getByText("Explore Equipment").click();
   await page.waitForURL("**/ironing-equipment/"+item.slug);
   const y=await page.evaluate(()=>JSON.parse(sessionStorage.getItem("ironing-showroom-position")).y);
   assert.equal(await page.title(),item.title);
   assert.equal(await page.locator('meta[name=description]').getAttribute("content"),item.description);
   assert.ok((await page.locator('link[rel=canonical]').getAttribute("href")).endsWith("/ironing-equipment/"+item.slug));
   assert.equal(await page.locator("h1").textContent(),item.name);
   assert.deepEqual(await page.locator("tbody tr").evaluateAll(rows=>rows.map(row=>[...row.cells].map(cell=>cell.textContent))),item.specs);
   const body=await page.locator("main").textContent();
   for(const text of [item.overview,item.lead,...item.features,item.details,...item.applications,item.support])assert.ok(body.includes(text),text);
   const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
   assert.equal(graph[1]["@type"],"Product");
   await page.locator(".catalogue-back").click();
   await page.waitForFunction(slug=>!location.search.includes("return") && document.querySelector('[data-open=true] h3').textContent.includes(slug),item.name);
   assert.ok(Math.abs(await page.evaluate(()=>scrollY)-y)<8,"scroll restoration "+item.name);
   await panel.locator("a.equipment-photo").click();await page.getByText("Enquire Now").click();
   const preparing=page.getByRole("button",{name:"Preparing…"});
   assert.ok(await preparing.isDisabled());
   await page.waitForFunction(()=>!document.querySelector("#enquiry-message").readOnly);
   assert.equal(await page.locator("#enquiry-message").inputValue(),item.message);
   assert.equal(await page.locator("#enquiry-subject").inputValue(),item.subject);
   await page.locator("#enquiry-subject").fill("Edited subject");
   await page.emulateMedia({reducedMotion:"reduce"});await page.reload();
   await page.waitForFunction(()=>!document.querySelector("#enquiry-message").readOnly);
   assert.equal(await page.locator("#enquiry-message").inputValue(),item.message);
   await page.emulateMedia({reducedMotion:"no-preference"});await page.goto(catalogue);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(submissions,[]);
 console.log("Passed four equipment routes and photos, exact content and metadata, six viewport widths, keyboard panel selection, catalogue scroll restoration, animated and reduced-motion enquiry prefills. No automatic submissions or browser errors.");
}finally{await browser.close()}
