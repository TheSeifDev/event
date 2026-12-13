"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion, ScrollTrigger } from "@/lib/motion/register";

interface CountUpProps {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  /** Wait until the number scrolls into view before counting. */
  inView?: boolean;
}

const formatter = new Intl.NumberFormat("en-US");

/** Renders the final value first, then (optionally) counts up to it. */
export function CountUp({
  value,
  duration = 1.2,
  className,
  prefix = "",
  suffix = "",
  inView = false,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const el = ref.current;
      if (!el) return;

      const render = (current: number) => {
        el.textContent = `${prefix}${formatter.format(Math.round(current))}${suffix}`;
      };
      const final = `${prefix}${formatter.format(value)}${suffix}`;
      el.textContent = final;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { current: 0 };
        let tween: gsap.core.Tween | null = null;
        let failsafe = 0;

        const start = () => {
          tween = gsap.to(state, {
            current: value,
            duration,
            ease: "power2.out",
            onUpdate: () => render(state.current),
          });
          // A stalled ticker (background tab, throttled main thread) would leave
          // the number frozen mid-count, so a real-time timer restores the
          // final value regardless of the animation clock.
          window.clearTimeout(failsafe);
          failsafe = window.setTimeout(
            () => {
              el.textContent = final;
            },
            duration * 1000 + 500
          );
        };

        const trigger = inView
          ? ScrollTrigger.create({
              trigger: el,
              start: "top 85%",
              once: true,
              onEnter: start,
            })
          : null;
        if (!inView) start();

        return () => {
          trigger?.kill();
          tween?.kill();
          window.clearTimeout(failsafe);
          el.textContent = final;
        };
      });
      return () => media.revert();
    },
    { scope: ref, dependencies: [value, duration, prefix, suffix, inView] }
  );

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatter.format(value)}
      {suffix}
    </span>
  );
}
