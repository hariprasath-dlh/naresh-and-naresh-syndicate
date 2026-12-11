"use client";
import { useEffect, useRef } from "react";
import { useMotion } from "./Interactive";

type Product = { name: string; url: string; image: string };
export function MachineryCarousel({ products }: { products: Product[] }) {
  const motion = useMotion();
  const rail = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLProgressElement>(null);
  const idleUntil = useRef(0);
  function sync() {
    const el = rail.current, width = group.current?.offsetWidth;
    if (!el || !width || !progress.current) return;
    if (el.scrollLeft >= width) el.scrollLeft %= width;
    progress.current.value = el.scrollLeft / width;
  }
  function step(direction: number) {
    const el = rail.current, row = group.current;
    if (!el || !row) return;
    const stride = row.offsetWidth / products.length;
    el.scrollLeft = ((Math.round(el.scrollLeft / stride) + direction + products.length) % products.length) * stride;
    idleUntil.current = performance.now() + 2000;
    sync();
  }
  useEffect(() => {
    if (!motion.running) return;
    let frame = 0, previous = performance.now(), remainder = 0;
    function tick(now: number) {
      if (now >= idleUntil.current && rail.current) {
        remainder += Math.min(now - previous, 100) * 0.026;
        const pixels = Math.floor(remainder);
        if (pixels) {
          rail.current.scrollLeft += pixels;
          remainder -= pixels;
          sync();
        }
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [motion.running]);
  return <div ref={motion.ref} className="machinery-carousel" role="region" aria-label="Explore machinery">
    <div className="machine-shell">
      <button className="control previous" aria-label="Previous machine" onClick={() => step(-1)}>←</button>
      <div className="rail machine-rail" ref={rail} tabIndex={0} aria-label="Machinery products" onScroll={sync} {...motion.events}
        onTouchEnd={() => { idleUntil.current = performance.now() + 2500; motion.events.onPointerLeave(); }}
        onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); step(e.key === "ArrowLeft" ? -1 : 1); } }}>
        {[false,true].map(copy => <div className="group" key={String(copy)} ref={copy ? undefined : group} aria-hidden={copy || undefined}>
          {products.map(p => <a className="machine" href={p.url} key={p.url} tabIndex={copy ? -1 : undefined}>
            <img src={p.image} alt="" loading="lazy"/><h3>{p.name}<span aria-hidden="true">↗</span></h3>
          </a>)}
        </div>)}
      </div>
      <button className="control next" aria-label="Next machine" onClick={() => step(1)}>→</button>
    </div>
    <div className="machine-controls"><progress ref={progress} value={0} max={1} aria-label="Machinery carousel position"/>{motion.button}</div>
  </div>;
}
