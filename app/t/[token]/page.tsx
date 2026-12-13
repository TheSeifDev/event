import { Suspense } from "react";
import type { Metadata } from "next";
import { TicketCard } from "@/components/ticket/ticket-card";
import { PublicShell } from "@/components/public/public-shell";
import { NotFoundError } from "@/server/services/errors";
import { getTicketByToken } from "@/server/services/registration";

export const metadata: Metadata = {
  title: "Your ticket — Tazkara",
  robots: { index: false, follow: false },
};

const TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Africa/Cairo",
});

export default function TicketPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl">
        <Suspense fallback={<TicketSkeleton />}>
          <TicketView params={params} />
        </Suspense>
      </div>
    </PublicShell>
  );
}

async function TicketView({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  if (!TOKEN_PATTERN.test(token)) {
    return <TicketUnavailable reason="This ticket link is not valid." />;
  }

  const found = await getTicketByToken(token).catch((error) => {
    if (error instanceof NotFoundError) return null;
    throw error;
  });

  if (!found) {
    return <TicketUnavailable reason="We could not find this ticket." />;
  }

  const { ticket, event, ticketTypeName } = found;

  return (
    <TicketCard
      token={ticket.token}
      status={ticket.status}
      attendeeName={ticket.attendeeName}
      email={ticket.email}
      phone={ticket.phone ?? ""}
      eventName={event.name}
      ticketTypeName={ticketTypeName}
      startsAt={dateFormat.format(event.startsAt)}
      location={event.location ?? ""}
    />
  );
}

function TicketUnavailable({ reason }: { reason: string }) {
  return (
    <div className="rounded-3xl border border-navy/10 bg-white p-8 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-navy">Ticket not found</h1>
      <p className="mt-3 text-sm text-navy/70">{reason}</p>
      <p className="mt-2 text-sm text-navy/50">
        Check the link in your registration email, or contact the organiser.
      </p>
    </div>
  );
}

function TicketSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="mx-auto h-4 w-28 rounded bg-navy/10" />
      <div className="mx-auto mt-4 h-9 w-2/3 rounded bg-navy/10" />
      <div className="mt-8 h-96 rounded-3xl border border-navy/10 bg-white" />
    </div>
  );
}
