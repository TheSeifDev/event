import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { EventManageClient } from "@/components/dashboard/event-manage-client";

async function EventManageLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventManageClient eventId={id} />;
}

export default function EventManagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-[#14163A]" />
          <span>جاري تحميل صفحة الفعالية...</span>
        </div>
      }
    >
      <EventManageLoader params={params} />
    </Suspense>
  );
}
