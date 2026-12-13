import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RegistrationForm } from "@/components/registration/registration-form";
import { NotFoundError } from "@/server/services/errors";
import { getPublicEventBySlug } from "@/server/services/registration";

export default function EventRegistrationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="min-h-screen bg-paper px-4 py-12">
      <div className="mx-auto max-w-xl">
        <Suspense fallback={<RegistrationSkeleton />}>
          <EventOverview params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function EventOverview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const availability = await getPublicEventBySlug(slug).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });

  const { event, remaining, isFull, isOpen, ticketTypes } = availability;
  const startsAt = event.startsAt.toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
  });

  return (
    <>
      <header className="mb-8 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand-red">
          Event Registration
        </p>
        <h1 className="text-3xl font-bold text-navy">{event.name}</h1>
        <p className="mt-3 text-sm text-navy/70">
          {startsAt}
          {event.location ? ` · ${event.location}` : ""}
        </p>
        {event.description ? (
          <p className="mt-4 text-sm leading-relaxed text-navy/70">
            {event.description}
          </p>
        ) : null}
      </header>

      <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-sm sm:p-8">
        {isOpen ? (
          <>
            <p className="mb-5 text-sm font-medium text-navy/70">
              {remaining} {remaining === 1 ? "seat" : "seats"} left
            </p>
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
    </>
  );
}

function RegistrationSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-navy/10 bg-white p-8">
      <div className="mx-auto h-4 w-32 rounded bg-paper" />
      <div className="mx-auto mt-4 h-8 w-3/4 rounded bg-paper" />
      <div className="mt-8 h-40 rounded-xl bg-paper" />
    </div>
  );
}
