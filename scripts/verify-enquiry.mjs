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
const validators={};
new Function("exports",ts.transpileModule(readFileSync("data/enquiry-validation.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(validators);
const load=id=>id.endsWith("enquiry-validation")?validators:createRequire(import.meta.url)(id);
new Function("exports","require","process","fetch",js)(mod.exports,load,{env},(...args)=>provider(...args));
const url="http://localhost:3191/api/enquiry";
const data={name:"Test Visitor",phone:"+919000000000",email:"visitor@example.com",subject:"Machine enquiry",message:"Please send the machine details.",requestId:crypto.randomUUID()};
const send=(patch={})=>mod.exports.POST(new Request(url,{method:"POST",headers:{host:new URL(url).host,origin:new URL(url).origin,"content-type":"application/json"},body:JSON.stringify({...data,...patch})}));
assert.equal((await send()).status,503);
env.WEB3FORMS_ACCESS_KEY="test";
assert.equal((await send({email:"invalid"})).status,400);
assert.equal((await send({name:" "})).status,400);
assert.equal((await send({phone:"not a number"})).status,400);
assert.equal((await send({website:"spam"})).status,400);
assert.deepEqual(await (await send()).json(),{access_key:"test",name:data.name,phone:data.phone,email:data.email,subject:data.subject,message:data.message});
for(let i=0;i<5;i++)assert.equal((await send()).status,200);
assert.equal((await send()).status,429);
console.log("Passed validation, honeypot, configuration, payload and rate limiting.");
