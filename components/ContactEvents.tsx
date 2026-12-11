"use client";
import { useEffect } from "react";
export function ContactEvents() {
  useEffect(() => {
    function contact(e: MouseEvent) {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link) return;
      const channel =
        link.protocol === "tel:"
          ? "telephone"
          : link.protocol === "mailto:"
            ? "email"
            : link.hostname === "www.google.com" &&
                link.pathname.startsWith("/maps/")
              ? "maps"
              : null;
      if (channel)
        window.dispatchEvent(
          new CustomEvent("machinery-contact-intent", {
            detail: { channel, page: location.pathname },
          }),
        );
    }
    document.addEventListener("click", contact);
    return () => document.removeEventListener("click", contact);
  }, []);
  return null;
}
