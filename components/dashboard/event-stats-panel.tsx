"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Percent,
  Ticket,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedNumber } from "@/components/motion/animated-number";
import type { EventStatsRecord } from "./types";

const POLL_INTERVAL_MS = 5000;

export function EventStatsPanel({
  eventId,
  eventSlug,
}: {
  eventId: string;
  eventSlug: string;
}) {
  const [stats, setStats] = useState<EventStatsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    let timerId: ReturnType<typeof setInterval> | null = null;
    let activeController: AbortController | null = null;

    async function fetchStats() {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;

      try {
        const res = await fetch(`/api/events/${eventId}/stats`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          stats?: EventStatsRecord;
        };
        if (!res.ok || !body.stats) {
          setError(body.error ?? "تعذّر تحديث الإحصائيات");
          return;
        }
        setStats(body.stats);
        setError(null);
      } catch (err) {
        if ((err as { name?: string }).name !== "AbortError") {
          setError("تعذّر الاتصال بالخادم");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    function stopPolling() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startPolling() {
      stopPolling();
      // Always read once, even in a background tab: the first numbers should
      // be ready the moment the organizer looks at the page.
      void fetchStats();
      if (document.visibilityState === "hidden") return;
      timerId = setInterval(() => {
        if (document.visibilityState === "visible") {
          void fetchStats();
        }
      }, POLL_INTERVAL_MS);
    }

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        stopPolling();
      } else {
        startPolling();
      }
    }

    startPolling();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopPolling();
      activeController?.abort();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [eventId]);

  async function handleExport() {
    setExporting(true);
    setExportError(null);

    try {
      const res = await fetch(`/api/events/${eventId}/export`);
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setExportError(body.error ?? "تعذّر تصدير ملف CSV");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${eventSlug}-attendees.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setExportError("تعذّر الاتصال بالخادم أثناء التصدير");
    } finally {
      setExporting(false);
    }
  }

  const cards = stats
    ? [
        {
          label: "المسجلون",
          content: (
            <>
              <AnimatedNumber value={stats.registered} />
              <span className="text-sm font-semibold text-slate-400">
                {" / "}
                {stats.capacity}
              </span>
            </>
          ),
          tone: "text-[#14163A] bg-[#14163A]/10",
          Icon: Users,
        },
        {
          label: "بالداخل",
          content: <AnimatedNumber value={stats.inside} />,
          tone: "text-[#2FA36B] bg-[#2FA36B]/15",
          Icon: CheckCircle2,
        },
        {
          label: "بالخارج",
          content: <AnimatedNumber value={stats.outside} />,
          tone: "text-[#8a6108] bg-[#E8B23A]/20",
          Icon: Clock,
        },
        {
          label: "المتبقي",
          content: <AnimatedNumber value={stats.remaining} />,
          tone: "text-[#14163A] bg-slate-100",
          Icon: Ticket,
        },
        {
          label: "نسبة الحضور",
          content: <AnimatedNumber value={stats.attendanceRate} suffix="%" />,
          tone: "text-[#2FA36B] bg-[#2FA36B]/15",
          Icon: Percent,
        },
      ]
    : [];

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-[#14163A]">
          <Activity className="h-4 w-4 text-[#2FA36B]" />
          <span>إحصائيات لحظية (تحديث كل 5 ثوانٍ)</span>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#2FA36B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#278a5b] disabled:opacity-60"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>تصدير الحضور CSV</span>
        </button>
      </div>

      {exportError && (
        <div className="flex items-center gap-2 rounded-lg border border-[#C8243C]/30 bg-[#C8243C]/10 px-3 py-2 text-sm text-[#C8243C]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{exportError}</span>
        </div>
      )}

      {loading && !stats && (
        <div className="flex items-center justify-center gap-2 rounded-xl border bg-white py-8 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-[#14163A]" />
          <span>جاري تحميل الإحصائيات...</span>
        </div>
      )}

      {error && !stats && (
        <div className="flex items-center gap-2 rounded-lg border border-[#C8243C]/30 bg-[#C8243C]/10 px-3 py-2.5 text-sm text-[#C8243C]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {stats && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map(({ label, content, tone, Icon }) => (
            <Card key={label} size="sm" className="bg-white shadow-sm">
              <CardContent className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-xl font-bold text-[#14163A] tabular-nums">
                    {content}
                  </p>
                </div>
                <span className={`rounded-lg p-2 ${tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
