import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

// Exercise the production route against an isolated transport, with no outbound mail.
const source=readFileSync("app/api/enquiry/route.ts","utf8");
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const env={};
let provider=()=>{throw Error("unexpected provider call")};
const mod={exports:{}};
new Function("exports","require","process","fetch",js)(mod.exports,createRequire(import.meta.url),{env},(...args)=>provider(...args));
const url="http://localhost:3191/api/enquiry";
const data={email:"visitor@example.com",subject:"Machine enquiry",message:"Please send the machine details.",requestId:crypto.randomUUID()};
const send=(patch={})=>mod.exports.POST(new Request(url,{method:"POST",headers:{host:new URL(url).host,origin:new URL(url).origin,"content-type":"application/json"},body:JSON.stringify({...data,...patch})}));
assert.equal((await send()).status,503);
env.RESEND_API_KEY="test";env.ENQUIRY_FROM_EMAIL="showroom@example.com";
assert.equal((await send({email:"invalid"})).status,400);
provider=(endpoint,options)=>{
 assert.equal(endpoint,"https://api.resend.com/emails");
 const body=JSON.parse(options.body);
 assert.deepEqual(body.to,["mail@nareshsyndicate.com"]);
 assert.equal(body.reply_to,data.email);
 assert.equal(body.text,data.message);
 assert.equal(options.headers["Idempotency-Key"],data.requestId);
 return Response.json({id:"test-acceptance"});
};
assert.deepEqual(await (await send()).json(),{accepted:true});
provider=()=>Response.json({error:"test rejection"},{status:422});
assert.equal((await send()).status,502);
provider=()=>Response.json({});
assert.equal((await send()).status,502);
provider=()=>{throw new Error("test network error")};
assert.equal((await send()).status,502);
console.log("Enquiry transport checks passed: validation, unconfigured service, idempotency, provider acceptance, rejection and network failure. No live email sent.");
