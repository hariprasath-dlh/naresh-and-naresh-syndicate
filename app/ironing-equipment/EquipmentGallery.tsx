"use client";
import {useEffect,useRef,useState} from "react";
type Panel={slug:string;name:string;image:string;card:string;width:number;height:number};
const key="ironing-showroom-position";
export function EquipmentGallery({items}:{items:Panel[]}){
 const [active,setActive]=useState(items[0].slug);
 const gallery=useRef<HTMLDivElement>(null);
 const [allowed,setAllowed]=useState(false);
 const [hovered,setHovered]=useState(false);
 const [pressed,setPressed]=useState(false);
 const [focused,setFocused]=useState(false);
 useEffect(()=>{
   const motion=matchMedia("(prefers-reduced-motion: reduce)");
   let visible=false;
   const update=()=>setAllowed(visible && !document.hidden && !motion.matches);
   const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
   observer.observe(gallery.current!);
   motion.addEventListener("change",update);
   document.addEventListener("visibilitychange",update);
   const release=()=>setPressed(false);
   window.addEventListener("pointerup",release);
   window.addEventListener("pointercancel",release);
   return ()=>{
     observer.disconnect();motion.removeEventListener("change",update);
     document.removeEventListener("visibilitychange",update);
     window.removeEventListener("pointerup",release);window.removeEventListener("pointercancel",release);
   };
 },[]);
 useEffect(()=>{
   if(!allowed||hovered||pressed||focused)return;
   const timer=window.setTimeout(()=>{
     const index=items.findIndex(item=>item.slug===active);
     setActive(items[(index+1)%items.length].slug);
   },2000);
   return ()=>clearTimeout(timer);
 },[active,allowed,hovered,pressed,focused,items]);
 useEffect(()=>{
   const restore=()=>{
     const params=new URLSearchParams(location.search);
     const slug=params.get("equipment");
     if(items.some(item=>item.slug===slug))setActive(slug!);

   };
   restore();window.addEventListener("popstate",restore);return ()=>window.removeEventListener("popstate",restore);
 },[items]);
 useEffect(()=>{
   const url=new URL(location.href);
   if(!url.searchParams.has("return") || url.searchParams.get("equipment")!==active)return;
   let cancelled=false;
   let frame=0;
   document.fonts.ready.then(()=>{
     if(cancelled)return;
     frame=requestAnimationFrame(()=>{
       try{
         const saved=JSON.parse(sessionStorage.getItem(key)||"null");
         if(saved?.slug===active && Number.isFinite(saved.y))scrollTo({top:saved.y,behavior:"instant"});
       }catch{}
       url.searchParams.delete("return");
       history.replaceState(history.state,"",url);
     });
   });
   return ()=>{cancelled=true;cancelAnimationFrame(frame)};
 },[active]);
 function select(slug:string){setActive(slug);const url=new URL(location.href);url.searchParams.set("equipment",slug);history.replaceState(history.state,"",url)}
 function remember(slug:string){try{sessionStorage.setItem(key,JSON.stringify({slug,y:scrollY}))}catch{}}
 return <div className="equipment-gallery" ref={gallery}
   onPointerEnter={e=>setHovered(e.pointerType==="mouse"||e.pointerType==="pen")}
   onPointerLeave={()=>setHovered(false)} onPointerDown={()=>setPressed(true)}
   onFocus={()=>setFocused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}>{items.map((item,index)=>{
   const selected=item.slug===active,link="/ironing-equipment/"+item.slug;
   return <article className="equipment-panel" key={item.slug} data-open={selected}>
     <h3><button type="button" aria-expanded={selected} aria-controls={item.slug+"-details"} onClick={()=>select(item.slug)}><small>0{index+1}</small>{item.name}</button></h3>
     {selected?<a className="equipment-photo" href={link} aria-label={"Explore "+item.name} onClick={()=>remember(item.slug)}><img src={item.image} alt={item.name} width={item.width} height={item.height}/></a>:
       <button className="equipment-photo" aria-label={"Expand "+item.name} onClick={()=>select(item.slug)}><img src={item.image} alt="" width={item.width} height={item.height}/></button>}
     <div id={item.slug+"-details"} hidden={!selected}><p>{item.card}</p><a className="btn" href={link} onClick={()=>remember(item.slug)}>Explore Equipment ↗</a></div>
   </article>
 })}</div>
}
export function EnquireLink({slug}:{slug:string}){
 return <a className="btn" href={"/contact?equipment="+slug+"#enquiry"} onClick={()=>window.dispatchEvent(new CustomEvent("product_enquiry_click",{detail:{product:slug,model:""}}))}>Enquire Now ↗</a>
}
