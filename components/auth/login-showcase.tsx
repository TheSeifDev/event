"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ShieldCheck, Users } from "lucide-react";
import { HeroDots } from "@/components/landing/hero-dots";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";

const POINTS = [
  {
    icon: ShieldCheck,
    title: "One scan in, one scan out",
    body: "Concurrent scanners can never double-count a guest.",
  },
  {
    icon: Users,
    title: "Team doors, separate accounts",
    body: "Assign staff per event — they only see what you give them.",
  },
];

export function LoginShowcase({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const main = mainRef.current;
        const card = cardRef.current;
        if (!main || !card) return;

        const tl = gsap.timeline();
        tl.from(card, {
          y: 28,
          scale: 0.97,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform",
        }).from(
          main.querySelectorAll("[data-login-anim]"),
          {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.16
        );

        return () => tl.kill();
      });

      return () => media.revert();
    },
    { scope: mainRef }
  );

  return (
    <main
      ref={mainRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-4 py-16 text-white"
    >
      <HeroDots containerRef={mainRef} />
      <div
        aria-hidden="true"
        className="home-grain pointer-events-none absolute inset-0 opacity-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
      />

      <div className="relative w-full max-w-5xl">
        <div
          ref={cardRef}
          className="grid overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] backdrop-blur-md md:grid-cols-[1fr_1.05fr]"
        >
          <aside className="relative hidden flex-col justify-between p-10 text-white md:flex">
            <div>
              <div className="flex items-center justify-between gap-4">
                <Link
                  href="/"
                  data-login-anim
                  className="inline-flex items-center gap-2.5 font-bold"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-navy shadow-[0_0_25px_-4px_rgba(234,179,8,0.65)]">
                    T
                  </span>
                  Tazkara
                </Link>
                <span
                  data-login-anim
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold uppercase"
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
                  Door ready
                </span>
              </div>

              <SplitHeading
                as="h2"
                className="mt-12 text-3xl leading-[1.08] font-black tracking-tight lg:text-4xl"
              >
                The door is the moment that matters.
              </SplitHeading>

              <ul className="mt-9 flex flex-col gap-6">
                {POINTS.map((point) => (
                  <li key={point.title} data-login-anim className="flex gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-gold">
                      <point.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold">
                        {point.title}
                      </span>
                      <span className="mt-1 block text-sm text-white/65">
                        {point.body}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/"
              data-login-anim
              className="inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to the website
            </Link>
          </aside>

          <div className="bg-white p-7 text-navy sm:p-10">{children}</div>
        </div>
      </div>
    </main>
  );
}
