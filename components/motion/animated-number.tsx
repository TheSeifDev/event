"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion } from "@/lib/motion/register";

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  className?: string;
}

const formatter = new Intl.NumberFormat("en-US");

/**
 * Shows the value immediately; when a poll brings a new value it tweens from
 * the previous one instead of restarting from zero. The final value is always
 * in the DOM, so a stalled ticker can never hide the number.
 */
export function AnimatedNumber({ value, suffix = "", className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shownRef = useRef(value);

  useGSAP(
    () => {
      registerMotion();
      const el = ref.current;
      if (!el) return;

      const from = shownRef.current;
      shownRef.current = value;
      el.textContent = `${formatter.format(value)}${suffix}`;

      if (from === value) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { current: from };
        const tween = gsap.to(state, {
          current: value,
          duration: 0.6,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = `${formatter.format(Math.round(state.current))}${suffix}`;
          },
        });
        return () => {
          tween.kill();
          el.textContent = `${formatter.format(value)}${suffix}`;
        };
      });
      return () => media.revert();
    },
    { scope: ref, dependencies: [value, suffix], revertOnUpdate: true }
  );

  return (
    <span ref={ref} className={className}>
      {formatter.format(value)}
      {suffix}
    </span>
  );
}
