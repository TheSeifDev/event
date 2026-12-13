"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { eventFormSchema, type EventFormValues } from "@/lib/validators/events";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EventRecord } from "./types";

interface EventFormProps {
  mode: "create" | "edit";
  initialEvent?: EventRecord;
  onUpdated?: (event: EventRecord) => void;
}

function toLocalDatetimeInput(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function EventForm({ mode, initialEvent, onUpdated }: EventFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: initialEvent?.name ?? "",
      description: initialEvent?.description ?? "",
      location: initialEvent?.location ?? "",
      startsAt: toLocalDatetimeInput(initialEvent?.startsAt),
      endsAt: toLocalDatetimeInput(initialEvent?.endsAt),
      capacity: initialEvent?.capacity ?? 100,
      registrationOpen: initialEvent?.registrationOpen ?? true,
      trackExit: initialEvent?.trackExit ?? true,
      isPublic: initialEvent?.isPublic ?? false,
    },
  });

  async function onSubmit(values: EventFormValues) {
    setServerError(null);
    setSavedNotice(null);

    const payload = {
      name: values.name,
      description: values.description?.trim() ? values.description.trim() : null,
      location: values.location?.trim() ? values.location.trim() : null,
      startsAt: new Date(values.startsAt).toISOString(),
      endsAt: values.endsAt ? new Date(values.endsAt).toISOString() : null,
      capacity: values.capacity,
      registrationOpen: values.registrationOpen,
      trackExit: values.trackExit,
      isPublic: values.isPublic,
    };

    try {
      const endpoint =
        mode === "create" ? "/api/events" : `/api/events/${initialEvent?.id}`;
      const res = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        event?: EventRecord;
      };

      if (!res.ok || !body.event) {
        setServerError(body.error ?? "تعذّر حفظ بيانات الفعالية");
        return;
      }

      if (mode === "create") {
        router.push(`/dashboard/events/${body.event.id}`);
        return;
      }

      setSavedNotice("تم تحديث الفعالية بنجاح");
      onUpdated?.(body.event);
    } catch {
      setServerError("حدث خطأ في الاتصال بالخادم");
    }
  }

  return (
    <Card className="bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-[#14163A]">
          {mode === "create" ? "إنشاء فعالية جديدة" : "تعديل بيانات الفعالية"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="flex items-center gap-2 rounded-lg border border-[#C8243C]/30 bg-[#C8243C]/10 px-3 py-2 text-sm text-[#C8243C]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {savedNotice && (
            <div className="flex items-center gap-2 rounded-lg border border-[#2FA36B]/30 bg-[#2FA36B]/10 px-3 py-2 text-sm text-[#2FA36B]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-[#14163A]">
                اسم الفعالية
              </label>
              <input
                type="text"
                dir="auto"
                {...register("name")}
                placeholder="مثال: Cairo Tech Summit 2026"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#14163A]"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[#C8243C]">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#14163A]">
                تاريخ ووقت البداية
              </label>
              <input
                type="datetime-local"
                {...register("startsAt")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#14163A]"
              />
              {errors.startsAt && (
                <p className="mt-1 text-xs text-[#C8243C]">{errors.startsAt.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#14163A]">
                تاريخ ووقت النهاية (اختياري)
              </label>
              <input
                type="datetime-local"
                {...register("endsAt")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#14163A]"
              />
              {errors.endsAt && (
                <p className="mt-1 text-xs text-[#C8243C]">{errors.endsAt.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#14163A]">
                السعة القصوى
              </label>
              <input
                type="number"
                min={1}
                {...register("capacity", { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#14163A]"
              />
              {errors.capacity && (
                <p className="mt-1 text-xs text-[#C8243C]">{errors.capacity.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#14163A]">
                المكان
              </label>
              <input
                type="text"
                dir="auto"
                {...register("location")}
                placeholder="القاعة أو العنوان"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#14163A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-[#14163A]">
                الوصف
              </label>
              <textarea
                rows={3}
                dir="auto"
                {...register("description")}
                placeholder="تفاصيل الفعالية..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#14163A]"
              />
            </div>

            <label className="sm:col-span-2 flex items-center gap-2.5 text-sm font-medium text-[#14163A]">
              <input
                type="checkbox"
                {...register("registrationOpen")}
                className="h-4 w-4 accent-[#14163A]"
              />
              <span>فتح التسجيل العام للفعالية</span>
            </label>

            <label className="sm:col-span-2 flex items-start gap-2.5 text-sm font-medium text-[#14163A]">
              <input
                type="checkbox"
                {...register("trackExit")}
                className="mt-0.5 h-4 w-4 accent-[#14163A]"
              />
              <span>
                تتبّع الخروج وإعادة الدخول
                <span className="mt-0.5 block text-xs font-normal text-slate-500">
                  عند إيقافه تُستخدم كل تذكرة للدخول مرة واحدة فقط، وتُخفى أزرار
                  الخروج في شاشة المسح.
                </span>
              </span>
            </label>

            <label className="sm:col-span-2 flex items-start gap-2.5 text-sm font-medium text-[#14163A]">
              <input
                type="checkbox"
                {...register("isPublic")}
                className="mt-0.5 h-4 w-4 accent-[#14163A]"
              />
              <span>
                عرض الفعالية في الدليل العام
                <span className="mt-0.5 block text-xs font-normal text-slate-500">
                  تظهر الفعاليات العامة في صفحة /events للزوار، إلى جانب رابط
                  التسجيل الخاص بها.
                </span>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#14163A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f2357] disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{mode === "create" ? "إنشاء الفعالية" : "حفظ التعديلات"}</span>
          </button>
        </form>
      </CardContent>
    </Card>
  );
}
