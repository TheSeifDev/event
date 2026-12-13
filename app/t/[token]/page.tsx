import { Suspense } from "react";
import { TicketCard } from "@/components/ticket/ticket-card";
import { NotFoundError } from "@/server/services/errors";
import { getTicketByToken } from "@/server/services/registration";

const TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

export default function TicketPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="min-h-screen bg-paper px-4 py-12">
      <div className="mx-auto max-w-xl">
        <Suspense fallback={<TicketSkeleton />}>
          <TicketView params={params} />
        </Suspense>
      </div>
    </main>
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
  const startsAt = event.startsAt.toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
  });

  return (
    <TicketCard
      token={ticket.token}
      status={ticket.status}
      attendeeName={ticket.attendeeName}
      email={ticket.email}
      phone={ticket.phone ?? ""}
      eventName={event.name}
      ticketTypeName={ticketTypeName}
      startsAt={startsAt}
      location={event.location ?? ""}
    />
  );
}

function TicketUnavailable({ reason }: { reason: string }) {
  return (
    <div className="rounded-2xl border border-navy/10 bg-white p-8 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-navy">Ticket Not Found</h1>
      <p className="mt-3 text-sm text-navy/70">{reason}</p>
    </div>
  );
}

function TicketSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-navy/10 bg-white p-8">
      <div className="h-20 rounded-xl bg-navy/10" />
      <div className="mt-6 h-4 w-2/3 rounded bg-paper" />
      <div className="mt-3 h-4 w-1/2 rounded bg-paper" />
      <div className="mx-auto mt-8 h-56 w-56 rounded-lg bg-paper" />
    </div>
  );
}
