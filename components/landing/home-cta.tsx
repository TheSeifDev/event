"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";
import { gsap, registerMotion } from "@/lib/motion/register";

export function HomeCta() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.fromTo(
          wordmarkRef.current,
          { xPercent: -4 },
          {
            xPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });
      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="home-grain pointer-events-none absolute inset-0 opacity-10"
      />

      <div className="relative mx-auto max-w-6xl px-5 pt-20 pb-12 lg:px-8 lg:pt-28">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-sm font-semibold tracking-widest text-gold uppercase">
              Ready when you are
            </p>
            <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">
              Your next event, handled end to end
            </h2>
            <p className="mt-4 max-w-xl text-lg text-white/70">
              Create the event, share the link and let Tazkara take care of
              tickets, doors and numbers — from first registration to final
              CSV.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Magnetic>
              <Link
                href="/login"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-8 font-semibold text-navy transition hover:bg-gold/90"
              >
                Create your first event
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="relative border-t-2 border-dashed border-white/20"
      >
        <span className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-paper" />
        <span className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-paper" />
      </div>

      <div aria-hidden="true" className="overflow-hidden pt-6 pb-4">
        <div
          ref={wordmarkRef}
          className="text-[clamp(4.5rem,16vw,14rem)] leading-none font-black tracking-tighter whitespace-nowrap text-white/[0.07]"
        >
          Tazkara · Tazkara · Tazkara
        </div>
      </div>
    </section>
  );
}
