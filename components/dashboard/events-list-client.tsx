"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  Plus,
  QrCode,
  RefreshCw,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EventRecord } from "./types";

export function EventsListClient() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [role, setRole] = useState<"admin" | "oc" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvents() {
      try {
        const res = await fetch("/api/events", { signal: controller.signal });
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          events?: EventRecord[];
          role?: "admin" | "oc";
        };
        if (!res.ok) {
          setError(body.error ?? "تعذّر تحميل قائمة الفعاليات");
          return;
        }
        setEvents(body.events ?? []);
        setRole(body.role ?? null);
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

    loadEvents();
    return () => controller.abort();
  }, [reloadTick]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14163A]">الفعاليات</h1>
          <p className="text-sm text-slate-600">
            {role === "admin"
              ? "إدارة فعاليات المنظمة وفريق التنظيم ومتابعة المسجلين"
              : "الفعاليات المسندة إليك لمسح التذاكر على الباب"}
          </p>
        </div>

        {role === "admin" && (
          <Link
            href="/dashboard/events/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#14163A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f2357]"
          >
            <Plus className="h-4 w-4 text-[#E8B23A]" />
            <span>إنشاء فعالية جديدة</span>
          </Link>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 rounded-xl border bg-white py-14 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-[#14163A]" />
          <span>جاري تحميل الفعاليات...</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C8243C]/30 bg-[#C8243C]/10 p-4 text-sm text-[#C8243C]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#C8243C] px-4 py-2 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <Card className="bg-white py-10 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <Calendar className="h-10 w-10 text-slate-400" />
            {role === "admin" ? (
              <>
                <p className="text-base font-medium text-[#14163A]">
                  لا توجد فعاليات حتى الآن
                </p>
                <p className="text-sm text-slate-500">
                  ابدأ بإنشاء أول فعالية لإصدار التذاكر وإسناد فريق التنظيم.
                </p>
                <Link
                  href="/dashboard/events/new"
                  className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#14163A] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4 text-[#E8B23A]" />
                  <span>إنشاء فعالية</span>
                </Link>
              </>
            ) : (
              <>
                <p className="text-base font-medium text-[#14163A]">
                  لم يتم إسنادك لأي فعالية بعد
                </p>
                <p className="text-sm text-slate-500">
                  اطلب من مسؤول المنظمة إسنادك لفعالية، وسيظهر رابط المسح هنا.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => (
            <Card key={event.id} className="bg-white shadow-sm">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg font-semibold text-[#14163A]" dir="auto">
                      {event.name}
                    </CardTitle>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      /{event.slug}
                    </p>
                  </div>

                  {event.registrationOpen ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2FA36B]/15 px-2.5 py-1 text-xs font-semibold text-[#2FA36B]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>التسجيل مفتوح</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C8243C]/15 px-2.5 py-1 text-xs font-semibold text-[#C8243C]">
                      <Lock className="h-3.5 w-3.5" />
                      <span>التسجيل مغلق</span>
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#E8B23A]" />
                    {new Date(event.startsAt).toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#14163A]" />
                    السعة: {event.capacity}
                  </span>
                  {event.location && (
                    <span className="inline-flex items-center gap-1" dir="auto">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      {event.location}
                    </span>
                  )}
                </div>

                {role === "admin" ? (
                  <Link
                    href={`/dashboard/events/${event.id}`}
                    className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-[#14163A]/20 bg-[#F7F7FB] px-4 py-2 text-sm font-semibold text-[#14163A] transition hover:bg-[#14163A] hover:text-white"
                  >
                    إدارة الفعالية والحضور
                  </Link>
                ) : (
                  <Link
                    href={`/scan/${event.id}`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#14163A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f2357]"
                  >
                    <QrCode className="h-4 w-4 text-[#E8B23A]" />
                    <span>فتح شاشة المسح</span>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
