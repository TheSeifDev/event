"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ShieldCheck } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";
import { HeroTicket } from "./hero-ticket";

/**
 * The headline owns the first screen. On wide screens with motion enabled the
 * section pins, the copy leaves upward and the ticket rises alone, tears at
 * the perforation and gets scanned. Without JS, on small screens or with
 * reduced motion the copy and the ticket simply stack.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tearRef = useRef<gsap.core.Timeline | null>(null);

  const handleTear = useCallback((tear: gsap.core.Timeline) => {
    tearRef.current = tear;
  }, []);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const section = sectionRef.current;
        if (!section) return;
        const tween = gsap.from(section.querySelectorAll("[data-hero-copy]"), {
          y: 22,
          duration: 0.8,
          delay: 0.15,
          stagger: 0.09,
          ease: "power3.out",
        });
        return () => tween.kill();
      });

      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const section = sectionRef.current;
          const copy = copyRef.current;
          const stage = stageRef.current;
          const tear = tearRef.current;
          if (!section || !copy || !stage || !tear) return;

          gsap.set(section, { height: "100vh", overflow: "hidden" });
          gsap.set(copy, {
            height: "100%",
            justifyContent: "center",
            paddingBottom: "7.5rem",
          });
          gsap.set(stage, {
            position: "absolute",
            bottom: 0,
            left: "50%",
            xPercent: -50,
            width: "24rem",
            marginTop: 0,
          });

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${window.innerHeight * 1.7}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          timeline
            .fromTo(
              stage,
              { y: () => stage.offsetHeight * 0.67 },
              {
                y: () => -(window.innerHeight - stage.offsetHeight) / 2,
                duration: 0.36,
                ease: "power2.inOut",
              },
              0
            )
            .fromTo(
              copy,
              { yPercent: 0 },
              { yPercent: -140, duration: 0.3, ease: "power2.in" },
              0.03
            )
            .add(tear, 0.4);

          return () => {
            tearRef.current = null;
          };
        }
      );

      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative -mt-[4.5rem] overflow-clip bg-navy text-white"
    >
      <div
        aria-hidden="true"
        className="home-grain pointer-events-none absolute inset-0 opacity-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-[26rem] w-[26rem] rounded-full bg-brand-red/10 blur-3xl"
      />

      <div
        ref={copyRef}
        className="relative mx-auto flex max-w-5xl flex-col items-center px-5 pt-28 pb-14 text-center sm:px-8 lg:pt-32"
      >
        <p
          data-hero-copy
          className="inline-flex items-center gap-2 rounded-full border border-gold/30 px-3 py-1 text-xs font-semibold text-gold"
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Tickets that scan exactly once
        </p>

        <SplitHeading
          as="h1"
          className="mt-6 w-full max-w-4xl text-[clamp(2.4rem,min(7vw,9vh),6rem)] leading-[0.95] font-black tracking-tight text-balance"
        >
          Run events that start on time and{" "}
          <span className="text-gold">never oversell</span>.
        </SplitHeading>

        <p
          data-hero-copy
          className="mt-6 max-w-xl text-lg text-white/75 sm:text-xl"
        >
          Tazkara gives every organiser a public registration link, emails each
          attendee a QR ticket, and keeps the door and the dashboard in perfect
          sync.
        </p>

        <div
          data-hero-copy
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
        >
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy transition hover:bg-gold/90"
          >
            Create your event
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold transition hover:border-white/50 hover:bg-white/5"
          >
            See how it works
          </a>
        </div>

        <p data-hero-copy className="mt-6 text-sm text-white/55">
          Capacity enforced · Atomic door scanning · Live stats with CSV export
        </p>

        <p
          data-hero-copy
          className="mt-10 flex items-center gap-2 text-xs font-semibold tracking-widest text-white/50 uppercase"
        >
          Scroll to tear the ticket
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </p>
      </div>

      <div ref={stageRef} className="relative mx-auto mt-12 w-full max-w-sm px-5 sm:px-0">
        <HeroTicket onTear={handleTear} />
      </div>
    </section>
  );
}
