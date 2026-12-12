"use client";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { categories, menus } from "../data/site";
export function Nav() {
  const path = usePathname();
  const active = (url: string) => path === url ? {className:"home", "aria-current":"page" as const} : {};
  const [open, set] = useState(-1),
    [mobile, mob] = useState(false);
  const ref = useRef<HTMLElement>(null),
    pinned = useRef(-1);
  function close() {
    set(-1);
    pinned.current = -1;
  }
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        close();
        mob(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <header className="wrap">
      <a className="brand" href="/">
        <img src="/images/logo.png" alt="Naresh & Naresh Syndicate" />
      </a>
      <nav
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            ref.current
              ?.querySelector<HTMLButtonElement>(
                open >= 0 ? '[data-menu="' + open + '"]' : ".mobile",
              )
              ?.focus();
            if (open < 0) mob(false);
            close();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            close();
            mob(false);
          }
        }}
        onMouseLeave={() => {
          if (
            pinned.current < 0 &&
            !ref.current?.querySelector(".sub:focus-within")
          )
            close();
        }}
      >
        <button
          className="mobile"
          aria-expanded={mobile}
          onClick={() => mob(!mobile)}
        >
          Menu <span>☰</span>
        </button>
        <div className={"navrow " + (mobile ? "shown" : "")}>
          <a {...active("/")} href="/">
            Home
          </a>
          <a {...active("/about-us")} href="/about-us">About Us</a>
          <a {...active("/our-service")} href="/our-service">Our Service</a>
          {categories.map((c, i) =>
            i < 2 ? (
              <div
                key={c.url}
                onMouseEnter={() => {
                  if (matchMedia("(hover:hover)").matches) {
                    set(i);
                    pinned.current = -1;
                  }
                }}
              >
                <button
                  data-menu={i}
                  aria-expanded={open === i}
                  onClick={() => {
                    if (pinned.current === i) close();
                    else {
                      pinned.current = i;
                      set(i);
                    }
                  }}
                >
                  {c.name} <span className="dropdown-mark" aria-hidden="true" />
                </button>
                <div
                  className={"sub " + (open === i ? "expanded" : "")}
                  inert={open !== i}
                >
                  <div>
                    <a href={c.url}>All {c.name}</a>
                    {menus[i].map((p) => (
                      <a key={p.url} href={p.url}>
                        {p.name}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <a key={c.url} {...active(c.url)} href={c.url}>
                {c.name}
              </a>
            ),
          )}
          <a href="/#contact" onClick={() => mob(false)}>
            Contact
          </a>
        </div>
      </nav>
    </header>
  );
}
