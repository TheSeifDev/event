"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  CircleCheckBig,
  CircleX,
  ScanLine,
  TriangleExclamationPoint,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/motion/count-up";

type Tab = "dashboard" | "scanner";
type Direction = "in" | "out";

type Outcome = "valid" | "repeat" | "unknown";

const TICKETS: Array<{
  id: string;
  name: string;
  type: string | null;
  outcome: Outcome;
  code: string;
}> = [
  { id: "layla", name: "Layla Hassan", type: "General", outcome: "valid", code: "9F2C…A8F1" },
  { id: "omar", name: "Omar Farouk", type: "VIP", outcome: "repeat", code: "4B7D…C920" },
  { id: "unknown", name: "Unrecognised code", type: null, outcome: "unknown", code: "0000…0000" },
];

const ATTENDEES = [
  { name: "Layla Hassan", type: "General", status: "Inside" },
  { name: "Omar Farouk", type: "VIP", status: "Inside" },
  { name: "Nour Adel", type: "General", status: "Outside" },
];

interface Result {
  kind: "success" | "warning" | "error";
  title: string;
  detail: string;
  badge: string | null;
}

export function DemoExperience() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [direction, setDirection] = useState<Direction>("in");
  const [ticketId, setTicketId] = useState("layla");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 3000);
    return () => clearTimeout(timer);
  }, [result]);

  function simulateScan() {
    const ticket = TICKETS.find((t) => t.id === ticketId) ?? TICKETS[0];
    if (ticket.outcome === "valid") {
      setResult({
        kind: "success",
        title: direction === "in" ? "Checked in" : "Checked out",
        detail: ticket.name,
        badge: ticket.type,
      });
    } else if (ticket.outcome === "repeat") {
      setResult({
        kind: "warning",
        title: "Warning",
        detail: "This ticket is already inside.",
        badge: null,
      });
    } else {
      setResult({
        kind: "error",
        title: "Rejected",
        detail: "This ticket is not valid for this event.",
        badge: null,
      });
    }
  }

  const overlay =
    result?.kind === "success"
      ? "bg-brand-green text-navy"
      : result?.kind === "warning"
        ? "bg-gold text-navy"
        : "bg-brand-red text-white";
  const OverlayIcon =
    result?.kind === "success"
      ? CircleCheckBig
      : result?.kind === "warning"
        ? TriangleExclamationPoint
        : CircleX;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Demo views"
        className="inline-flex rounded-full border border-navy/10 bg-white p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "dashboard"}
          onClick={() => setTab("dashboard")}
          className={cn(
            "rounded-full px-5 py-2 text-sm font-semibold transition",
            tab === "dashboard" ? "bg-navy text-white" : "text-navy/60 hover:text-navy",
          )}
        >
          Organizer dashboard
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "scanner"}
          onClick={() => setTab("scanner")}
          className={cn(
            "rounded-full px-5 py-2 text-sm font-semibold transition",
            tab === "scanner" ? "bg-navy text-white" : "text-navy/60 hover:text-navy",
          )}
        >
          Door scanner
        </button>
      </div>

      {tab === "dashboard" ? (
        <div
          role="tabpanel"
          aria-label="Organizer dashboard demo"
          className="mt-6 rounded-3xl border border-navy/10 bg-white p-5 shadow-xl shadow-navy/5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-widest text-navy/40 uppercase">
                Fri, 12 June 2026 · GUC Campus, New Cairo
              </p>
              <p className="mt-1 text-xl font-bold text-navy">
                Cairo Tech Summit 2026
              </p>
            </div>
            <span className="rounded-full bg-navy/5 px-3 py-1 text-xs font-semibold text-navy/60">
              Sample data
            </span>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-paper p-4">
              <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Registered
              </dt>
              <dd className="mt-1 text-2xl font-black text-navy">
                <CountUp value={486} />
                <span className="text-base font-bold text-navy/40"> / 500</span>
              </dd>
            </div>
            <div className="rounded-2xl bg-paper p-4">
              <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Checked in
              </dt>
              <dd className="mt-1 text-2xl font-black text-navy">
                <CountUp value={312} />
              </dd>
            </div>
            <div className="rounded-2xl bg-paper p-4">
              <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Seats left
              </dt>
              <dd className="mt-1 text-2xl font-black text-navy">
                <CountUp value={14} />
              </dd>
            </div>
          </dl>

          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-navy/10">
            <div className="h-full rounded-full bg-gold" style={{ width: "97.2%" }} aria-hidden="true" />
          </div>

          <ul className="mt-6 divide-y divide-navy/5 rounded-2xl border border-navy/10">
            {ATTENDEES.map((attendee) => (
              <li key={attendee.name} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy/5 text-xs font-bold text-navy/60">
                    {attendee.name.charAt(0)}
                  </span>
                  <span className="text-sm font-semibold text-navy">{attendee.name}</span>
                </span>
                <span className="hidden text-xs text-navy/50 sm:block">{attendee.type}</span>
                <span
                  className={
                    attendee.status === "Inside"
                      ? "rounded-full bg-brand-green/15 px-2.5 py-0.5 text-xs font-bold text-navy"
                      : "rounded-full bg-navy/5 px-2.5 py-0.5 text-xs font-bold text-navy/60"
                  }
                >
                  {attendee.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div
          role="tabpanel"
          aria-label="Door scanner demo"
          className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.2fr]"
        >
          <div className="rounded-3xl border border-navy/10 bg-white p-5 shadow-xl shadow-navy/5">
            <div className="flex items-center gap-2 text-navy">
              <ScanLine className="h-5 w-5 text-gold" aria-hidden="true" />
              <h2 className="text-base font-bold">Simulate a scan</h2>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Direction
              </p>
              <div className="mt-2 inline-flex rounded-xl border border-navy/10 bg-paper p-1">
                {(["in", "out"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDirection(value)}
                    aria-pressed={direction === value}
                    className={cn(
                      "rounded-lg px-4 py-1.5 text-sm font-bold uppercase transition",
                      direction === value ? "bg-navy text-white" : "text-navy/50",
                    )}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Ticket
              </legend>
              <div className="mt-2 flex flex-col gap-2">
                {TICKETS.map((ticket) => (
                  <label
                    key={ticket.id}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-3 py-2.5 text-sm transition",
                      ticketId === ticket.id
                        ? "border-gold bg-gold/10"
                        : "border-navy/10 hover:border-navy/20",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="demo-ticket"
                        value={ticket.id}
                        checked={ticketId === ticket.id}
                        onChange={() => setTicketId(ticket.id)}
                        className="accent-navy"
                      />
                      <span className="font-semibold text-navy">{ticket.name}</span>
                    </span>
                    <span className="font-mono text-xs text-navy/50">{ticket.code}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button
              type="button"
              disabled={result !== null}
              onClick={simulateScan}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white transition hover:bg-navy/90 disabled:opacity-60"
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              Simulate scan
            </button>
            <p className="mt-2 text-center text-xs text-navy/50">
              The result clears itself after 3 seconds.
            </p>
          </div>

          <div
            aria-live="polite"
            className="relative min-h-80 overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-xl shadow-navy/5"
          >
            <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
              <span className="text-xs font-semibold tracking-widest text-gold uppercase">
                Scan · {direction.toUpperCase()}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold">
                Demo door
              </span>
            </div>

            {result ? (
              <button
                type="button"
                onClick={() => setResult(null)}
                aria-label="Dismiss demo result"
                className={cn(
                  "absolute inset-x-0 top-[46px] bottom-0 flex flex-col items-center justify-center gap-3 p-6 text-center",
                  overlay,
                )}
              >
                <OverlayIcon className="h-14 w-14" strokeWidth={2.5} aria-hidden="true" />
                <p className="text-2xl font-black tracking-wide uppercase">{result.title}</p>
                <p className="max-w-64 text-lg font-bold">{result.detail}</p>
                {result.badge ? (
                  <span className="rounded-full bg-white px-3 py-0.5 text-sm font-bold text-navy">
                    {result.badge}
                  </span>
                ) : null}
                <p className="text-xs font-semibold tracking-widest uppercase">
                  Tap to dismiss
                </p>
              </button>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy/5 text-navy/30">
                  <CalendarDays className="h-8 w-8" aria-hidden="true" />
                </span>
                <p className="max-w-64 text-sm text-navy/50">
                  Simulate a scan to see the full-screen result the door team
                  gets.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
