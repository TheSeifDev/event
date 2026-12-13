"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, registerMotion } from "@/lib/motion/register";

/**
 * Marketing-only smooth scrolling. Lenis owns its clock through the GSAP
 * ticker so ScrollTrigger measures the same scroll position Lenis paints.
 * Resets scroll to top on route changes and keeps Lenis + ScrollTrigger
 * synchronized when document height changes.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    registerMotion();

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      const sync = () => ScrollTrigger.update();
      const raf = (time: number) => lenis.raf(time * 1000);

      lenis.on("scroll", sync);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      let resizeTimer: ReturnType<typeof setTimeout> | null = null;
      const handleResize = () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          lenis.resize();
          ScrollTrigger.refresh();
        }, 120);
      };

      const observer = new ResizeObserver(handleResize);
      observer.observe(document.body);

      // SplitText and pinned triggers must measure the final web font.
      document.fonts?.ready
        .then(() => {
          lenis.resize();
          ScrollTrigger.refresh();
        })
        .catch(() => {});

      return () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        observer.disconnect();
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.off("scroll", sync);
        lenis.destroy();
        lenisRef.current = null;
      };
    });

    return () => media.revert();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
    }

    const frame = requestAnimationFrame(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return <>{children}</>;
}
