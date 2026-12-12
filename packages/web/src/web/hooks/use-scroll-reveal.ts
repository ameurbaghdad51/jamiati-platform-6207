import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useScrollReveal() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const wrapper = scope.current;
    if (!wrapper) return;

    const media = gsap.matchMedia(wrapper);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = gsap.utils.toArray<HTMLElement>(
        ".section-heading, .how-grid > div, .services-panel",
        wrapper,
      );
      for (const target of targets) {
        gsap.from(target, {
          y: 30,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: target, start: "top 85%", once: true },
        });
      }

      // Keep trigger positions in sync as the live library replaces its loading states.
      let frame = 0;
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      observer.observe(wrapper);

      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      };
    });

    return () => media.revert();
  }, { scope });

  return scope;
}