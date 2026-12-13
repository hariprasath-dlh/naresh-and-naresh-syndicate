import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright-core";

const origin=process.env.TEST_URL||"http://127.0.0.1:3191";
const records=JSON.parse(readFileSync("data/other-machinery.json","utf8"));
const browser=await chromium.launch({channel:"msedge"});
try{
 const page=await browser.newPage();
 // Catalogue navigation checks run independently of the third-party map.
 await page.route("https://maps.google.com/**",route=>route.fulfill({status:200,contentType:"text/html",body:""}));
 const errors=[],submissions=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",r=>{if(r.method()==="POST" && r.url().endsWith("/api/enquiry"))submissions.push(r.url())});
 const catalogue=origin+"/other-machinery";
 await page.goto(catalogue);
 assert.equal(await page.title(),"Industrial Machinery in Tiruppur | Naresh & Naresh Syndicate");
 assert.ok((await page.locator('link[rel=canonical]').getAttribute("href")).endsWith("/other-machinery"));
 assert.match(await page.locator('meta[name=robots]').getAttribute("content"),/noindex/);
 const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
 assert.deepEqual(graph[0].mainEntity.itemListElement.map(item=>item.name),records.map(item=>item.name));
 assert.equal(graph[1]["@type"],"BreadcrumbList");
 assert.deepEqual(await page.locator(".power-stop h2").allTextContents(),records.map(r=>r.name));
 assert.deepEqual(await page.locator(".power-copy p").allTextContents(),records.map(r=>r.description));
 for(const photo of await page.locator(".power-image img").all()){
   await photo.scrollIntoViewIfNeeded();
   await photo.evaluate(img=>img.decode());
 }
 for(const width of [320,375,768,1024,1440,1920]){
   await page.setViewportSize({width,height:740});
   const values=[];
   for(const i of [0,2,4,2,0]){
     const node=page.locator(".power-node").nth(i);
     await node.evaluate(el=>window.scrollBy({top:el.getBoundingClientRect().top-innerHeight*.45,behavior:"instant"}));
     await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
     values.push(await page.locator(".power-circuit").evaluate(el=>Number(el.style.getPropertyValue("--progress"))));
     assert.equal(await node.getAttribute("data-lit"),"true");
   }
   assert.ok(values[0]<values[1] && values[1]<values[2] && values[2]>values[3] && values[3]>values[4],"circuit tracking "+width);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+width);
 }
 await page.setViewportSize({width:390,height:740});
 for(const [i,item] of records.entries()){
   const section=page.locator("#"+item.id);
   assert.equal(await section.locator(".btn").getAttribute("href"),await section.locator(".power-image").getAttribute("href"));
   const link=section.locator(i%2?".btn":".power-image");
   await link.focus();await page.keyboard.press("Enter");
   await page.waitForURL("**/contact?machinery="+item.id+"#enquiry");
   await page.getByRole("button",{name:"Preparing…"}).waitFor();
   await page.waitForFunction(()=>document.querySelector("#enquiry-message")?.readOnly===false);
   assert.equal(await page.getByLabel("Subject",{exact:true}).inputValue(),"Product Enquiry – "+item.name);
   assert.equal(await page.getByLabel("Message",{exact:true}).inputValue(),"I would like to enquire about the "+item.name+". Please share available models, technical specifications, pricing and service support details.");
   await page.getByLabel("Message",{exact:true}).fill("Customer edit");
   await page.goto(catalogue);
 }
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto(origin+"/other-machinery/motors");assert.match(page.url(),/other-machinery#motors$/);
 await page.locator("#motors .btn").click();await page.waitForFunction(()=>document.querySelector("#enquiry-message")?.readOnly===false);
 assert.equal(await page.getByLabel("Subject",{exact:true}).inputValue(),"Product Enquiry – Motors");
 await page.goto(origin);await page.getByRole("combobox").fill("pneumatic");assert.ok((await page.getByRole("option").first().getAttribute("href")).startsWith("/other-machinery#"));
 assert.deepEqual(submissions,[]);assert.deepEqual(errors,[]);
 console.log("Passed all five images, original copy and order, six layout widths, forward/reverse circuit and nodes, keyboard enquiry links, editable prefills, reduced motion, redirects, search and SEO. No automatic submissions.");
} finally {await browser.close()}
