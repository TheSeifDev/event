"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Loader2,
  QrCode,
} from "lucide-react";
import { EventAttendeesPanel } from "./event-attendees-panel";
import { EventForm } from "./event-form";
import { EventStaffPanel } from "./event-staff-panel";
import { EventStatsPanel } from "./event-stats-panel";
import type { EventRecord } from "./types";

export function EventManageClient({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function copyRegistrationLink() {
    if (!event) return;
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/e/${event.slug}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be denied; the slug under the title stays visible.
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetail() {
      try {
        const res = await fetch(`/api/events/${eventId}`, {
          signal: controller.signal,
        });
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          event?: EventRecord;
        };
        if (!res.ok || !body.event) {
          setError(body.error ?? "تعذّر تحميل بيانات الفعالية");
          return;
        }
        setEvent(body.event);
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

    loadDetail();
    return () => controller.abort();
  }, [eventId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border bg-white py-16 text-sm text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-[#14163A]" />
        <span>جاري تحميل بيانات الفعالية...</span>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-xl border border-[#C8243C]/30 bg-[#C8243C]/10 p-4 text-sm text-[#C8243C]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error ?? "الفعالية غير موجودة"}</span>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14163A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>العودة لقائمة الفعاليات</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#14163A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>العودة للوحة الفعاليات</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#14163A]" dir="auto">
            {event.name}
          </h1>
          <p className="font-mono text-xs text-slate-500">/{event.slug}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void copyRegistrationLink()}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#14163A]/20 bg-white px-4 py-2 text-sm font-semibold text-[#14163A] transition hover:bg-[#F7F7FB]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#2FA36B]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copied ? "تم نسخ الرابط" : "نسخ رابط التسجيل"}</span>
          </button>
          <Link
            href={`/scan/${event.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#14163A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f2357]"
          >
            <QrCode className="h-4 w-4 text-[#E8B23A]" />
            <span>فتح شاشة المسح</span>
          </Link>
        </div>
      </div>

      <EventStatsPanel eventId={event.id} eventSlug={event.slug} />
      <EventForm mode="edit" initialEvent={event} onUpdated={setEvent} />
      <EventStaffPanel eventId={event.id} />
      <EventAttendeesPanel eventId={event.id} />
    </div>
  );
}
