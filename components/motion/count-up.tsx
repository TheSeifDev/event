"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion } from "@/lib/motion/register";

interface CountUpProps {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

const formatter = new Intl.NumberFormat("en-US");

/** Renders the final value first, then (optionally) counts up to it. */
export function CountUp({
  value,
  duration = 1.2,
  className,
  prefix = "",
  suffix = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const el = ref.current;
      if (!el) return;

      el.textContent = `${prefix}${formatter.format(value)}${suffix}`;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { current: 0 };
        const tween = gsap.to(state, {
          current: value,
          duration,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = `${prefix}${formatter.format(
              Math.round(state.current)
            )}${suffix}`;
          },
        });
        return () => {
          tween.kill();
          el.textContent = `${prefix}${formatter.format(value)}${suffix}`;
        };
      });
      return () => media.revert();
    },
    { scope: ref, dependencies: [value, duration, prefix, suffix] }
  );

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatter.format(value)}
      {suffix}
    </span>
  );
}
