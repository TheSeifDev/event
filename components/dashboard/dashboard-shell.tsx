"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ExternalLink,
  Globe,
  LayoutDashboard,
  Menu,
  PlusCircle,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";
import { SignOutButton } from "@/components/dashboard/sign-out-button";

interface DashboardShellProps {
  role: "admin" | "oc";
  children: ReactNode;
}

export function DashboardShell({ role, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      href: "/dashboard",
      label: "نظرة عامة والفعاليات",
      icon: LayoutDashboard,
      active: pathname === "/dashboard" || (pathname.startsWith("/dashboard/events/") && pathname !== "/dashboard/events/new"),
    },
    ...(role === "admin"
      ? [
          {
            href: "/dashboard/events/new",
            label: "إنشاء فعالية جديدة",
            icon: PlusCircle,
            active: pathname === "/dashboard/events/new",
          },
        ]
      : []),
  ];

  const externalItems = [
    { href: "/events", label: "صفحة الفعاليات العامة", icon: CalendarDays },
    { href: "/", label: "الموقع الرئيسي", icon: Globe },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-navy p-5 text-white">
      <div>
        <div className="flex items-center justify-between gap-2 pb-6 border-b border-white/10">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 font-bold"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold text-navy shadow-sm">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-base leading-none font-extrabold tracking-tight">
                Tazkara
              </span>
              <span className="mt-1 block text-[11px] font-medium text-white/55">
                لوحة إدارة الفعاليات
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="إغلاق القائمة"
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-white/40 uppercase">
            مساحة العمل
          </p>
          <nav aria-label="التنقل الرئيسي" className="mt-2 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  item.active
                    ? "bg-white/12 text-gold shadow-sm"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-white/40 uppercase">
            روابط سريعة
          </p>
          <nav aria-label="روابط عامة" className="mt-2 space-y-1">
            {externalItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/65 transition hover:bg-white/8 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-4">
        <div className="mb-3 flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs">
            <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
            <span className="font-semibold text-white/90">
              {role === "admin" ? "مدير المنظمة" : "فريق مسح الباب"}
            </span>
          </div>
          <span className="rounded-full bg-brand-green/20 px-2 py-0.5 text-[10px] font-bold text-brand-green">
            متصل
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl px-2 py-1 text-sm">
          <span className="text-xs text-white/55">إدارة الجلسة</span>
          <SignOutButton />
        </div>
      </div>
    </div>
  );

  return (
    <div lang="ar" dir="rtl" className="min-h-screen bg-[#F3F4F9] text-navy">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-navy/10 bg-navy px-4 py-3 text-white lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-navy">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Tazkara</span>
        </Link>
        <div className="flex items-center gap-2">
          {role === "admin" && (
            <Link
              href="/dashboard/events/new"
              className="rounded-lg bg-gold px-3 py-1.5 text-xs font-bold text-navy"
            >
              فعالية جديدة
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="فتح القائمة"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar (RTL right-docked) */}
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-64 border-l border-white/10 lg:block">
        {sidebarContent}
      </aside>

      {/* Main Workspace */}
      <main className="min-h-screen w-full min-w-0 lg:pr-64">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
