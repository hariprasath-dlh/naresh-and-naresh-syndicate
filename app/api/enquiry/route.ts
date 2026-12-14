import {enquiryValidity} from "../../../data/enquiry-validation";
import {NextResponse} from "next/server";
const respond=(error:string,status:number)=>NextResponse.json({error},{status});
const attempts=new Map<string,{count:number;until:number}>();
export async function POST(request:Request){
  const origin=request.headers.get("origin");
  let source: URL;
  try {source=new URL(origin || "")} catch {return respond("Invalid submission origin.",403)}
  if(!["http:","https:"].includes(source.protocol) || source.host!==request.headers.get("host"))return respond("Invalid submission origin.",403);
  if(!request.headers.get("content-type")?.includes("application/json"))return respond("Invalid form format.",415);
  let input;
  try {input=await request.json()}catch{return respond("Invalid form data.",400)}
  const {name,phone,website,email,subject,message,requestId}=input || {};
  if(website || enquiryValidity(input || {}).includes(false) ||
     typeof requestId!=="string" || !/^[a-f0-9-]{36}$/i.test(requestId))return respond("Please check your name, phone, email, subject and message.",400);
  if(!process.env.WEB3FORMS_ACCESS_KEY)return respond("Direct email submission is unavailable. Please try again later.",503);
  const key=request.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
  const now=Date.now();
  for(const [ip,entry] of attempts)if(entry.until<=now)attempts.delete(ip);
  const limit=attempts.get(key)||{count:0,until:now+600000};
  if(limit.count>=6)return respond("Too many enquiries. Please try again later.",429);
  limit.count++;attempts.set(key,limit);
  return NextResponse.json({access_key:process.env.WEB3FORMS_ACCESS_KEY,name:name.trim(),phone:phone.trim(),email:email.trim(),subject:subject.trim(),message:message.trim()},{headers:{"Cache-Control":"no-store"}});
}
