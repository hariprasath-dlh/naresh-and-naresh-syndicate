"use client";
import {enquiryValidity} from "../../data/enquiry-validation";
import {useEffect,useRef,useState} from "react";
export function EnquiryForm({initialSubject,initialMessage,product,model,animatePrefill=false,furnitureNames=[]}:{furnitureNames?:string[];animatePrefill?:boolean;initialSubject:string;initialMessage:string;product:string;model:string}){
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
 const [name,setName]=useState(""),[phone,setPhone]=useState(""),[category,setCategory]=useState("");
 // Treat route-provided product/furniture subjects as generated text until the
 // customer edits them, so selecting a category can replace the prefill too.
 const generated=useRef(initialSubject), typing=useRef(0);
 useEffect(()=>()=>cancelAnimationFrame(typing.current),[]);
 function choose(value:string){
   cancelAnimationFrame(typing.current);setCategory(value);
   if(subject && subject!==generated.current)return;
   const target=value+" – Naresh & Naresh Syndicate",start=performance.now();
   function step(now:number){
     const count=matchMedia("(prefers-reduced-motion: reduce)").matches?target.length:Math.ceil((now-start)/12);
     generated.current=target.slice(0,count);S(generated.current);
     if(count<target.length)typing.current=requestAnimationFrame(step);
   }
   step(start);
 }
 const valid=enquiryValidity({name,phone,email,subject,message});
 return <form id="enquiry" className="enquiry-form" data-category={category} onSubmit={async e=>{
   e.preventDefault();if(preparing||submitting.current)return;
   if(furnitureNames.some(name=>!/^[1-9][0-9]*$/.test(quantities[name]||""))){report("Enter a positive whole-number quantity for each selected item.");return}
   if(!subject.trim()||!message.trim()){report("Enter a subject and a message.");return}
   if(valid.includes(false)){report("Check the five required fields, including the phone number and email address.");return}
   submitting.current=true;B(true);report("");
   const payload=JSON.stringify([name,phone,email,subject,message]);
   if(payload!==attempt.current.payload)attempt.current={payload,id:crypto.randomUUID()};
   try{
    const res=await fetch("/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,phone,email,subject,message,website:new FormData(e.currentTarget).has("botcheck"),requestId:attempt.current.id})});
    const data=await res.json();
    if(!res.ok || !data.access_key){report(data.error||"Unable to prepare the enquiry.");return}
    const provider=await fetch("https://api.web3forms.com/submit",{
      method:"POST",headers:{Accept:"application/json"},
      body:new URLSearchParams(data),signal:AbortSignal.timeout(20000)
    });
    const result=await provider.json();
    if(!provider.ok || result.success!==true){report(result.message||"Web3Forms could not accept your enquiry.");return}
    report("Your enquiry was accepted for sending.");
    if(attempt.current.payload){window.dispatchEvent(new CustomEvent("generate_lead",{detail:{product,model}}));attempt.current.payload=""}
    cancelAnimationFrame(typing.current);generated.current="";setName("");setPhone("");E("");S("");M("");setCategory("");setQuantities({});
   }catch{report("Email acceptance could not be confirmed. Please check your connection before retrying.")}finally{submitting.current=false;B(false)}
 }}>
 <h2>How can we help?</h2><fieldset className="help-categories" disabled={preparing||busy}><legend>Enquiry category</legend>{["Product Enquiry","Technical Support","Spare Parts","General Enquiry"].map(item=><button key={item} type="button" aria-pressed={category===item} onClick={()=>choose(item)}>{item}</button>)}</fieldset>
 <progress aria-label="Completed required fields" max={5} value={valid.filter(Boolean).length}/>
 <input className="help-trap" aria-hidden="true" tabIndex={-1} autoComplete="off" type="checkbox" name="botcheck"/>
 {[
  {label:"Full Name",type:"text",value:name,set:setName,placeholder:"Enter your full name",auto:"name",max:120},
  {label:"Phone Number",type:"tel",value:phone,set:setPhone,placeholder:"Enter your phone number",auto:"tel",max:32},
  {label:"Email Address",type:"email",value:email,set:E,placeholder:"yourname@example.com",auto:"email",max:254},
  {label:"Subject",type:"text",value:subject,set:(v:string)=>{cancelAnimationFrame(typing.current);generated.current="";S(v)},placeholder:"What can we help you with?",auto:"off",max:240}
 ].map((field,i)=><label className="help-field" key={field.label}><span>{field.label}</span><input name={["name","phone","email","subject"][i]} aria-label={field.label} id={i===3?"enquiry-subject":undefined} type={field.type} autoComplete={field.auto} maxLength={field.max} required readOnly={busy||(i===3&&preparing)} value={field.value} placeholder={field.placeholder} onChange={e=>field.set(e.target.value)}/>{valid[i]&&<i aria-hidden="true">✓</i>}</label>)}
 <label className="help-field"><span>Message</span><textarea aria-label="Message" id="enquiry-message" readOnly={preparing||busy} required maxLength={5000} rows={5} placeholder="Tell us about your requirements..." value={message} onChange={e=>M(e.target.value)}/>{valid[4]&&<i aria-hidden="true">✓</i>}</label>
 {furnitureNames.length>0&&<fieldset className="booking-quantities" disabled={preparing||busy}><legend>Furniture quantities</legend>{furnitureNames.map((name,index)=><label key={name}>{name}<input type="text" inputMode="numeric" pattern="[1-9][0-9]*" required value={quantities[name]||""} onChange={e=>{
   if(/^[0-9]*$/.test(e.target.value))updateQuantity(name,index,e.target.value);
 }}/></label>)}</fieldset>}
 <button className="btn help-send" disabled={busy||preparing}>{preparing?"Preparing…":busy?"Sending…":"Send Message"} <span aria-hidden="true">➤</span></button>
 <p role="status">{status}</p></form>
}
