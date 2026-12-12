"use client";
import { Heading } from "./Heading";
import { useMotion } from "./Interactive";

const suppliers = ["STRONG H","TONIY","EDGE","VEEHOLD"];
export function Brands() {
  const motion = useMotion();
  return <section className="brands"><Heading line="Quality begins with the right brands." title="Our Brands."/>
    <div className="gold-ribbon" ref={motion.ref} {...motion.events} onPointerMove={event=>{
      if(event.pointerType !== "mouse") return;
      const box=event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--glow-x",(event.clientX-box.left)+"px");
    }}>
      <div className="ribbon-face"><div className="brand-track" style={{animationPlayState:motion.running?"running":"paused"}}>
        {[0,1,2,3].map(copy=><div className="brand-set" key={copy} aria-hidden={copy>0 || undefined}>
          {suppliers.map((name,index)=><span key={name}><img src={"/images/client/"+(index+1)+".jpg"} alt={name} loading="lazy" width="104" height="34"/></span>)}
        </div>)}
      </div></div>{motion.button}
    </div>
  </section>;
}
