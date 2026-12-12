import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { EventForm } from "@/components/dashboard/event-form";

export default function NewEventPage() {
  return (
    <div className="space-y-4">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#14163A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>العودة للفعاليات</span>
      </Link>

      <Suspense
        fallback={
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-[#14163A]" />
            <span>جاري تجهيز النموذج...</span>
          </div>
        }
      >
        <EventForm mode="create" />
      </Suspense>
    </div>
  );
}
