"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { HeroDots } from "./hero-dots";

export function CtaBand() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-navy py-24 text-white md:py-28"
    >
      <HeroDots containerRef={sectionRef} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl"
      />
      <Reveal className="relative mx-auto max-w-3xl px-5 text-center lg:px-8">
        <SplitHeading
          as="h2"
          className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl"
        >
          Your next event, handled end to end
        </SplitHeading>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/75">
          Create the event, share the link and let Tazkara take care of
          tickets, doors and numbers — from first registration to final CSV.
        </p>
        <div className="mt-9 inline-block">
          <Magnetic>
            <Link
              href="/login"
              className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gold px-8 font-semibold text-navy shadow-[0_0_35px_-5px_rgba(234,179,8,0.45)] transition hover:bg-gold/90"
            >
              Create your first event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Magnetic>
        </div>
      </Reveal>
    </section>
  );
}
