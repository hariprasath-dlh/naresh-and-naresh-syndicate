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
  if(website || typeof name!=="string" || !name.trim() || name.length>120 || /[\x00-\x1f]/.test(name) || typeof phone!=="string" || phone.length>32 || !/^(?=(?:\D*\d){7,15}\D*$)[+() \d-]+$/.test(phone) || typeof email!=="string" || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
     typeof subject!=="string" || !subject.trim() || subject.length>240 || /[\r\n]/.test(subject) ||
     typeof message!=="string" || !message.trim() || message.length>5000 ||
     typeof requestId!=="string" || !/^[a-f0-9-]{36}$/i.test(requestId))return respond("Please check your name, phone, email, subject and message.",400);
  if(!process.env.RESEND_API_KEY || !process.env.ENQUIRY_FROM_EMAIL)return respond("Direct email submission is unavailable. Use your email app to send this enquiry.",503);
  const key=request.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
  const now=Date.now();
  for(const [ip,entry] of attempts)if(entry.until<=now)attempts.delete(ip);
  const limit=attempts.get(key)||{count:0,until:now+600000};
  if(limit.count>=6)return respond("Too many enquiries. Please try again later.",429);
  limit.count++;attempts.set(key,limit);
  try {
    const result=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":requestId},body:JSON.stringify({from:process.env.ENQUIRY_FROM_EMAIL,to:["mail@nareshsyndicate.com"],reply_to:email,subject,text:["Full Name: "+name.trim(),"Phone Number: "+phone.trim(),"Email Address: "+email.trim(),"Subject: "+subject.trim(),"",message.trim()].join("\n")}),signal:AbortSignal.timeout(12000)});
    if(result.ok && Boolean((await result.json()).id?.trim()))return NextResponse.json({accepted:true});
  }catch{}
  return respond("Email acceptance could not be confirmed. Check the address and retry, or use your email app.",502);
}
