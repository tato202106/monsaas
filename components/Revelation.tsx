"use client";

import { useEffect } from "react";

/** Fait apparaître en fondu les éléments `.revele` quand ils arrivent à l'écran. */
export default function Revelation() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".revele"));
    if (!("IntersectionObserver" in window) || elements.length === 0) return;
    document.documentElement.classList.add("anim-pret");
    const obs = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            obs.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    elements.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return null;
}
