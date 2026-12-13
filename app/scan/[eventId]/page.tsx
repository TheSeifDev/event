import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CircleX, ShieldX } from "lucide-react";
import { ScanConsole } from "@/components/scan/scan-console";
import { getSession } from "@/server/auth/session";
import { NotFoundError } from "@/server/services/errors";
import { getEventDetail, isEventStaff } from "@/server/services/events";

const eventIdSchema = z.uuid();

export default function ScanPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<ScanPageSkeleton />}>
      <ScanGate params={params} />
    </Suspense>
  );
}

async function ScanGate({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;

  if (!eventIdSchema.safeParse(eventId).success) {
    return (
      <ScanPageMessage
        icon={<ShieldX className="mx-auto size-12 text-brand-red" aria-hidden />}
        title="Invalid scan link"
        body="This door-scanning link is malformed. Ask an administrator for the correct event link."
      />
    );
  }

  // Session verification reads the clock; io() keeps that out of the static shell.
  await io();
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  if (
    session.role !== "admin" &&
    !(await isEventStaff(session.orgId, eventId, session.userId))
  ) {
    return (
      <ScanPageMessage
        icon={<ShieldX className="mx-auto size-12 text-brand-red" aria-hidden />}
        title="Not assigned to this event"
        body="Your account is not on this event's organizing crew. Ask an administrator to assign you before scanning at the door."
      />
    );
  }

  let eventName: string;
  let trackExit: boolean;
  try {
    const detail = await getEventDetail(session.orgId, eventId);
    eventName = detail.event.name;
    trackExit = detail.event.trackExit;
  } catch (error) {
    if (error instanceof NotFoundError) {
      return (
        <ScanPageMessage
          icon={<CircleX className="mx-auto size-12 text-brand-red" aria-hidden />}
          title="Event not found"
          body="This event does not exist or your organization does not have access to it."
        />
      );
    }
    throw error;
  }

  return (
    <ScanConsole
      eventId={eventId}
      eventName={eventName}
      trackExit={trackExit}
    />
  );
}

function ScanPageMessage({
  icon,
  title,
  body,
}: {
  icon: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper p-6">
      <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-8 text-center shadow-sm">
        {icon}
        <h1 className="mt-4 text-2xl font-bold text-navy">{title}</h1>
        <p className="mt-2 text-sm text-navy/70">{body}</p>
      </div>
    </main>
  );
}

function ScanPageSkeleton() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="bg-navy px-4 pt-4 pb-3">
        <div className="mx-auto w-full max-w-lg">
          <div className="h-5 w-2/3 animate-pulse rounded bg-white/15" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="h-14 animate-pulse rounded-xl bg-white/10" />
            <div className="h-14 animate-pulse rounded-xl bg-white/10" />
            <div className="h-14 animate-pulse rounded-xl bg-white/10" />
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4 p-4">
        <div className="aspect-4/3 w-full animate-pulse rounded-2xl bg-navy/10" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 animate-pulse rounded-2xl bg-navy/10" />
          <div className="h-24 animate-pulse rounded-2xl bg-navy/10" />
        </div>
        <div className="h-40 animate-pulse rounded-2xl bg-navy/10" />
      </div>
    </div>
  );
}
