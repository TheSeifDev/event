"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertCircle,
  Loader2,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StaffRecord } from "./types";

const staffFormSchema = z.object({
  name: z.string().trim().min(2, "الاسم لا يقل عن حرفين").max(120),
  email: z.string().trim().email("بريد إلكتروني غير صالح"),
});

type StaffFormValues = z.infer<typeof staffFormSchema>;

export function EventStaffPanel({ eventId }: { eventId: string }) {
  const [staff, setStaff] = useState<StaffRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormValues>({
    resolver: zodResolver(staffFormSchema),
    defaultValues: { name: "", email: "" },
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadStaff() {
      try {
        const res = await fetch(`/api/events/${eventId}/staff`, {
          signal: controller.signal,
        });
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          staff?: StaffRecord[];
        };
        if (!res.ok) {
          setLoadError(body.error ?? "تعذّر تحميل أعضاء الفريق");
          return;
        }
        setStaff(body.staff ?? []);
        setLoadError(null);
      } catch (err) {
        if ((err as { name?: string }).name !== "AbortError") {
          setLoadError("تعذّر الاتصال بالخادم");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadStaff();
    return () => controller.abort();
  }, [eventId, reloadTick]);

  async function onAddStaff(values: StaffFormValues) {
    setSubmitError(null);
    try {
      const res = await fetch(`/api/events/${eventId}/staff`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSubmitError(body.error ?? "تعذّر إسناد عضو الفريق");
        return;
      }
      reset();
      setLoading(true);
      setReloadTick((t) => t + 1);
    } catch {
      setSubmitError("تعذّر الاتصال بالخادم");
    }
  }

  return (
    <Card className="bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-[#14163A]">
          <Users className="h-5 w-5 text-[#E8B23A]" />
          <span>فريق التنظيم (OC)</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit(onAddStaff)} className="grid gap-3 sm:grid-cols-3">
          <div>
            <input
              type="text"
              placeholder="اسم عضو الفريق"
              {...register("name")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#14163A]"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-[#C8243C]">{errors.name.message}</p>
            )}
          </div>

          <div>
            <input
              type="email"
              placeholder="oc@example.com"
              {...register("email")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#14163A]"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#C8243C]">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#14163A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f2357] disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4 text-[#E8B23A]" />
            )}
            <span>إضافة وإسناد OC</span>
          </button>
        </form>

        {submitError && (
          <div className="flex items-center gap-2 rounded-lg border border-[#C8243C]/30 bg-[#C8243C]/10 px-3 py-2 text-sm text-[#C8243C]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 py-4 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>جاري تحميل أعضاء الفريق...</span>
          </div>
        )}

        {!loading && loadError && (
          <div className="flex items-center gap-2 rounded-lg border border-[#C8243C]/30 bg-[#C8243C]/10 px-3 py-2 text-sm text-[#C8243C]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {!loading && !loadError && staff.length === 0 && (
          <p className="rounded-lg border border-dashed py-6 text-center text-sm text-slate-500">
            لم يتم إسناد أي عضو تنظيم لهذه الفعالية بعد.
          </p>
        )}

        {!loading && !loadError && staff.length > 0 && (
          <ul className="divide-y rounded-lg border">
            {staff.map((member) => (
              <li
                key={member.assignmentId}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium text-[#14163A]">{member.name}</p>
                  <p className="text-xs text-slate-500">{member.email}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#14163A]/10 px-2.5 py-1 text-xs font-semibold text-[#14163A]">
                  {member.role === "admin" ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-[#E8B23A]" />
                  ) : (
                    <UserCheck className="h-3.5 w-3.5 text-[#2FA36B]" />
                  )}
                  <span>{member.role.toUpperCase()}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
