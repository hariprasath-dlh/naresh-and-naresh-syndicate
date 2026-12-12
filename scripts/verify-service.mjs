import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright-core";

const origin=process.env.TEST_URL || "http://localhost:3191";
const offers=JSON.parse(readFileSync("app/our-service/offerings.json"));
const browser=await chromium.launch({channel:"msedge"});
try {
 const page=await browser.newPage();
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 await page.addInitScript(()=>{window.serviceTests=[];for(const type of ["service_page_view","service_category_click","service_enquiry_click","generate_lead"])window.addEventListener(type,e=>window.serviceTests.push([type,e.detail]))});
 await page.goto(origin+"/our-service");
 await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.title(),"Garment Machinery Sales & Service in Tiruppur | Naresh & Naresh Syndicate");
 assert.deepEqual(await page.locator("h1").allTextContents(),["Our Service."]);
 assert.equal(await page.locator('nav [aria-current=page]').innerText(),"Our Service");
 assert.equal(await page.locator("main img,main form,main dialog,.gold-ribbon,.testimonial-marquee").count(),0);
 assert.deepEqual(await page.locator(".dial-label").allTextContents(),offers.map(o=>o.name));
 const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
 assert.equal(graph[2].provider["@id"],graph[0]["@id"]);
 assert.equal(graph[2].hasOfferCatalog.itemListElement.length,4);
 assert.match(await page.locator('link[rel=canonical]').getAttribute("href"),/\/our-service$/);
 await page.waitForFunction(()=>document.querySelector(".service-dial").dataset.running==="true");
 const sequence=await page.evaluate(()=>new Promise(resolve=>{
   const el=document.querySelector(".dial-core"),seen=[el.textContent];
   const obs=new MutationObserver(()=>{seen.push(el.textContent);if(seen.length===5){obs.disconnect();resolve(seen)}});
   obs.observe(el,{childList:true,subtree:true});
 }));
 for(let i=1;i<sequence.length;i++)assert.equal(Number(sequence[i]),Number(sequence[i-1])%4+1);
 for(const width of [320,375,768,1024,1440,1920]){
   await page.setViewportSize({width,height:width<400?600:840});
   await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+width);
   const overlap=await page.locator(".dial-label,.dial-core").evaluateAll(nodes=>nodes.some((a,i)=>nodes.slice(i+1).some(b=>{
    const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top;
   })));
   assert.equal(overlap,false);
   const metrics=await page.locator(".index-card").evaluateAll(nodes=>nodes.map(el=>({start:el.getBoundingClientRect().top+scrollY,height:el.offsetHeight,top:parseFloat(getComputedStyle(el).top)})));
   for(const i of [0,1,2,3,2,1,0]){
     const {start,top}=metrics[i];
     await page.evaluate(y=>scrollTo({top:y,behavior:"instant"}),start-top+2);
     const card=page.locator(".index-card").nth(i);
     const rect=await card.boundingBox();
     assert.ok(Math.abs(rect.y-top)<5,"sticky offset "+width+" card "+i);
     const exposed=await card.locator(".index-actions a").last().evaluate(el=>{
       const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
       return r.bottom<=innerHeight && el.contains(hit);
     });
     assert.ok(exposed,"CTA obscured at "+width+" card "+i);
   }
 }
 await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
 await page.locator('.service-jumps a').nth(2).click();
 await page.waitForURL("**/our-service#machine-spares-service");
 const spares=page.locator(".index-card").nth(2);
 for(const [i,item] of offers.entries()){
   const card=page.locator(".index-card").nth(i);
   assert.deepEqual(await card.locator("li").allTextContents(),item.items);
   assert.deepEqual(await card.locator(".index-detail p").allTextContents(),item.paragraphs);
   for(const link of await card.locator("a").all()){
     const href=await link.getAttribute("href");
     if(href.startsWith("/contact"))assert.equal(new URL(href,origin).searchParams.get("service"),item.id);
     assert.ok((await page.request.get(origin+href)).ok(),href);
   }
 }
 const request=spares.getByText("Request Service",{exact:true});
 await request.focus();
 await page.keyboard.press("Tab");
 await page.keyboard.press("Shift+Tab");
 assert.ok(await request.evaluate(el=>el===document.activeElement && el.contains(document.elementFromPoint(el.getBoundingClientRect().left+5,el.getBoundingClientRect().top+5))));
 await page.evaluate(()=>window.addEventListener("pagehide",()=>sessionStorage.setItem("service-events",JSON.stringify(window.serviceTests)),{once:true}));
 await request.click();
 assert.equal(new URL(page.url()).pathname,"/contact");
 const events=await page.evaluate(()=>JSON.parse(sessionStorage.getItem("service-events")));
 assert.ok(events.some(([name])=>name==="service_page_view"));
 assert.ok(events.some(([name,data])=>name==="service_category_click" && data.service==="machine-spares-service"));
 assert.ok(events.some(([name,data])=>name==="service_enquiry_click" && data.service==="machine-spares-service"));
 assert.ok(!events.some(([name])=>name==="generate_lead"));
 await Promise.all([page.waitForURL("**/our-service#machine-spares-service"),page.goBack()]);
 assert.match(page.url(),/our-service#machine-spares-service$/);
 await page.emulateMedia({reducedMotion:"reduce"});
 assert.equal(await spares.evaluate(el=>getComputedStyle(el).position),"relative");
 assert.equal(await page.locator(".dial-ticks").evaluate(el=>getComputedStyle(el).animationName),"none");
 assert.deepEqual(errors,[]);
 console.log("Service checks passed: dial cycle, six widths, forward/reverse scroll, CTA visibility, product links, contact context, back navigation, reduced motion and SEO.");
} finally {await browser.close()}
