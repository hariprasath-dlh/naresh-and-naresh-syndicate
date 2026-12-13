"use client";
import {useState} from "react";
import {address,maps} from "../../data/site";
export function ContactDetails(){
 const [notice,setNotice]=useState("");
 async function copyEmail(){
  try{
   await navigator.clipboard.writeText("mail@nareshsyndicate.com");
   setNotice("Email copied!");
   window.dispatchEvent(new CustomEvent("machinery-contact-intent",{detail:{channel:"email_copy",page:"/contact"}}));
  }catch{setNotice("Copy unavailable. Select the email address to copy it manually.")}
 }
 return <address className="help-details"><div><small>Call our team</small><a href="tel:+919942915099">+91 99429 15099</a><a href="tel:+919842915090">+91 98429 15090</a></div><div><small>Email</small><button type="button" onClick={copyEmail}>mail@nareshsyndicate.com <span aria-hidden="true">⧉</span></button><span role="status" key={notice}>{notice}</span></div><div><small>Visit the showroom</small><a href={maps} target="_blank" rel="noopener noreferrer">{address} ↗</a></div></address>
}
