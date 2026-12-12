"use client";
import {useEffect, useRef, useState} from "react";
import {useMotion} from "../../components/Interactive";
import offerings from "./offerings.json";

export function ServiceDial(){
  const motion = useMotion();
  const [active,setActive] = useState(0);
  useEffect(()=>{
    if(!motion.running) return;
    const timer = window.setInterval(()=>setActive(value=>(value+1)%offerings.length),900);
    return ()=>clearInterval(timer);
  },[motion.running]);
  return <div className="service-dial" ref={motion.ref} {...motion.events}
    data-running={motion.running} onPointerMove={e=>{
      if(e.pointerType!=="mouse") return;
      const box=e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--nudge",((e.clientX-box.left)/box.width*4-2)+"px");
    }}>
    <svg className="dial-rings" viewBox="0 0 240 240" fill="none" aria-hidden="true">
      <circle cx="120" cy="120" r="115"/><circle className="dial-ticks" cx="120" cy="120" r="98" strokeDasharray="1 7"/>
      <circle cx="120" cy="120" r="79"/><circle className="dial-marker" cx="120" cy="120" r="82" strokeDasharray="16 500"/>
    </svg>
    <div className="dial-core" aria-hidden="true"><span key={active}>0{active+1}</span></div>
    {offerings.map((item,index)=><span key={item.id} className={"dial-label dial-side-"+index} data-active={active===index}>{item.name}</span>)}
    {motion.button}
  </div>;
}

export function Stack({children}:{children:React.ReactNode}){
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const cards=Array.from(root.current!.querySelectorAll<HTMLElement>(".index-card"));
    function measure(){
      cards.forEach((card,index)=>{
        // Tall cards pin only once their bottom, including both CTAs, is visible.
        const offset=Math.min(12+index*12,document.documentElement.clientHeight-card.offsetHeight-12);
        card.style.setProperty("--pin",offset+"px");
      });
    }
    measure();
    const observer=new ResizeObserver(measure);
    cards.forEach(card=>observer.observe(card));
    window.addEventListener("resize",measure);
    return ()=>{observer.disconnect();window.removeEventListener("resize",measure)};
  },[]);
  return <div className="service-stack" ref={root}>{children}</div>;
}

export function ServiceEvents(){
  useEffect(()=>{
    window.dispatchEvent(new CustomEvent("service_page_view",{detail:{page:location.pathname}}));
    function intent(e:MouseEvent){
      const link=e.target instanceof Element?e.target.closest<HTMLAnchorElement>("a[data-service-event]"):null;
      if(link)window.dispatchEvent(new CustomEvent(link.dataset.serviceEvent!,{detail:{page:location.pathname,service:link.dataset.service, destination:link.getAttribute("href")}}));
    }
    document.addEventListener("click",intent);
    return ()=>document.removeEventListener("click",intent);
  },[]);
  return null;
}
