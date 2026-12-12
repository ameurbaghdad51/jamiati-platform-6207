import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function useHeroMotion() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(() => {
    const hero = scope.current;
    if (!hero) return;

    const media = gsap.matchMedia(hero);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(
        ".eyebrow, h1, .hero-copy > p, .search-form, .popular-searches, .hero-assurances",
        {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.1,
          clearProps: "transform,opacity",
        },
      );
      gsap.from(".hero-art", {
        x: -30,
        opacity: 0,
        duration: 0.9,
        delay: 0.2,
        clearProps: "transform,opacity",
      });
    });

    return () => media.revert();
  }, { scope });

  return scope;
}