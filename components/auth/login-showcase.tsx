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
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current;
        const card = cardRef.current;
        if (!root || !card) return;

        const tl = gsap.timeline();
        tl.from(card, {
          y: 28,
          scale: 0.97,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform",
        }).from(
          root.querySelectorAll("[data-login-anim]"),
          {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.18
        );

        return () => tl.kill();
      });

      return () => media.revert();
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="w-full max-w-4xl">
      <div
        ref={cardRef}
        className="grid overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-2xl shadow-navy/15 md:grid-cols-[0.95fr_1fr]"
      >
        <aside
          ref={asideRef}
          className="relative hidden flex-col justify-between overflow-hidden bg-navy p-8 text-white md:flex"
        >
          <HeroDots containerRef={asideRef} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gold/20 blur-3xl"
          />
          <div className="relative">
            <Link
              href="/"
              data-login-anim
              className="inline-flex items-center gap-2 font-bold"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-navy shadow-[0_0_20px_-4px_rgba(234,179,8,0.6)]">
                T
              </span>
              Tazkara
            </Link>
            <SplitHeading
              as="h2"
              className="mt-10 text-3xl leading-tight font-black tracking-tight"
            >
              The door is the moment that matters.
            </SplitHeading>
            <ul className="mt-8 flex flex-col gap-5">
              {POINTS.map((point) => (
                <li key={point.title} data-login-anim className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-gold">
                    <point.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">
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
            className="relative inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to the website
          </Link>
        </aside>

        <div className="p-7 sm:p-10">{children}</div>
      </div>
    </div>
  );
}
