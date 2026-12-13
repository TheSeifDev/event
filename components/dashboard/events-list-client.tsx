"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowUpLeft,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  MapPin,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Ticket,
  Users,
} from "lucide-react";
import type { EventRecord, EventStatsRecord } from "./types";

type FilterMode = "all" | "open" | "closed" | "upcoming";

export function EventsListClient() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [statsByEvent, setStatsByEvent] = useState<
    Record<string, EventStatsRecord>
  >({});
  const [role, setRole] = useState<"admin" | "oc" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [now, setNow] = useState(0);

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
        const loadedEvents = body.events ?? [];
        setNow(Date.now());
        setEvents(loadedEvents);
        setRole(body.role ?? null);
        setError(null);

        // Fetch live stats for the most recent events so KPIs and progress bars are real.
        const targetEvents = loadedEvents.slice(0, 8);
        const results = await Promise.allSettled(
          targetEvents.map(async (ev) => {
            const statsRes = await fetch(`/api/events/${ev.id}/stats`, {
              signal: controller.signal,
            });
            if (!statsRes.ok) return null;
            const data = (await statsRes.json()) as EventStatsRecord;
            return { id: ev.id, data };
          })
        );

        if (!controller.signal.aborted) {
          const map: Record<string, EventStatsRecord> = {};
          for (const item of results) {
            if (item.status === "fulfilled" && item.value) {
              map[item.value.id] = item.value.data;
            }
          }
          setStatsByEvent(map);
        }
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

  async function handleCopyLink(event: EventRecord) {
    const url = `${window.location.origin}/e/${event.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(event.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === event.id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  const metrics = useMemo(() => {
    const totalEvents = events.length;
    const openCount = events.filter((e) => e.registrationOpen).length;
    const upcomingCount = events.filter(
      (e) => new Date(e.startsAt).getTime() >= now
    ).length;

    let totalRegistered = 0;
    let totalInside = 0;
    let totalCapacity = 0;

    for (const ev of events) {
      totalCapacity += ev.capacity;
      const st = statsByEvent[ev.id];
      if (st) {
        totalRegistered += st.registered;
        totalInside += st.inside;
      }
    }

    const occupancy =
      totalCapacity > 0
        ? Math.min(100, Math.round((totalRegistered / totalCapacity) * 100))
        : 0;

    return {
      totalEvents,
      openCount,
      closedCount: totalEvents - openCount,
      upcomingCount,
      totalRegistered,
      totalInside,
      totalCapacity,
      occupancy,
    };
  }, [events, statsByEvent, now]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();

    return events.filter((ev) => {
      if (filter === "open" && !ev.registrationOpen) return false;
      if (filter === "closed" && ev.registrationOpen) return false;
      if (filter === "upcoming" && new Date(ev.startsAt).getTime() < now) {
        return false;
      }
      if (!q) return true;
      return (
        ev.name.toLowerCase().includes(q) ||
        ev.slug.toLowerCase().includes(q) ||
        (ev.location ?? "").toLowerCase().includes(q)
      );
    });
  }, [events, filter, search, now]);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            لوحة التحكم والفعاليات
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {role === "admin"
              ? "متابعة التسجيلات المباشرة، إدارة السعة، وتنظيم فريق المسح على الباب"
              : "الفعاليات المسندة إليك لمسح التذاكر ومتابعة الحضور"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRetry}
            disabled={loading}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-navy/15 bg-white px-4 py-2 text-xs font-semibold text-navy shadow-xs transition hover:bg-navy/5 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>تحديث</span>
          </button>

          {role === "admin" && (
            <Link
              href="/dashboard/events/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy/90"
            >
              <Plus className="h-4 w-4 text-gold" />
              <span>إنشاء فعالية جديدة</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      {!loading && !error && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                إجمالي الفعاليات
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/5 text-navy">
                <Calendar className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-black text-navy">
              {metrics.totalEvents}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.upcomingCount} فعالية قادمة
            </p>
          </div>

          <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                التسجيل المفتوح
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-green/15 text-brand-green">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-black text-navy">
              {metrics.openCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.closedCount} فعالية مغلقة
            </p>
          </div>

          <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                إجمالي المسجلين
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/20 text-navy">
                <Ticket className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-black text-navy">
              {metrics.totalRegistered}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              من أصل {metrics.totalCapacity} مقعد ({metrics.occupancy}%)
            </p>
          </div>

          <div className="rounded-2xl border border-navy/10 bg-navy p-5 text-white shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white/70">
                داخل القاعة الآن
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-gold">
                <Activity className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-black text-white">
              {metrics.totalInside}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-white/65">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-green" />
              تحديث حي من بوابات المسح
            </p>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      {!loading && !error && events.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-navy/10 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم الفعالية أو المكان..."
              className="h-10 w-full rounded-xl border border-navy/10 bg-[#F7F7FB] pr-10 pl-3 text-sm text-navy outline-none transition focus:border-gold focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "الكل" },
                { id: "open", label: "مفتوحة" },
                { id: "closed", label: "مغلقة" },
                { id: "upcoming", label: "قادمة" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  filter === tab.id
                    ? "bg-navy text-white"
                    : "bg-[#F7F7FB] text-slate-600 hover:bg-navy/10 hover:text-navy"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-navy/10 bg-white"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-red/30 bg-brand-red/10 p-5 text-sm text-brand-red">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-red px-4 py-2 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && events.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-navy/20 bg-white py-16 text-center shadow-xs">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-gold">
            <Calendar className="h-7 w-7" />
          </span>
          {role === "admin" ? (
            <>
              <p className="text-lg font-bold text-navy">
                لا توجد فعاليات حتى الآن
              </p>
              <p className="max-w-sm text-sm text-slate-500">
                ابدأ بإنشاء أول فعالية لإصدار تذاكر QR وإسناد فريق التنظيم.
              </p>
              <Link
                href="/dashboard/events/new"
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4 text-gold" />
                <span>إنشاء فعالية</span>
              </Link>
            </>
          ) : (
            <>
              <p className="text-lg font-bold text-navy">
                لم يتم إسنادك لأي فعالية بعد
              </p>
              <p className="max-w-sm text-sm text-slate-500">
                اطلب من مسؤول المنظمة إسنادك لفعالية، وسيظهر رابط المسح هنا.
              </p>
            </>
          )}
        </div>
      )}

      {/* No Search Results */}
      {!loading &&
        !error &&
        events.length > 0 &&
        filteredEvents.length === 0 && (
          <div className="rounded-2xl border border-navy/10 bg-white py-12 text-center text-sm text-slate-500">
            لا توجد فعاليات مطابقة لبحثك الحالي.
          </div>
        )}

      {/* Events Grid */}
      {!loading && !error && filteredEvents.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredEvents.map((event) => {
            const st = statsByEvent[event.id];
            const registered = st?.registered ?? 0;
            const inside = st?.inside ?? 0;
            const fillPercent =
              event.capacity > 0
                ? Math.min(100, Math.round((registered / event.capacity) * 100))
                : 0;

            return (
              <article
                key={event.id}
                className="flex flex-col justify-between rounded-2xl border border-navy/10 bg-white p-6 shadow-xs transition hover:border-navy/25 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2
                        className="truncate text-lg font-bold text-navy"
                        dir="auto"
                      >
                        {event.name}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs text-slate-400">
                        /e/{event.slug}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {event.isPublic && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-navy/5 px-2.5 py-1 text-[11px] font-semibold text-navy/70">
                          <Globe className="h-3 w-3" />
                          عامة
                        </span>
                      )}
                      {event.registrationOpen ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-green/15 px-2.5 py-1 text-[11px] font-bold text-brand-green">
                          <CheckCircle2 className="h-3 w-3" />
                          مفتوح
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-red/15 px-2.5 py-1 text-[11px] font-bold text-brand-red">
                          <Lock className="h-3 w-3" />
                          مغلق
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-gold" />
                      {new Date(event.startsAt).toLocaleString("ar-EG", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-navy/70" />
                      السعة: {event.capacity}
                    </span>
                    {event.location && (
                      <span
                        className="inline-flex items-center gap-1.5"
                        dir="auto"
                      >
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {event.location}
                      </span>
                    )}
                  </div>

                  {/* Live Occupancy Bar */}
                  <div className="mt-5 rounded-xl bg-[#F7F7FB] p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-navy">
                        المسجلون: {st ? `${registered} / ${event.capacity}` : "—"}
                      </span>
                      <span className="font-medium text-slate-500">
                        داخل القاعة: {st ? inside : "—"}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-navy/10">
                      <div
                        className="h-full rounded-full bg-gold transition-all duration-500"
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy/10 pt-4">
                  {role === "admin" ? (
                    <>
                      <Link
                        href={`/dashboard/events/${event.id}`}
                        className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy/90"
                      >
                        <span>إدارة الفعالية</span>
                        <ArrowUpLeft className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/scan/${event.id}`}
                        title="فتح شاشة المسح"
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-navy/15 bg-white px-3 py-2 text-xs font-semibold text-navy transition hover:bg-navy/5"
                      >
                        <QrCode className="h-3.5 w-3.5 text-gold" />
                        <span>المسح</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(event)}
                        title="نسخ رابط التسجيل"
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-navy/15 bg-white px-3 py-2 text-xs font-semibold text-navy transition hover:bg-navy/5"
                      >
                        {copiedId === event.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-brand-green" />
                            <span className="text-brand-green">تم النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-slate-500" />
                            <span>نسخ الرابط</span>
                          </>
                        )}
                      </button>
                      <Link
                        href={`/e/${event.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`فتح صفحة التسجيل لـ ${event.name}`}
                        className="inline-flex min-h-9 items-center justify-center rounded-xl border border-navy/15 bg-white px-2.5 py-2 text-slate-600 transition hover:bg-navy/5 hover:text-navy"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  ) : (
                    <Link
                      href={`/scan/${event.id}`}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy/90"
                    >
                      <QrCode className="h-4 w-4 text-gold" />
                      <span>فتح شاشة المسح</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
