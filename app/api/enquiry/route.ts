import {NextResponse} from "next/server";
const respond=(error:string,status:number)=>NextResponse.json({error},{status});
export async function POST(request:Request){
  const origin=request.headers.get("origin");
  let source: URL;
  try {source=new URL(origin || "")} catch {return respond("Invalid submission origin.",403)}
  if(!["http:","https:"].includes(source.protocol) || source.host!==request.headers.get("host"))return respond("Invalid submission origin.",403);
  if(!request.headers.get("content-type")?.includes("application/json"))return respond("Invalid form format.",415);
  let input;
  try {input=await request.json()}catch{return respond("Invalid form data.",400)}
  const {email,subject,message,requestId}=input || {};
  if(typeof email!=="string" || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
     typeof subject!=="string" || !subject.trim() || subject.length>240 || /[\r\n]/.test(subject) ||
     typeof message!=="string" || !message.trim() || message.length>5000 ||
     typeof requestId!=="string" || !/^[a-f0-9-]{36}$/i.test(requestId))return respond("Please check your email, subject and message.",400);
  if(!process.env.RESEND_API_KEY || !process.env.ENQUIRY_FROM_EMAIL)return respond("Direct email submission is unavailable. Use your email app to send this enquiry.",503);
  try {
    const result=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":requestId},body:JSON.stringify({from:process.env.ENQUIRY_FROM_EMAIL,to:["mail@nareshsyndicate.com"],reply_to:email,subject,text:message}),signal:AbortSignal.timeout(12000)});
    if(result.ok && typeof (await result.json()).id==="string")return NextResponse.json({accepted:true});
  }catch{}
  return respond("Email acceptance could not be confirmed. Check the address and retry, or use your email app.",502);
}
