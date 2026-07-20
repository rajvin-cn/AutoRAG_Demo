"use client";

import { usePathname } from "next/navigation";

import { NAV_ITEMS, isActive } from "@/lib/nav";

function getCrumb(pathname: string): string {
  const item = NAV_ITEMS.find((i) => isActive(pathname, i));
  return item?.label ?? "Home";
}

interface PageHeaderBarProps {
  title?: string;
  description?: string;
}

/**
 * Page-header layer (20-Jul-2026, per direct product review: "layers 1 and
 * 2 are merged" -- the app-level nav and the per-page title/description
 * used to live in the same 62px bar). This is the second of three distinct
 * layers now: DashboardTopbar (global, page-agnostic) -> PageHeaderBar
 * (this -- changes per page) -> page content. No breadcrumb, no platform
 * metadata here -- metadata belongs on the Dashboard hero, not every page.
 * Falls back to the nav-derived label when a page doesn't pass its own
 * title (same fallback AppShell always had via DashboardTopbar).
 */
export function PageHeaderBar({ title, description }: PageHeaderBarProps) {
  const pathname = usePathname();
  const resolvedTitle = title ?? getCrumb(pathname);

  return (
    <div className="border-b border-white/[0.06] bg-[#111827] px-8 pb-6 pt-8">
      <h1 className="font-head text-4xl font-bold leading-tight text-white">{resolvedTitle}</h1>
      {description && (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-400">{description}</p>
      )}
    </div>
  );
}
