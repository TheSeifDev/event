"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion, ScrollTrigger } from "@/lib/motion/register";

const CAPABILITIES = [
  "Public registration links",
  "QR tickets by email",
  "One scan in · one scan out",
  "Capacity enforcement",
  "Live check-in stats",
  "CSV export",
  "Staff assignments",
  "Isolated workspaces",
];

const BASE_SPEED = 34;

export function CapabilitiesMarquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const track = trackRef.current;
        if (!track) return;

        const width = track.scrollWidth / 2;
        if (width === 0) return;

        const loop = gsap.to(track, {
          x: -width,
          duration: width / BASE_SPEED,
          ease: "none",
          repeat: -1,
        });
        const skew = gsap.quickTo(track, "skewX", {
          duration: 0.5,
          ease: "power3.out",
        });

        // The band runs with the scroll: faster while the page moves, reversed
        // when the visitor scrolls back up.
        const trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const velocity = self.getVelocity();
            const boost = Math.min(Math.abs(velocity) / 900, 3);
            loop.timeScale(self.direction * (1 + boost));
            skew(gsap.utils.clamp(-7, 7, velocity / -320));
          },
        });

        return () => {
          trigger.kill();
          loop.kill();
        };
      });
      return () => media.revert();
    },
    { scope: sectionRef }
  );

  const items = CAPABILITIES.map((item) => (
    <span
      key={item}
      className="flex items-center gap-8 pr-8 text-xl font-black tracking-tight whitespace-nowrap uppercase sm:text-2xl"
    >
      {item}
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-navy/40" />
    </span>
  ));

  return (
    <section
      ref={sectionRef}
      aria-label="Platform capabilities"
      className="border-y border-navy/10 bg-gold text-navy"
    >
      <div className="overflow-hidden py-4">
        <div ref={trackRef} className="flex w-max">
          <div className="flex shrink-0 items-center">{items}</div>
          <div className="flex shrink-0 items-center" aria-hidden>
            {items}
          </div>
        </div>
      </div>
    </section>
  );
}
