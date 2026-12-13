"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion } from "@/lib/motion/register";

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
}

/**
 * Staggers children marked with `data-stagger-item` into view on scroll.
 * Falls back to full visibility with reduced motion.
 */
export function StaggerGrid({
  children,
  className,
  stagger = 0.09,
}: StaggerGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const container = containerRef.current;
        if (!container) return;

        const items = gsap.utils.toArray<HTMLElement>(
          container.querySelectorAll("[data-stagger-item]")
        );
        if (items.length === 0) return;

        const tween = gsap.from(items, {
          y: 36,
          opacity: 0,
          scale: 0.97,
          duration: 0.75,
          stagger,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: container,
            start: "top 86%",
            once: true,
          },
        });

        return () => tween.kill();
      });

      return () => media.revert();
    },
    { scope: containerRef, dependencies: [stagger] }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
}

/**
 * Interactive 3D perspective card with cursor-tracking radial glow.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 5,
  glowColor = "rgba(234, 179, 8, 0.16)",
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add(
        "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const card = cardRef.current;
          const sheen = sheenRef.current;
          if (!card || !sheen) return;

          gsap.set(card, { transformPerspective: 900 });
          const rotateX = gsap.quickTo(card, "rotationX", {
            duration: 0.45,
            ease: "power3.out",
          });
          const rotateY = gsap.quickTo(card, "rotationY", {
            duration: 0.45,
            ease: "power3.out",
          });

          const onMove = (e: PointerEvent) => {
            const rect = card.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;
            const nx = (px - rect.width / 2) / (rect.width / 2);
            const ny = (py - rect.height / 2) / (rect.height / 2);

            rotateY(gsap.utils.clamp(-1, 1, nx) * maxTilt);
            rotateX(gsap.utils.clamp(-1, 1, -ny) * maxTilt);

            sheen.style.opacity = "1";
            sheen.style.background = `radial-gradient(360px circle at ${px}px ${py}px, ${glowColor}, transparent 65%)`;
          };

          const onLeave = () => {
            rotateX(0);
            rotateY(0);
            sheen.style.opacity = "0";
          };

          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);
          return () => {
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
          };
        }
      );

      return () => media.revert();
    },
    { scope: cardRef, dependencies: [maxTilt, glowColor] }
  );

  return (
    <div ref={cardRef} className={`relative will-change-transform ${className}`}>
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300"
      />
      {children}
    </div>
  );
}
