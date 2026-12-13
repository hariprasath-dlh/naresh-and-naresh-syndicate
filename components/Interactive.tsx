"use client";
import { useEffect, useState, useRef } from "react";
import {branchEmail} from "../data/branches";
import sewing from "../data/sewing.json";
import { products } from "../data/site";
const searchableProducts = products.map(product => {
  const machine = sewing.find(m => product.url === "/sewing-machines/" + m.slug);
  return machine ? {...product, name: machine.name, aliases: product.name + " " + product.aliases} : product;
});
export function useMotion() {
  const ref = useRef<HTMLDivElement>(null),
    [paused, pause] = useState(false),
    [engaged, engage] = useState(false),
    [focused, focus] = useState(false),
    [enabled, enable] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => enable(visible && !document.hidden && !media.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(ref.current!);
    document.addEventListener("visibilitychange", update);
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      media.removeEventListener("change", update);
    };
  }, []);
  return {
    ref,
    running: enabled && !paused && !engaged && !focused,
    button: (
      <button
        className="motion-toggle"
        aria-label={paused ? "Play animation" : "Pause animation"}
        aria-pressed={paused}
        onClick={() => pause(!paused)}
      >
        {paused ? "▶" : "Ⅱ"}
      </button>
    ),
    events: {
      onPointerEnter: (e: React.PointerEvent) => engage(e.pointerType === "mouse"),
      onPointerDown: () => engage(true),
      onPointerUp: (e: React.PointerEvent) => engage(e.pointerType === "mouse"),
      onPointerCancel: () => engage(false),
      onPointerLeave: () => engage(false),
      onFocus: (e: React.FocusEvent) => focus(e.target.matches(":focus-visible")),
      onBlur: (e: React.FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget)) focus(false);
      },
    },
  };
}
export function Photos({ images }: { images: string[] }) {
  const m = useMotion(),
    [index, set] = useState(0);
  const [started,markStarted]=useState(false);
  useEffect(() => {
    if (!m.running) return;
    const t = setInterval(() => {markStarted(true);set(i=>(i+1)%images.length)}, 2000);
    return () => clearInterval(t);
  }, [m.running, images.length]);
  return (
    <div ref={m.ref} className="photos" {...m.events}>

        {images.map((src,i)=>{
          const next=(index+1)%images.length,previous=(index+images.length-1)%images.length;
          const base=src.replace(".png","-enhanced");
          const load=i===index||i===next||(started&&i===previous);
          return <span key={src} className={"archive-print"+(index===i?" pinned":i===previous?" underneath":"")}>
            {load&&<img className={index===i?"visible":""} src={base+"-640.webp"}
              srcSet={[320,640,1200].map(w=>base+"-"+w+".webp "+w+"w").join(", ")}
              sizes="(max-width:680px) 82vw, (max-width:1100px) 40vw, 540px"
              decoding="async" fetchPriority={index===i?"high":"low"}
              alt={"Company photograph "+(i+1)} aria-hidden={i!==index}/>}
          </span>
        })}
      {m.button}
    </div>
  );
}
export function Video({ src }: { src: string }) {
  const m = useMotion(),
    video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (m.running) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [m.running]);
  return (
    <div ref={m.ref} {...m.events}>
      <video
        ref={video}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Machinery assembly"
      />
      {m.button}
    </div>
  );
}
const examples = [
  "Lock Stitch Machine",
  "Overlock Machine",
  "Steam Generator",
  "Cutting Table",
  "Sewing Machine Spares",
].map((s) => "Search for " + s + "...");
export function Search() {
  const [q, set] = useState(""),
    [focus, F] = useState(false),
    [open, O] = useState(false),
    [active, A] = useState(-1),
    [hint, H] = useState(examples[0]);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focus || q || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let i = 0,
      len = examples[0].length,
      step = -1,
      t: ReturnType<typeof setTimeout>;
    function tick() {
      if (document.hidden) {
        t = setTimeout(tick, 500);
        return;
      }
      len += step;
      H(examples[i].slice(0, len));
      if (len === 0) {
        i = (i + 1) % examples.length;
        step = 1;
      }
      if (len === examples[i].length) step = -1;
      t = setTimeout(tick, len === examples[i].length ? 1600 : 55);
    }
    t = setTimeout(tick, 1600);
    return () => clearTimeout(t);
  }, [focus, q]);
  const terms = q.toLowerCase().trim().split(/\s+/);
  const matches = searchableProducts.filter((p) =>
    terms.every((t) =>
      (p.name + " " + p.category + " " + p.aliases).toLowerCase().includes(t),
    ),
  );
  useEffect(() => {
    if (active >= 0)
      document
        .getElementById("result-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <div
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          F(false);
          O(false);
        }
      }}
    >
      <span aria-hidden="true">⚲</span>
      <input
        ref={input}
        aria-label="Search machinery"
        role="combobox"
        aria-controls="matches"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-activedescendant={
          open && active >= 0 ? "result-" + active : undefined
        }
        value={q}
        placeholder={focus ? "Search machinery" : hint}
        onFocus={() => {
          F(true);
          O(true);
        }}
        onChange={(e) => {
          set(e.target.value);
          A(-1);
          O(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") O(false);
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            O(true);
            A(
              Math.max(
                0,
                Math.min(
                  matches.length - 1,
                  active + (e.key === "ArrowDown" ? 1 : -1),
                ),
              ),
            );
          }
          if (e.key === "Enter" && open && matches[active < 0 ? 0 : active])
            location.assign(matches[active < 0 ? 0 : active].url);
        }}
      />
      <button
        aria-label="Show machinery suggestions"
        onClick={() => {
          input.current?.focus();
          O(true);
        }}
      >
        →
      </button>
      <div id="matches" role="listbox" hidden={!open}>
        {matches.map((p, i) => (
          <a
            role="option"
            aria-selected={i === active}
            id={"result-" + i}
            href={p.url}
            key={p.url}
          >
            {p.image && <img alt="" src={p.image} loading="lazy" />}
            <span>
              {p.name}
              <small>{p.category}</small>
            </span>
          </a>
        ))}
        {!matches.length && (
          <p role="status">
            No machinery matches “{q}”. Try a category or machine name.
          </p>
        )}
      </div>
    </div>
  );
}
export function Email() {
  const [status, set] = useState("");
  return (
    <div className="email">
      <a href={"mailto:"+branchEmail}>{branchEmail}</a>{" "}
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(branchEmail);
            set("Email copied!");
            window.dispatchEvent(new CustomEvent("machinery-contact-intent",{detail:{channel:"email_copy",page:location.pathname}}));
          } catch {
            set("Select the address to copy");
          }
        }}
      >
        Copy
      </button>{" "}
      <small role="status">{status}</small>
    </div>
  );
}
