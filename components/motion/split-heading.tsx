"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion, SplitText } from "@/lib/motion/register";

interface SplitHeadingProps {
  children: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
}

/** Word-level reveal for large headings; text stays in place without JS. */
export function SplitHeading({
  children,
  as: Tag = "h2",
  className,
  delay = 0,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const el = ref.current;
      if (!el) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, {
          type: "lines,words",
          linesClass: "motion-line",
        });
        const tween = gsap.from(split.words, {
          y: 18,
          duration: 0.6,
          delay,
          stagger: 0.03,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          split.revert();
        };
      });
      return () => media.revert();
    },
    { scope: ref, dependencies: [delay] }
  );

  return (
    <Tag ref={ref as RefObject<HTMLHeadingElement>} className={className}>
      {children}
    </Tag>
  );
}
