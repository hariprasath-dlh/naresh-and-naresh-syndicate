"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {categories,menus} from "../data/site";
import "./navigation.css";

const dockQuery="(max-width: 1000px), (hover: none), (pointer: coarse)";
export function Nav(){
  const path=usePathname();
  const [open,setOpen]=useState(-1);
  const sheet=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const [docked,setDocked]=useState(false);
  function dismiss(){
    sheet.current?.close();
    setOpen(-1);
    setDocked(false);
  }
  useEffect(()=>{
    const media=matchMedia(dockQuery);
    media.addEventListener("change",dismiss);
    window.addEventListener("pageshow",dismiss);
    return ()=>{media.removeEventListener("change",dismiss);window.removeEventListener("pageshow",dismiss)};
  },[]);
  function items(mobile:boolean){
    const current=(url:string)=>path===url?"page" as const:undefined;
    const link=(name:string,url:string)=><a key={url} href={url} aria-current={current(url)} onClick={dismiss}>{name}</a>;
    return <>{link("Home","/")}{link("About Us","/about-us")}{link("Our Service","/our-service")}
      {categories.map((category,i)=>{
        if(i>=2)return link(category.name,category.url);
        const id=(mobile?"dock":"rail")+"-submenu-"+i;
        return <div className="bridge-group" key={category.url}
          onPointerEnter={e=>{if(!mobile&&e.pointerType==="mouse")setOpen(i)}}
          onPointerLeave={()=>{if(!mobile)setOpen(-1)}}
          onBlur={e=>{if(!mobile&&!e.currentTarget.contains(e.relatedTarget))setOpen(-1)}}
          onKeyDown={e=>{
            if(e.key==="Escape" && !mobile){e.currentTarget.querySelector("button")?.focus();setOpen(-1)}
          }}>
          <div className="bridge-parent"><a href={category.url} aria-current={current(category.url)}
            aria-expanded={mobile?open===i:undefined} aria-controls={mobile?id:undefined}
            onClick={e=>{if(mobile&&open!==i){e.preventDefault();setOpen(i)}else dismiss()}}>
            {category.name}{mobile&&<span className="dropdown-mark" aria-hidden="true"/>}</a>
            {!mobile&&<button type="button" data-menu={i} aria-label={category.name+" submenu"} aria-expanded={open===i} aria-controls={id}
              onClick={e=>setOpen(e.detail>0?i:open===i?-1:i)}><span className="dropdown-mark" aria-hidden="true"/></button>}</div>
          <div className={"bridge-sub "+(open===i?"expanded":"")} id={id} inert={open!==i}><div>
            {link("All "+category.name,category.url)}{menus[i].map(item=>link(item.name,item.url))}
          </div></div>
        </div>
      })}{link("Contact","/contact")}</>
  }
  return <header className="bridge-header"><div className="wrap"><div className="brand"><img src="/images/logo.png" alt="Naresh & Naresh Syndicate"/></div></div>
    <nav className="bridge" aria-label="Main navigation"><div className="bridge-links">{items(false)}</div>
      <button className="dock-trigger" ref={trigger} aria-haspopup="dialog" aria-controls="navigation-sheet" aria-expanded={docked}
        onClick={()=>{setOpen(-1);sheet.current?.showModal();setDocked(true)}}>Menu <span aria-hidden="true">☰</span></button>
      <dialog ref={sheet} id="navigation-sheet" className="dock-sheet" aria-label="Menu"
        onClick={e=>{if(e.target===sheet.current)dismiss()}}
        onClose={()=>{setOpen(-1);setDocked(false);if(matchMedia(dockQuery).matches)trigger.current?.focus()}}>
        <div className="dock-body"><button className="dock-close" aria-label="Close menu" onClick={dismiss}>×</button>
          <div className="dock-links">{docked&&items(true)}</div></div>
      </dialog>
    </nav></header>
}
