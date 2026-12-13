"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flip, gsap, registerMotion } from "@/lib/motion/register";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import type { AttendeeRecord, PaginationMeta } from "./types";

const STATUS_BADGE: Record<
  AttendeeRecord["status"],
  { label: string; className: string; Icon: typeof CheckCircle2 }
> = {
  inside: {
    label: "بالداخل",
    className: "bg-[#2FA36B]/15 text-[#2FA36B]",
    Icon: CheckCircle2,
  },
  outside: {
    label: "بالخارج",
    className: "bg-[#E8B23A]/20 text-[#8a6108]",
    Icon: Clock,
  },
  cancelled: {
    label: "ملغاة",
    className: "bg-[#C8243C]/15 text-[#C8243C]",
    Icon: XCircle,
  },
};

export function EventAttendeesPanel({ eventId }: { eventId: string }) {
  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebouncedValue(searchInput, 300);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AttendeeRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const queryKey = `${eventId}:${debouncedQuery.trim()}:${page}`;
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const loading = loadedKey !== queryKey;

  const tbodyRef = useRef<HTMLTableSectionElement>(null);
  const pendingFlip = useRef<ReturnType<typeof Flip.getState> | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAttendees() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
        });
        if (debouncedQuery.trim()) {
          params.set("q", debouncedQuery.trim());
        }

        const res = await fetch(
          `/api/events/${eventId}/attendees?${params.toString()}`,
          { signal: controller.signal },
        );
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          items?: AttendeeRecord[];
          pagination?: PaginationMeta;
        };

        if (!res.ok) {
          setError(body.error ?? "تعذّر تحميل قائمة الحضور");
          return;
        }

        // Snapshot the rows still on screen so the table can animate between
        // the old and new set instead of swapping them abruptly.
        const tbody = tbodyRef.current;
        if (
          tbody &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          registerMotion();
          pendingFlip.current = Flip.getState(
            tbody.querySelectorAll("[data-flip-row]")
          );
        }

        setItems(body.items ?? []);
        if (body.pagination) setPagination(body.pagination);
        setError(null);
      } catch (err) {
        if ((err as { name?: string }).name !== "AbortError") {
          setError("تعذّر الاتصال بالخادم");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadedKey(queryKey);
        }
      }
    }

    loadAttendees();
    return () => controller.abort();
  }, [eventId, debouncedQuery, page, queryKey]);

  useLayoutEffect(() => {
    const state = pendingFlip.current;
    pendingFlip.current = null;
    if (!state) return;

    const flip = Flip.from(state, {
      duration: 0.45,
      ease: "power2.out",
      onEnter: (entering) =>
        gsap.from(entering, { y: 12, duration: 0.35, ease: "power2.out" }),
    });

    return () => {
      flip.kill();
      const targets = flip.targets();
      if (targets.length > 0) {
        gsap.set(targets, { clearProps: "transform" });
      }
    };
  }, [items]);

  return (
    <Card className="bg-white shadow-sm">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-[#14163A]">
            <Users className="h-5 w-5 text-[#E8B23A]" />
            <span>المسجلون والحضور ({pagination.total})</span>
          </CardTitle>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setPage(1);
                setSearchInput(e.target.value);
              }}
              placeholder="ابحث بالاسم أو رقم الهاتف..."
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm outline-none focus:border-[#14163A]"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-[#14163A]" />
            <span>جاري البحث وتحميل الحضور...</span>
          </div>
        )}

        {!loading && error && (
          <div className="flex items-center gap-2 rounded-lg border border-[#C8243C]/30 bg-[#C8243C]/10 px-3 py-2.5 text-sm text-[#C8243C]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="rounded-lg border border-dashed py-8 text-center text-sm text-slate-500">
            {debouncedQuery.trim()
              ? "لا توجد نتائج مطابقة للبحث."
              : "لا يوجد مسجلون في هذه الفعالية حتى الآن."}
          </div>
        )}

        {!error && items.length > 0 && (
          <>
            <div
              className="overflow-x-auto rounded-lg border"
              aria-busy={loading}
            >
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F7FB] text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5">الاسم</th>
                    <th className="px-3 py-2.5">نوع التذكرة</th>
                    <th className="px-3 py-2.5">البريد الإلكتروني</th>
                    <th className="px-3 py-2.5">الهاتف</th>
                    <th className="px-3 py-2.5">الحالة</th>
                  </tr>
                </thead>
                <tbody ref={tbodyRef} className="divide-y">
                  {items.map((attendee) => {
                    const badge = STATUS_BADGE[attendee.status];
                    const StatusIcon = badge.Icon;
                    return (
                      <tr
                        key={attendee.id}
                        data-flip-row
                        data-flip-id={attendee.id}
                      >
                        <td
                          className="px-3 py-2.5 font-medium text-[#14163A]"
                          dir="auto"
                        >
                          {attendee.attendeeName}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {attendee.ticketTypeName ?? "—"}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{attendee.email}</td>
                        <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                          {attendee.phone ?? "—"}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{badge.label}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                صفحة {pagination.page} من {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-md border px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  السابق
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-md border px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  التالي
                </button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
