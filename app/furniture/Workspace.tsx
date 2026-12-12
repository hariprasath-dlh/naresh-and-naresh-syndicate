"use client";
import {useState} from "react";
import {furniture} from "../../data/furniture";
export function Workspace(){
 const [ids,setIds]=useState<string[]>([]);
 const [expanded,expand]=useState(false);
 const selected=furniture.filter(item=>ids.includes(item.id));
 function toggle(id:string){setIds(previous=>previous.includes(id)?previous.filter(value=>value!==id):[...previous,id])}
 return <div className="workspace">
 <div className="blueprint-gallery">{furniture.map((item,index)=><article key={item.id} id={item.id} className="furniture-card">
 <button type="button" aria-pressed={ids.includes(item.id)} aria-labelledby={item.id+"-name"} aria-describedby={item.id+"-description"} onClick={()=>toggle(item.id)}>
 <span className="drawing"><span className="drawing-number">0{index+1}</span><span className="selection-mark" aria-hidden="true">{ids.includes(item.id)?"✓":"+"}</span>
 <img src={item.image} alt={item.name+" for garment production workspaces"} width={item.width} height={item.height} loading={index<3?"eager":"lazy"}/></span>
 <span className="drawing-caption"><strong id={item.id+"-name"}>{item.name}</strong><span id={item.id+"-description"}>{item.description}</span></span>
 </button></article>)}</div>
 <aside className="booking-summary" aria-label="Furniture booking summary" data-expanded={expanded}>
 <div className="booking-title"><h2>Your selection</h2><span aria-live="polite">{selected.length} selected</span>
 <button className="booking-toggle" aria-expanded={expanded} aria-controls="selected-furniture" onClick={()=>expand(!expanded)}>{expanded?"Hide":"View"} selection</button></div>
 <div id="selected-furniture"><ul>{furniture.map(item=>{
 const active=ids.includes(item.id);
 return <li key={item.id} data-active={active} aria-hidden={!active} inert={!active}><div><span>{item.name}</span><button aria-label={"Remove "+item.name} onClick={()=>toggle(item.id)}>×</button></div></li>
 })}</ul></div>
 {selected.length?<a className="btn" href={"/contact?furniture="+selected.map(item=>item.id).join(",")+"#enquiry"} onClick={()=>window.dispatchEvent(new CustomEvent("furniture_enquiry_click",{detail:{items:selected.map(item=>item.id)}}))}>Book Furniture ↗</a>:<button className="btn" disabled>Book Furniture ↗</button>}
 </aside></div>
}
