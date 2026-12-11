"use client";
import { useRef, useState } from "react";
import reviews from "../data/reviews.json";
import { maps } from "../data/site";
import { Heading } from "./Heading";
import { useMotion } from "./Interactive";
import "./reviews.css";

// Adapted from Shadcn Space's marquee-01 registry component.
function Reviewer({ name }: { name: string }) {
  const initials = name.split(" ").slice(0, 2).map(word => word[0]).join("").toUpperCase();
  return <span className="reviewer"><b aria-hidden="true">{initials}</b><span>
    <strong>{name}</strong><span className="review-stars" aria-label="5 out of 5 stars">★★★★★</span>
  </span></span>;
}

export function Reviews() {
  const motion = useMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState<string[] | null>(null);
  function expand(review: string[]) {
    select(review);
    dialog.current?.showModal();
  }
  return <section>
    <Heading line="Real experiences. Genuine feedback." title="Trusted by Our Customers."/>
    <p>Hear what our customers have to say about their experience with us.</p>
    <a href={maps}>Selected Google reviews ↗</a>
    <div className="testimonial-marquee" ref={motion.ref}>
      <div className="testimonial-edges" {...motion.events}>
        {[reviews.slice(0, 6), reviews.slice(6)].map((row, index) =>
          <div className="testimonial-row" key={index}>
            {[false, true].map(copy =>
              <div className="testimonial-group" key={String(copy)} aria-hidden={copy || undefined}
                style={{animationPlayState: motion.running && !selected ? "running" : "paused"}}>
                {row.map(review =>
                  <button type="button" className="testimonial-card" key={review[0]}
                    aria-haspopup="dialog" aria-label={"Read full review by " + review[0]}
                    tabIndex={copy ? -1 : 0} onClick={() => expand(review)}>
                    <Reviewer name={review[0]}/><span className="review-excerpt">{review[1]}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {motion.button}
      <dialog ref={dialog} className="full-review" aria-labelledby="full-review-name" onClose={() => select(null)}>
        {selected && <><div id="full-review-name"><Reviewer name={selected[0]}/></div><p>{selected[1]}</p></>}
        <button autoFocus className="btn" onClick={() => dialog.current?.close()}>Close review</button>
      </dialog>
    </div>
  </section>;
}
