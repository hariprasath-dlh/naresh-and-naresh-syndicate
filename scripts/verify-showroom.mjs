import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright-core";
const machines=JSON.parse(readFileSync("data/sewing.json","utf8"));
const origin=process.env.TEST_URL || "http://127.0.0.1:3191";
const browser=await chromium.launch({channel:"msedge"});
try{
 const page=await browser.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const catalogue=origin+"/sewing-machines";
 await page.goto(catalogue);
 for(const [width,cols] of [[320,2],[390,2],[768,3],[1024,3],[1440,4],[1920,4]]){
   await page.setViewportSize({width,height:800});
   assert.equal(await page.locator(".show-grid").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length),cols);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 assert.equal(await page.locator(".show-card").count(),19);
 for(const filter of new Set(machines.map(m=>m.application))){
   await page.getByRole("button",{name:filter,exact:true}).click();
   assert.equal(await page.locator(".show-card").count(),machines.filter(m=>m.application===filter).length);
 }
 await page.setViewportSize({width:375,height:600});
 await page.getByRole("button",{name:"Stitching",exact:true}).click();
 const card=page.locator('.show-card[href$="/overlock-machine"]');
 await card.scrollIntoViewIfNeeded();const scroll=await page.evaluate(()=>scrollY);
 await card.click();
 await page.getByRole("link",{name:"Back to Sewing Machines"}).click();
 await page.waitForFunction(()=>!location.search.includes("restore")&&document.querySelector('[aria-pressed=true]')?.textContent==="Stitching");
 assert.ok(Math.abs(await page.evaluate(()=>scrollY)-scroll)<8,"return scroll");
 await page.goto(catalogue+"/lock-stitch-machine");
 assert.equal(await page.locator(".show-card").count(),5);
 for(const m of machines){
   await page.goto(catalogue+"/"+m.slug);
   assert.equal(await page.locator("h1").textContent(),m.name);
   assert.equal(await page.locator(".product-lead").textContent(),m.lead);
   assert.deepEqual(await page.locator("tbody tr").evaluateAll(rows=>rows.map(r=>[...r.cells].map(c=>c.textContent))),m.specs);
   assert.deepEqual(await page.locator("section ul").first().locator("li").allTextContents(),m.features);
   assert.deepEqual(await page.locator("section ul").last().locator("li").allTextContents(),m.applications);
   await page.locator(".detail-photo").evaluate(img=>img.decode());
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.match(await page.locator('meta[property="og:image"]').getAttribute("content"),/\.webp$/);
   assert.ok((await page.locator('link[rel=canonical]').getAttribute("href")).endsWith("/"+m.slug));
   assert.equal(JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"][1]["@type"],"Product");
   if(m.models.length>1){
     const select=page.getByLabel("Model",{exact:true});assert.deepEqual(await select.locator("option").allTextContents(),["Model not decided",...m.models]);
     const noModel=await page.getByRole("link",{name:"Enquire Now"}).getAttribute("href");
     assert.ok(!noModel.includes("&model="));await select.selectOption(m.models.at(-1));
   }
   await page.getByRole("link",{name:"Enquire Now"}).click();
   assert.equal(new URL(page.url()).hash,"#enquiry");
   await page.waitForFunction(()=>document.querySelector("#enquiry-message")?.readOnly===false);
   const model=m.models.at(-1);
   assert.equal(await page.getByLabel("Subject",{exact:true}).inputValue(),"Product Enquiry – FDM "+model+" "+m.name.replace(/^FDM /,""));
   assert.equal(await page.getByLabel("Message",{exact:true}).inputValue(),"I would like to enquire about the "+m.name+" / "+model+". Please provide further product information and technical support details.");
   await page.getByLabel("Message",{exact:true}).fill("Editable");
 }
 for(const m of machines){
   for(const choice of m.models){
     const res=await page.request.get(origin+"/contact?"+new URLSearchParams({product:m.slug,model:choice}));
     assert.ok(res.ok());assert.ok((await res.text()).includes("Product Enquiry – FDM "+choice));
   }
 }
 const undecided=machines.find(m=>m.models.length>1);
 await page.goto(origin+"/contact?product="+undecided.slug+"#enquiry");
 await page.waitForFunction(()=>document.querySelector("#enquiry-message")?.readOnly===false);
 assert.equal(await page.getByLabel("Subject",{exact:true}).inputValue(),"Product Enquiry – FDM "+undecided.name);
 await page.goto(origin);await page.getByRole("combobox").fill("FD 767");
 assert.equal(await page.getByRole("option").first().getAttribute("href"),"/sewing-machines/overlock-machine");
 assert.equal(await page.locator(".machine-rail .group").first().locator("a").count(),19);
 assert.equal(await page.locator("#categories .cards").evaluate(el=>getComputedStyle(el).gap),"1px");
 const invalid=await page.request.post(origin+"/api/enquiry",{headers:{origin},data:{subject:" "}});
 assert.equal(invalid.status(),400);
 const foreign=await page.request.post(origin+"/api/enquiry",{headers:{origin:"https://example.org"},data:{}});
 assert.equal(foreign.status(),403);
 assert.deepEqual(errors,[]);
 console.log("Passed 19 details and restored photos, 15 families, all model choices, contact prefills, editable message, filters and scroll restoration, six gallery widths, SEO, Home search and carousel, and invalid submission rejection.");
}finally{await browser.close()}
