"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, registerMotion } from "@/lib/motion/register";

/**
 * Marketing-only smooth scrolling. Lenis owns its clock through the GSAP
 * ticker so ScrollTrigger measures the same scroll position Lenis paints.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    registerMotion();

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false });
      const sync = () => ScrollTrigger.update();
      const raf = (time: number) => lenis.raf(time * 1000);

      lenis.on("scroll", sync);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      // SplitText and pinned triggers must measure the final web font.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh).catch(() => {});

      return () => {
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.off("scroll", sync);
        lenis.destroy();
      };
    });

    return () => media.revert();
  }, []);

  return <>{children}</>;
}
