import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { SplitHeading } from "@/components/motion/split-heading";
import { HeroTicket } from "./hero-ticket";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-brand-red/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 md:grid-cols-2 md:py-28 lg:px-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 px-3 py-1 text-xs font-semibold text-gold">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Tickets that scan exactly once
          </p>

          <SplitHeading
            as="h1"
            className="mt-5 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-[3.4rem]"
          >
            Run events that start on time and{" "}
            <span className="text-gold">never oversell</span>.
          </SplitHeading>

          <p className="mt-5 max-w-md text-lg text-white/75">
            Tazkara gives every organiser a public registration link, emails
            each attendee a QR ticket, and keeps the door and the dashboard in
            perfect sync.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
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

          <p className="mt-6 text-sm text-white/55">
            Capacity enforced · Atomic door scanning · Live stats with CSV
            export
          </p>
        </div>

        <HeroTicket />
      </div>
    </section>
  );
}
