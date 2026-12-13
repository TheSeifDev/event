import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, CalendarX2, MapPin } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { CtaBand } from "@/components/landing/cta-band";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";
import { Magnetic } from "@/components/motion/magnetic";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { listPublicUpcomingEvents } from "@/server/services/public-events";

export const metadata: Metadata = {
  title: "Events — Tazkara",
  description:
    "Upcoming public events from organisers using Tazkara. Browse what is coming up and register in a tap.",
};

const CATEGORIES = [
  "Tech Summits",
  "Campus Events",
  "Workshops",
  "Meetups",
  "Conferences",
  "Showcases",
];

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Cairo",
  timeZoneName: "short",
});

function EventCard({
  event,
}: {
  event: Awaited<ReturnType<typeof listPublicUpcomingEvents>>[number];
}) {
  return (
    <div data-stagger-item className="h-full">
      <TiltCard className="h-full rounded-3xl">
        <article
          className={`group flex h-full flex-col rounded-3xl border border-navy/10 border-t-4 bg-white p-7 shadow-sm transition-shadow duration-300 hover:border-navy/20 hover:shadow-xl hover:shadow-navy/10 ${
            event.registrationOpen ? "border-t-gold" : "border-t-navy/20"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs font-semibold tracking-wide text-navy/50 uppercase">
              {dateFormat.format(event.startsAt)}
            </p>
            <span
              className={
                event.registrationOpen
                  ? "rounded-full bg-brand-green/15 px-2.5 py-0.5 text-xs font-bold text-navy"
                  : "rounded-full bg-brand-red/10 px-2.5 py-0.5 text-xs font-bold text-brand-red"
              }
            >
              {event.registrationOpen ? "Open" : "Closed"}
            </span>
          </div>

          <h2 className="mt-4 text-xl font-bold tracking-tight text-navy">
            {event.name}
          </h2>

          {event.location ? (
            <p className="mt-2.5 flex items-center gap-1.5 text-sm text-navy/60">
              <MapPin
                className="h-4 w-4 shrink-0 text-brand-red"
                aria-hidden="true"
              />
              {event.location}
            </p>
          ) : null}

          {event.description ? (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-navy/60">
              {event.description}
            </p>
          ) : null}

          <Link
            href={`/e/${event.slug}`}
            className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-brand-red transition group-hover:translate-x-1 hover:text-brand-red/80"
          >
            {event.registrationOpen ? "Register" : "View event"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </article>
      </TiltCard>
    </div>
  );
}

function EventsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="h-64 animate-pulse rounded-3xl border border-navy/10 bg-white/70"
        />
      ))}
      <span className="sr-only">Loading events…</span>
    </div>
  );
}

async function UpcomingEvents() {
  // The listing must reflect new public events immediately, so it renders per
  // request instead of being baked into the prerendered shell.
  await connection();
  const publicEvents = await listPublicUpcomingEvents();

  if (publicEvents.length === 0) {
    return (
      <Reveal>
        <div className="relative flex flex-col items-center gap-5 overflow-hidden rounded-3xl border border-navy/10 bg-white px-6 py-20 text-center shadow-xl shadow-navy/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-gold/20 blur-3xl"
          />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-navy text-gold shadow-lg shadow-navy/20">
            <CalendarX2 className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight text-navy">
              No public events yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-navy/60">
              Organisers can choose to list their event on this page when they
              create it. Check back soon — or add yours.
            </p>
          </div>
          <Magnetic>
            <Link
              href="/login"
              className="relative mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-7 font-semibold text-navy shadow-[0_0_30px_-5px_rgba(234,179,8,0.45)] transition hover:bg-gold/90"
            >
              Create your event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Magnetic>
        </div>
      </Reveal>
    );
  }

  return (
    <StaggerGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {publicEvents.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </StaggerGrid>
  );
}

export default function PublicEventsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Events"
        title="Happening soon on Tazkara."
        description="Public events from organisers using Tazkara. Browse what is coming up and register in a tap."
      />

      <div className="border-y border-white/10 bg-navy py-4 text-white/70">
        <Marquee speed={40}>
          {CATEGORIES.map((category) => (
            <span
              key={category}
              className="mx-6 inline-flex items-center gap-3 font-mono text-xs font-semibold tracking-widest uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {category}
            </span>
          ))}
        </Marquee>
      </div>

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Suspense fallback={<EventsSkeleton />}>
            <UpcomingEvents />
          </Suspense>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
