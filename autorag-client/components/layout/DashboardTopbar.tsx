"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogOut, ChevronDown, Play } from "lucide-react";
import { useState } from "react";

import { useHealth } from "@/hooks/use-health";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";

function getCrumb(pathname: string): string {
  const item = NAV_ITEMS.find((i) => isActive(pathname, i));
  return item?.label ?? "Home";
}

interface DashboardTopbarProps {
  title?: string;
  onMenuClick?: () => void;
}

/** Premium h-[72px] topbar (16-Jul-2026 shell pass): breadcrumb over a large
 * page title · health · New Pipeline CTA · user card. */
export function DashboardTopbar({ title, onMenuClick }: DashboardTopbarProps) {
  const { healthy } = useHealth();
  const pathname = usePathname();
  const router = useRouter();
  const [dropOpen, setDropOpen] = useState(false);
  const crumb = getCrumb(pathname);
  // title prop was previously accepted but never rendered -- every page's
  // <AppShell title="..."> value was silently dropped. Now it drives the
  // large page title, falling back to the nav-derived crumb when a page
  // doesn't pass one explicitly.
  const pageTitle = title ?? crumb;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-white/[0.06] bg-[#0B1220] px-6">
      {/* Left: mobile menu + breadcrumb-over-title */}
      <div className="flex min-w-0 shrink items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <span>AutoRAG</span>
            <span className="text-slate-700">/</span>
            <span>{crumb}</span>
          </nav>
          <h1 className="truncate font-head text-lg font-bold leading-tight text-white">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: health + run-demo + user */}
      <div className="flex shrink-0 items-center gap-3">
        {/* Backend health */}
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-lg border px-2.5 py-1",
            healthy
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              : "border-red-500/20 bg-red-500/10 text-red-400",
          )}
          title={healthy ? "Backend connected" : "Backend unreachable — check autorag-server"}
        >
          <span
            className={cn("h-1.5 w-1.5 rounded-full", healthy ? "bg-emerald-500" : "bg-red-500")}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold">{healthy ? "Online" : "Offline"}</span>
        </div>

        {/* Run demo CTA — always one click from starting the journey */}
        <Link
          href="/configurator"
          className="flex h-[42px] items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-bold text-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-colors motion-safe:duration-150 hover:bg-orange-600"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          New Pipeline
        </Link>

        {/* User menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropOpen((o) => !o)}
            aria-expanded={dropOpen}
            className={cn(
              "flex items-center gap-2 rounded-lg border border-white/[0.08] py-1 pl-1 pr-2 transition-colors motion-safe:duration-150",
              dropOpen ? "bg-white/[0.08]" : "bg-white/[0.04] hover:bg-white/[0.08]",
            )}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-bold text-white">
              MK
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold leading-tight text-white">Mahesh Kumar</span>
              <span className="block text-[10px] leading-tight text-slate-500">Platform Admin</span>
            </span>
            <ChevronDown
              className={cn("h-3.5 w-3.5 text-slate-500 transition-transform motion-safe:duration-200", dropOpen && "rotate-180")}
              aria-hidden="true"
            />
          </button>

          {dropOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-[200px] rounded-xl border border-white/[0.08] bg-[#0F1629] p-2 shadow-xl">
              <div className="mb-1 border-b border-white/[0.08] px-3 pb-2.5 pt-2">
                <div className="text-[13px] font-semibold text-white">Mahesh Kumar</div>
                <div className="text-[11px] text-slate-500">Platform Admin</div>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-rose-400 transition-colors motion-safe:duration-150 hover:bg-rose-500/10"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
