"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { gsap, registerMotion } from "@/lib/motion/register";

interface MarqueeProps {
  children: ReactNode;
  className?: string;
  /** Pixels per second. */
  speed?: number;
}

/**
 * Duplicated track so the loop is seamless. The copy is aria-hidden and the
 * track is static under reduced motion.
 */
export function Marquee({ children, className, speed = 40 }: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const track = trackRef.current;
      if (!track) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const width = track.scrollWidth / 2;
        if (width === 0) return;
        const tween = gsap.to(track, {
          x: -width,
          duration: width / speed,
          ease: "none",
          repeat: -1,
        });
        return () => tween.kill();
      });
      return () => media.revert();
    },
    { scope: trackRef, dependencies: [speed] }
  );

  return (
    <div className={cn("overflow-hidden", className)}>
      <div ref={trackRef} className="flex w-max">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
