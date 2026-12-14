import assert from "node:assert/strict";
import {chromium} from "playwright-core";
const origin=process.env.TEST_URL || "http://localhost:3191";
const browser=await chromium.launch({channel:"msedge"});
try {
 const context=await browser.newContext({permissions:["clipboard-read","clipboard-write"]});
 const page=await context.newPage();
 const errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 await page.goto(origin+"/contact",{waitUntil:"domcontentloaded"});
 const form=page.locator("#enquiry");
 const subject=form.getByRole("textbox",{name:"Subject",exact:true});
 for(const category of ["Product Enquiry","Technical Support","Spare Parts","General Enquiry"]){
   await form.getByRole("button",{name:category,exact:true}).click();
   await page.waitForFunction(value=>document.querySelector("#enquiry-subject")?.value===value,category+" – Naresh & Naresh Syndicate");
 }
 await subject.fill("My own enquiry");
 await form.getByRole("button",{name:"Spare Parts"}).click();
 assert.equal(await subject.inputValue(),"My own enquiry");
 for(const label of ["Full Name","Phone Number","Email Address","Subject","Message"])assert.ok(await form.getByRole("textbox",{name:label,exact:true}).isVisible());
 await page.locator(".help-details").getByRole("button",{name:"Copy",exact:true}).click();
 await page.getByText("Email copied!",{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),"mail@nareshsyndicate.com");
 assert.equal(await page.locator(".help-details a[href^=tel]").count(),2);
 for(const scope of [".help-details","footer"]){
   const offices=page.locator(scope+" .branch-details");
   assert.equal(await offices.count(),2);
   assert.deepEqual(await offices.locator("a[href^=tel]").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["tel:+919942915099","tel:+919842915090"]);
   assert.match(await offices.first().textContent(),/332, Durai Complex/);
   assert.match(await offices.last().textContent(),/444, Opposite to Kaadhir Salima Hall/);
   assert.equal(await offices.getByText("Sunday: Closed",{exact:true}).count(),2);
   assert.equal(await page.locator(scope+' a[href="mailto:mail@nareshsyndicate.com"]').count(),1);
 }
 assert.equal(await page.getByText("Use the contact form instead").getAttribute("href"),"#enquiry");
 const mapLinks=await page.locator(".help-location a").evaluateAll(nodes=>nodes.map(n=>n.href));
 assert.equal(mapLinks[0],mapLinks[1]);
 assert.equal(await page.locator(".help-location iframe").count(),1);
 for(const width of [320,768,1440]){
   await page.setViewportSize({width,height:820});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 assert.equal(await page.locator(".testimonial-group:not([aria-hidden]) .testimonial-card").count(),11); assert.deepEqual(errors,[]);
 console.log("Contact category typing, manual edits, required fields, clipboard, dial links, map destinations and responsive widths passed.");
}finally{await browser.close()}
