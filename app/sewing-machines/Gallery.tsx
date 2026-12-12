"use client";
import {useEffect,useState} from "react";
import type {Machine} from "../../data/sewing";
const filters=["All Machines","Stitching","Specialised operations","Preparation","Finishing","Inspection"];
const storageKey="sewing-showroom-return";
export function Gallery({items,filterable=false}:{items:Machine[];filterable?:boolean}){
 const [active,setActive]=useState(filters[0]);
 useEffect(()=>{
   if(!filterable)return;
   const read=()=>{const f=new URLSearchParams(location.search).get("application");setActive(filters.includes(f||"")?f!:filters[0])};
   read();window.addEventListener("popstate",read);
   return ()=>window.removeEventListener("popstate",read);
 },[filterable]);
 useEffect(()=>{
   if(!filterable || !new URLSearchParams(location.search).has("restore"))return;
   const url=new URL(location.href);
   if((url.searchParams.get("application")||filters[0])!==active)return;
   const frame=requestAnimationFrame(()=>{try{const saved=JSON.parse(sessionStorage.getItem(storageKey)||"null");if(saved)window.scrollTo(0,saved.y)}catch{}url.searchParams.delete("restore");history.replaceState(history.state,"",url)});
   return ()=>cancelAnimationFrame(frame);
 },[active,filterable]);
 function choose(label:string){
   const url=new URL(location.href);
   if(label===filters[0])url.searchParams.delete("application");else url.searchParams.set("application",label);
   history.replaceState(history.state,"",url);setActive(label);
 }
 function remember(){if(filterable)try{sessionStorage.setItem(storageKey,JSON.stringify({filter:active,y:scrollY}))}catch{}}
 return <>{filterable&&<div className="show-filters" role="group" aria-label="Filter machines by application">{filters.map(label=><button key={label} aria-pressed={active===label} onClick={()=>choose(label)}>{label}</button>)}</div>}
 <div className="show-grid">{items.filter(m=>active===filters[0]||m.application===active).map(m=><a key={m.slug} className="show-card" href={"/sewing-machines/"+m.slug} onClick={remember}>
 <div className="show-photo"><img src={m.image} alt={m.name} width={m.width} height={m.height} loading="lazy"/></div><small>{m.family}</small><h2>{m.name}<span aria-hidden="true">↗</span></h2><p>{m.use}</p></a>)}</div></>;
}
export function CatalogueBack(){
 const [href,setHref]=useState("/sewing-machines");
 useEffect(()=>{try{const saved=JSON.parse(sessionStorage.getItem(storageKey)||"null");if(saved){const q=new URLSearchParams({restore:"1"});if(filters.includes(saved.filter)&&saved.filter!==filters[0])q.set("application",saved.filter);setHref("/sewing-machines?"+q)}}catch{}},[]);
 return <a className="catalogue-back" href={href}>← Back to Sewing Machines</a>;
}
export function ProductEnquiry({machine}:{machine:Machine}){
 const [model,setModel]=useState(machine.models.length===1?machine.models[0]:"");
 const query=new URLSearchParams({product:machine.slug});if(model)query.set("model",model);
 return <div className="product-enquiry">{machine.models.length>1&&<label>Model<select aria-label="Model" value={model} onChange={e=>setModel(e.target.value)}><option value="">Model not decided</option>{machine.models.map(m=><option key={m}>{m}</option>)}</select></label>}
 <a className="btn" href={"/contact?"+query+"#enquiry"} onClick={()=>window.dispatchEvent(new CustomEvent("product_enquiry_click",{detail:{product:machine.slug,model}}))}>Enquire Now ↗</a></div>;
}
