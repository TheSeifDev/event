import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { EventsListClient } from "@/components/dashboard/events-list-client";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-[#14163A]" />
          <span>جاري التحميل...</span>
        </div>
      }
    >
      <EventsListClient />
    </Suspense>
  );
}
