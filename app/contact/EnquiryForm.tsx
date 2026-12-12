"use client";
import {useEffect,useRef,useState} from "react";
export function EnquiryForm({initialSubject,initialMessage,canSend,product,model,animatePrefill=false,furnitureNames=[]}:{furnitureNames?:string[];animatePrefill?:boolean;initialSubject:string;initialMessage:string;canSend:boolean;product:string;model:string}){
 const [subject,S]=useState(initialSubject),[message,M]=useState(initialMessage),[email,E]=useState(""),[status,report]=useState(""),[busy,B]=useState(false);
 const [quantities,setQuantities]=useState<Record<string,string>>({});
 function updateQuantity(name:string,index:number,value:string){
   setQuantities(old=>({...old,[name]:value}));
   M(previous=>{
     // Only replace the quantity token, preserving customer edits around it.
     const token=value || "[Type your count]";
     const marker=name+" — Quantity: ";
     // A product name can be the suffix of another (Checking Table / Single Checking Table).
     const candidates=[...furnitureNames].sort((a,b)=>b.length-a.length);
     const pattern=new RegExp("("+candidates.join("|")+") — Quantity: ","g");
     const match=Array.from(previous.matchAll(pattern)).find(entry=>entry[1]===name);
     const at=match?.index ?? -1;
     if(at<0)return previous.trimEnd()+"\n"+(index+1)+". "+marker+token;
     const start=at+marker.length;
     const tail=previous.slice(start);
     const old=tail.match(/^(?:\[Type your count\]|[0-9]+)/)?.[0] || "";
     return previous.slice(0,start)+token+tail.slice(old.length);
   });
 }
 const attempt=useRef({payload:"",id:""});
 const [preparing,prepare]=useState(animatePrefill);
 const submitting=useRef(false);
 useEffect(()=>{
   if(!animatePrefill)return;
   const media=matchMedia("(prefers-reduced-motion: reduce)");
   let frame=0;
   const finish=()=>{media.removeEventListener("change",finish);cancelAnimationFrame(frame);S(initialSubject);M(initialMessage);prepare(false)};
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
   if(furnitureNames.some(name=>!/^[1-9][0-9]*$/.test(quantities[name]||""))){report("Enter a positive whole-number quantity for each selected item.");return}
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
 {furnitureNames.length>0&&<fieldset className="booking-quantities" disabled={preparing||busy}><legend>Furniture quantities</legend>{furnitureNames.map((name,index)=><label key={name}>{name}<input type="text" inputMode="numeric" pattern="[1-9][0-9]*" required value={quantities[name]||""} onChange={e=>{
   if(/^[0-9]*$/.test(e.target.value))updateQuantity(name,index,e.target.value);
 }}/></label>)}</fieldset>}
 {canSend&&<label>Your email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>E(e.target.value)}/></label>}
 <label htmlFor="enquiry-subject">Subject</label><input id="enquiry-subject" readOnly={preparing} required maxLength={240} value={subject} onChange={e=>S(e.target.value)}/>
 <label htmlFor="enquiry-message">Message</label><textarea id="enquiry-message" readOnly={preparing} required maxLength={5000} rows={6} value={message} onChange={e=>M(e.target.value)}/>
 <button className="btn" disabled={busy||preparing}>{preparing?"Preparing…":canSend?(busy?"Sending…":"Send enquiry"):"Open in email app"}</button>
 {canSend&&!preparing&&!furnitureNames.length&&<a href={draft}>Use your email app</a>}<p role="status">{status}</p></form>
}
