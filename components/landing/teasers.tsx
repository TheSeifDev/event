import Link from "next/link";
import { ArrowUpRight, ScanLine, Ticket } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

export function Teasers() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
            Go deeper
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Two sides of the same door
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Reveal className="h-full">
            <Link
              href="/organizers"
              className="group flex h-full min-h-80 flex-col justify-between rounded-3xl bg-navy p-8 text-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/20 sm:p-10"
            >
              <div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-navy">
                  <Ticket className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-8 text-3xl font-bold tracking-tight sm:text-4xl">
                  For organizers
                </h3>
                <p className="mt-4 max-w-sm leading-relaxed text-white/70">
                  Create an event, share one public link and watch
                  registrations, check-ins and remaining capacity update live.
                  The attendee list is one CSV export away.
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-gold">
                See the organizer tools
                <ArrowUpRight
                  className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </Reveal>

          <Reveal delay={0.08} className="h-full">
            <Link
              href="/check-in"
              className="group flex h-full min-h-80 flex-col justify-between rounded-3xl border border-navy/10 bg-paper p-8 text-navy transition hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10 sm:p-10"
            >
              <div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold">
                  <ScanLine className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-8 text-3xl font-bold tracking-tight sm:text-4xl">
                  At the door
                </h3>
                <p className="mt-4 max-w-sm leading-relaxed text-navy/60">
                  Every ticket scans in once and out once. Staff sign in with
                  their own account, and parallel scans can never double-count
                  a guest.
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-red">
                See how check-in works
                <ArrowUpRight
                  className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
