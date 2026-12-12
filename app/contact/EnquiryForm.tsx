"use client";
import {useEffect,useRef,useState} from "react";
export function EnquiryForm({initialSubject,initialMessage,canSend,product,model,animatePrefill=false}:{animatePrefill?:boolean;initialSubject:string;initialMessage:string;canSend:boolean;product:string;model:string}){
 const [subject,S]=useState(initialSubject),[message,M]=useState(initialMessage),[email,E]=useState(""),[status,report]=useState(""),[busy,B]=useState(false);
 const attempt=useRef({payload:"",id:""});
 const [preparing,prepare]=useState(animatePrefill);
 const submitting=useRef(false);
 useEffect(()=>{
   if(!animatePrefill)return;
   const media=matchMedia("(prefers-reduced-motion: reduce)");
   let frame=0;
   const finish=()=>{cancelAnimationFrame(frame);S(initialSubject);M(initialMessage);prepare(false)};
   if(media.matches){finish();return}
   const start=performance.now();
   S("");M("");prepare(true);
   function type(now:number){
     const count=Math.floor(Math.min(1,(now-start)/1250)*(initialSubject.length+initialMessage.length));
     S(initialSubject.slice(0,count));M(initialMessage.slice(0,Math.max(0,count-initialSubject.length)));
     if(now-start<1250)frame=requestAnimationFrame(type);else finish();
   }
   frame=requestAnimationFrame(type);
   media.addEventListener("change",finish);
   return ()=>{cancelAnimationFrame(frame);media.removeEventListener("change",finish)};
 },[animatePrefill,initialSubject,initialMessage]);
 const draft="mailto:mail@nareshsyndicate.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(message);
 return <form id="enquiry" className="enquiry-form" onSubmit={async e=>{
   e.preventDefault();if(preparing||submitting.current)return;
   if(!subject.trim()||!message.trim()){report("Enter a subject and a message.");return}
   if(!canSend){location.href=draft;report("Finish sending your enquiry in your email app.");return}
   submitting.current=true;B(true);report("");
   const payload=JSON.stringify([email,subject,message]);
   if(payload!==attempt.current.payload)attempt.current={payload,id:crypto.randomUUID()};
   try{
    const res=await fetch("/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,subject,message,requestId:attempt.current.id})});
    const data=await res.json();
    if(!res.ok || !data.accepted){report(data.error||"Email acceptance could not be confirmed.");return}
    report("Your enquiry was accepted for sending.");
    if(attempt.current.payload){window.dispatchEvent(new CustomEvent("generate_lead",{detail:{product,model}}));attempt.current.payload=""}
    M("");
   }catch{report("Email acceptance could not be confirmed. You can try again or use your email app.")}finally{submitting.current=false;B(false)}
 }}>
 {canSend&&<label>Your email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>E(e.target.value)}/></label>}
 <label htmlFor="enquiry-subject">Subject</label><input id="enquiry-subject" readOnly={preparing} required maxLength={240} value={subject} onChange={e=>S(e.target.value)}/>
 <label htmlFor="enquiry-message">Message</label><textarea id="enquiry-message" readOnly={preparing} required maxLength={5000} rows={6} value={message} onChange={e=>M(e.target.value)}/>
 <button className="btn" disabled={busy||preparing}>{preparing?"Preparing…":canSend?(busy?"Sending…":"Send enquiry"):"Open in email app"}</button>
 {canSend&&!preparing&&<a href={draft}>Use your email app</a>}<p role="status">{status}</p></form>
}
