"use client";
import {useEffect,useRef} from "react";

export function Circuit({children}:{children:React.ReactNode}){
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=root.current!;
    const nodes=Array.from(element.querySelectorAll<HTMLElement>(".power-node"));
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, visible=false;
    let positions:number[]=[];
    function measure(){
      const top=element.getBoundingClientRect().top;
      positions=nodes.map(node=>{
        const rect=node.getBoundingClientRect();
        return rect.top+rect.height/2-top;
      });
      element.style.setProperty("--start",positions[0]+"px");
      element.style.setProperty("--length",(positions[positions.length-1]-positions[0])+"px");
      update();
    }
    function update(){
      frame=0;
      if(!visible || document.hidden)return;
      const cursor=innerHeight*.55-element.getBoundingClientRect().top;
      const length=positions[positions.length-1]-positions[0];
      const progress=media.matches?1:Math.max(0,Math.min(1,(cursor-positions[0])/length));
      element.style.setProperty("--progress",String(progress));
      nodes.forEach((node,i)=>{node.dataset.lit=String(media.matches||cursor>=positions[i])});
    }
    function schedule(){if(visible&&!frame&&!media.matches&&!document.hidden)frame=requestAnimationFrame(update)}
    const resize=new ResizeObserver(measure);
    resize.observe(element);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)measure()});
    observer.observe(element);
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",measure);
    media.addEventListener("change",measure);
    document.addEventListener("visibilitychange",update);
    return ()=>{observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",measure);media.removeEventListener("change",measure);document.removeEventListener("visibilitychange",update)};
  },[]);
  return <div className="power-circuit" ref={root} onClick={e=>{
    const link=(e.target as Element).closest<HTMLAnchorElement>("a[data-machine]");
    if(link)window.dispatchEvent(new CustomEvent("product_enquiry_click",{detail:{product:link.dataset.machine,model:""}}));
  }}><span className="power-line" aria-hidden="true"/>{children}</div>;
}
