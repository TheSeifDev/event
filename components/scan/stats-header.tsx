"use client";

import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/components/motion/animated-number";
import type { EventStats } from "./api";

const POLL_INTERVAL_MS = 5000;

interface StatsHeaderProps {
  eventId: string;
  eventName: string;
}

export function StatsHeader({ eventId, eventName }: StatsHeaderProps) {
  const [stats, setStats] = useState<EventStats | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/events/${eventId}/stats`, {
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const body = (await response.json()) as { stats?: EventStats };
        if (body.stats) setStats(body.stats);
      } catch {
        // Keep showing the last known numbers on transient network errors.
      }
    }

    void load();
    const timer = setInterval(() => {
      if (!document.hidden) void load();
    }, POLL_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [eventId]);

  const cells = [
    { label: "Inside", value: stats?.inside, valueClass: "text-brand-green" },
    { label: "Remaining", value: stats?.remaining, valueClass: "text-gold" },
    { label: "Capacity", value: stats?.capacity, valueClass: "text-paper" },
  ];

  return (
    <header className="bg-navy px-4 pt-4 pb-3 text-paper">
      <div className="mx-auto w-full max-w-lg">
        <h1 className="truncate text-lg font-bold" dir="auto">
          {eventName}
        </h1>
        <p className="text-xs font-semibold tracking-widest text-paper/60 uppercase">
          Door scanning
        </p>
        <dl className="mt-3 grid grid-cols-3 gap-2">
          {cells.map(({ label, value, valueClass }) => (
            <div
              key={label}
              className="rounded-xl bg-white/5 px-3 py-2 text-center"
            >
              <dt className="text-[11px] font-bold tracking-widest text-paper/60 uppercase">
                {label}
              </dt>
              <dd className={`text-2xl font-black tabular-nums ${valueClass}`}>
                {value === undefined ? "--" : <AnimatedNumber value={value} />}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
