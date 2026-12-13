import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

export function CtaBand() {
  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white md:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl"
      />
      <Reveal className="relative mx-auto max-w-3xl px-5 text-center lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Your next event, handled end to end
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/70">
          Create the event, share the link and let Tazkara take care of
          tickets, doors and numbers — from first registration to final CSV.
        </p>
        <Link
          href="/login"
          className="mt-8 inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gold px-8 font-semibold text-navy transition hover:bg-gold/90"
        >
          Create your first event
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Reveal>
    </section>
  );
}
