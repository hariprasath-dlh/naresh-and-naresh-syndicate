import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright-core";
const items=JSON.parse(readFileSync("data/furniture.json","utf8"));
const origin=process.env.TEST_URL||"http://127.0.0.1:3191";
const browser=await chromium.launch({channel:"msedge"});
try{
 const page=await browser.newPage();
 const errors=[],sent=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(r.url().endsWith("/api/enquiry"))sent.push(r.method())});
 await page.goto(origin+"/furniture");
 assert.equal(await page.title(),"Garment Industry Furniture in Tiruppur | Naresh & Naresh Syndicate");
 assert.ok((await page.locator('link[rel=canonical]').getAttribute("href")).endsWith("/furniture"));
 assert.match(await page.locator('meta[name=robots]').getAttribute("content"),/noindex/);
 const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
 assert.deepEqual(graph[0].mainEntity.itemListElement.map(item=>item.name),items.map(item=>item.name));
 assert.equal(graph[1]["@type"],"BreadcrumbList");
 assert.equal(await page.locator(".furniture-card").count(),6);
 await page.locator(".drawing img").evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
 assert.ok(await page.getByRole("button",{name:/Book Furniture/}).isDisabled());
 for(const width of [320,390,768,1024,1440,1920]){
   await page.setViewportSize({width,height:740});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await page.locator(".furniture-gallery").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length),width>=1024?3:2);
   assert.equal(await page.locator(".furniture-gallery").evaluate(el=>getComputedStyle(el).backgroundImage),"none");
   assert.ok(await page.locator(".drawing img").evaluateAll(images=>images.every(image=>{
     const rect=image.getBoundingClientRect(),card=image.closest("button").getBoundingClientRect();
     return image.complete && image.naturalWidth>0 && Math.abs(rect.width-card.width)<1 && Math.abs(rect.height-rect.width*image.naturalHeight/image.naturalWidth)<1;
   })));
 }
 await page.setViewportSize({width:390,height:740});
 for(const name of ["Butterfly Table","Checking Table","Single Checking Table","Bench"]){
   const card=page.getByRole("button",{name,exact:true});await card.focus();await page.keyboard.press("Space");
   assert.equal(await card.getAttribute("aria-pressed"),"true");
 }
 await page.getByRole("button",{name:"View selection"}).click();
 await page.getByRole("button",{name:"Remove Checking Table",exact:true}).click();
 assert.ok(await page.getByText("3 selected").isVisible());
 await page.getByRole("link",{name:/Book Furniture/}).click();
 await page.getByRole("button",{name:"Preparing…"}).waitFor();
 await page.waitForFunction(()=>document.querySelector("#enquiry-message")?.readOnly===false);
 const subject=page.getByLabel("Subject",{exact:true}), message=page.getByLabel("Message",{exact:true});
 assert.equal(await subject.inputValue(),"Furniture Booking Enquiry – Multiple Furniture Items");
 const old=await message.inputValue();
 assert.match(old,/1\. Butterfly Table — Quantity: \[Type your count\]/);
 await message.fill("Please call before dispatch.\n"+old.replace("Thank you.","Thank you very much."));
 const quantity=page.getByLabel("Butterfly Table",{exact:true});
 await quantity.fill("0");assert.equal(await quantity.evaluate(el=>el.checkValidity()),false);
 await quantity.fill("12");await page.getByLabel("Single Checking Table",{exact:true}).fill("4");
 await page.getByLabel("Bench",{exact:true}).fill("2");
 assert.equal(await message.inputValue(),"Please call before dispatch.\n"+old.replace("[Type your count]","12").replace("[Type your count]","4").replace("[Type your count]","2").replace("Thank you.","Thank you very much."));
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto(origin+"/contact?furniture=stool,stool,unknown#enquiry");
 await page.waitForFunction(()=>!document.querySelector("#enquiry-message").readOnly);
 assert.equal(await subject.inputValue(),"Furniture Booking Enquiry – Stool");
 assert.equal(await page.locator(".booking-quantities input").count(),1);
 await page.goto(origin+"/furniture/bench");assert.match(page.url(),/\/furniture#bench$/);
 assert.deepEqual(errors,[]);assert.deepEqual(sent,[]);
 console.log("Passed six original images, order, full-width uncropped images, six viewport widths, keyboard selection, mobile summary/removal, booking destinations, editable prefills, quantity validation, edit preservation, legacy navigation and SEO. No automatic submission or browser errors.");
}finally{await browser.close()}
