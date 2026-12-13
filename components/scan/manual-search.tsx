"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Search, SearchX, Users, WifiOff } from "lucide-react";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import type {
  AttendeeItem,
  AttendeesResponse,
  ScanDirection,
  TicketStatus,
} from "./api";

const STATUS_CHIP: Record<TicketStatus, { label: string; className: string }> = {
  inside: { label: "Inside", className: "bg-brand-green/15 text-brand-green" },
  outside: { label: "Outside", className: "bg-navy/10 text-navy" },
  cancelled: { label: "Cancelled", className: "bg-brand-red/15 text-brand-red" },
};

type SearchState = "idle" | "loading" | "ready" | "error";

interface ManualSearchProps {
  eventId: string;
  onAction: (ticketId: string, direction: ScanDirection) => Promise<void>;
  trackExit: boolean;
}

export function ManualSearch({
  eventId,
  onAction,
  trackExit,
}: ManualSearchProps) {
  const [query, setQuery] = useState("");
  const [searchState, setSearchState] = useState<SearchState>("idle");
  const [items, setItems] = useState<AttendeeItem[]>([]);
  const [retryToken, setRetryToken] = useState(0);
  const [pendingTicketId, setPendingTicketId] = useState<string | null>(null);
  const debouncedQuery = useDebouncedValue(query, 400);

  useEffect(() => {
    const term = debouncedQuery.trim();
    if (term.length === 0) return;

    const controller = new AbortController();

    (async () => {
      setSearchState("loading");
      try {
        const response = await fetch(
          `/api/events/${eventId}/attendees?q=${encodeURIComponent(term)}&page=1&limit=20`,
          { credentials: "same-origin", signal: controller.signal }
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = (await response.json()) as AttendeesResponse;
        setItems(body.items);
        setSearchState("ready");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSearchState("error");
      }
    })();

    return () => controller.abort();
  }, [debouncedQuery, eventId, retryToken]);

  const handleAction = useCallback(
    async (ticketId: string, direction: ScanDirection) => {
      if (pendingTicketId !== null) return;
      setPendingTicketId(ticketId);
      try {
        await onAction(ticketId, direction);
      } finally {
        setPendingTicketId(null);
        // Re-read the list so the status chip reflects the scan that just landed.
        setRetryToken((token) => token + 1);
      }
    },
    [onAction, pendingTicketId]
  );

  const term = debouncedQuery.trim();
  // Derived so clearing the input never needs a synchronous state reset.
  const view: SearchState = term.length === 0 ? "idle" : searchState;

  return (
    <section
      id="manual-search"
      aria-label="Manual check-in"
      className="scroll-mt-4 rounded-2xl border border-navy/10 bg-white p-4"
    >
      <div className="mb-3 flex items-center gap-2 text-navy">
        <Users className="size-5 text-gold" aria-hidden />
        <h2 className="text-base font-bold">Manual check-in</h2>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-navy/40"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or phone"
          aria-label="Search attendees by name or phone"
          className="min-h-14 w-full rounded-xl border-2 border-navy/15 bg-paper pr-4 pl-12 text-lg font-medium text-navy placeholder:text-navy/60 focus:border-gold focus:outline-none"
        />
      </div>

      <div className="mt-3">
        {view === "idle" && (
          <p className="py-4 text-center text-sm text-navy/60">
            Type an attendee name or phone number to search.
          </p>
        )}

        {view === "loading" && (
          <p className="flex items-center justify-center gap-2 py-4 text-sm font-medium text-navy/60">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            Searching...
          </p>
        )}

        {view === "error" && (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <WifiOff className="size-6 text-brand-red" aria-hidden />
            <p className="text-sm font-medium text-navy/70">
              Could not search attendees.
            </p>
            <button
              type="button"
              onClick={() => setRetryToken((token) => token + 1)}
              className="min-h-11 rounded-xl bg-navy px-4 text-sm font-bold text-paper"
            >
              Retry search
            </button>
          </div>
        )}

        {view === "ready" && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <SearchX className="size-6 text-navy/40" aria-hidden />
            <p className="text-sm font-medium text-navy/70">
              No attendees match &quot;{term}&quot;.
            </p>
          </div>
        )}

        {view === "ready" && items.length > 0 && (
          <ul className="flex flex-col gap-2">
            {items.map((item) => {
              const chip = STATUS_CHIP[item.status];
              const pending = pendingTicketId === item.id;
              return (
                <li
                  key={item.id}
                  className="rounded-xl border border-navy/10 bg-paper p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-navy" dir="auto">
                        {item.attendeeName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        {item.phone ? (
                          <span className="text-sm text-navy/60">
                            {item.phone}
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-bold uppercase",
                            chip.className
                          )}
                        >
                          {chip.label}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        disabled={pendingTicketId !== null}
                        onClick={() => void handleAction(item.id, "in")}
                        className="min-h-12 min-w-14 rounded-xl bg-brand-green text-base font-black text-white disabled:opacity-40"
                      >
                        {pending ? "..." : "IN"}
                      </button>
                      {trackExit ? (
                        <button
                          type="button"
                          disabled={pendingTicketId !== null}
                          onClick={() => void handleAction(item.id, "out")}
                          className="min-h-12 min-w-14 rounded-xl bg-brand-red text-base font-black text-white disabled:opacity-40"
                        >
                          {pending ? "..." : "OUT"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
