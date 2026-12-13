import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";
import { RegistrationForm } from "@/components/registration/registration-form";
import { PublicShell } from "@/components/public/public-shell";
import { NotFoundError } from "@/server/services/errors";
import { getPublicEventBySlug } from "@/server/services/registration";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Africa/Cairo",
});

export default function EventRegistrationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl">
        <Suspense fallback={<RegistrationSkeleton />}>
          <EventOverview params={params} />
        </Suspense>
      </div>
    </PublicShell>
  );
}

async function EventOverview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const availability = await getPublicEventBySlug(slug).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });

  const { event, remaining, isFull, isOpen, ticketTypes } = availability;

  return (
    <>
      <header className="text-center">
        <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
          You are invited
        </p>
        <h1 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-navy sm:text-4xl">
          {event.name}
        </h1>

        <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm font-medium text-navy/70">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 bg-white px-3.5 py-1.5">
            <CalendarDays className="h-4 w-4 text-brand-red" aria-hidden="true" />
            {dateFormat.format(event.startsAt)}
          </span>
          {event.location ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 bg-white px-3.5 py-1.5">
              <MapPin className="h-4 w-4 text-brand-red" aria-hidden="true" />
              {event.location}
            </span>
          ) : null}
        </div>

        {event.description ? (
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-navy/60">
            {event.description}
          </p>
        ) : null}
      </header>

      <div className="mt-8 rounded-3xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5 sm:p-8">
        {isOpen ? (
          <>
            <div className="mb-5 flex items-center justify-between gap-3">
              <p className="font-semibold text-navy">Reserve your seat</p>
              <span className="rounded-full bg-brand-green/15 px-3 py-1 text-xs font-bold text-navy">
                {remaining} {remaining === 1 ? "seat" : "seats"} left
              </span>
            </div>
            <RegistrationForm slug={event.slug} ticketTypes={ticketTypes} />
          </>
        ) : (
          <div className="py-6 text-center">
            <h2 className="text-2xl font-bold text-navy">
              {isFull ? "This event is fully booked" : "Registration is closed"}
            </h2>
            <p className="mt-3 text-sm text-navy/70">
              {isFull
                ? "All seats for this event have been taken."
                : "Registration is not open for this event right now."}
            </p>
          </div>
        )}
      </div>

      <p className="mt-5 text-center text-xs text-navy/40">
        No account needed — your QR ticket arrives by email.
      </p>
    </>
  );
}

function RegistrationSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="mx-auto h-4 w-28 rounded bg-navy/10" />
      <div className="mx-auto mt-4 h-9 w-3/4 rounded bg-navy/10" />
      <div className="mx-auto mt-4 h-7 w-1/2 rounded bg-navy/10" />
      <div className="mt-8 h-96 rounded-3xl border border-navy/10 bg-white" />
    </div>
  );
}
