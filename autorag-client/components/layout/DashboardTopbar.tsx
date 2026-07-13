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

/** Slim h-[52px] topbar (SOT §8): breadcrumb · health · run-demo CTA · user. */
export function DashboardTopbar({ onMenuClick }: DashboardTopbarProps) {
  const { healthy } = useHealth();
  const pathname = usePathname();
  const router = useRouter();
  const [dropOpen, setDropOpen] = useState(false);
  const crumb = getCrumb(pathname);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-20 flex h-[52px] items-center justify-between gap-4 border-b border-[#D8DEE8] bg-white px-6">
      {/* Left: mobile menu + breadcrumb */}
      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-md p-1.5 text-[#667085] hover:bg-[#F8FAFC] md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px]">
          <span className="text-[#667085]">AutoRAG</span>
          <span className="text-[#D0D5DD]">/</span>
          <span className="font-semibold text-[#101828]">{crumb}</span>
        </nav>
      </div>

      {/* Right: health + run-demo + user */}
      <div className="flex shrink-0 items-center gap-2.5">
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
          className="flex items-center gap-1.5 rounded-lg bg-[#5B5CE2] px-3 py-1.5 text-xs font-semibold text-white transition-colors motion-safe:duration-150 hover:bg-[#4749C7]"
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
              "flex items-center gap-2 rounded-lg border border-[#D8DEE8] py-1 pl-1 pr-2 transition-colors motion-safe:duration-150",
              dropOpen ? "bg-[#F5F3FF]" : "bg-[#F8FAFC] hover:bg-[#F1F5F9]",
            )}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-800 to-indigo-950 text-[10px] font-bold text-indigo-200">
              MK
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold leading-tight text-[#172033]">Mahesh Kumar</span>
              <span className="block text-[10px] leading-tight text-[#98A2B3]">Platform Admin</span>
            </span>
            <ChevronDown
              className={cn("h-3.5 w-3.5 text-[#98A2B3] transition-transform motion-safe:duration-200", dropOpen && "rotate-180")}
              aria-hidden="true"
            />
          </button>

          {dropOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-[200px] rounded-xl border border-[#D8DEE8] bg-white p-2 shadow-lg">
              <div className="mb-1 border-b border-[#D8DEE8] px-3 pb-2.5 pt-2">
                <div className="text-[13px] font-semibold text-[#172033]">Mahesh Kumar</div>
                <div className="text-[11px] text-[#98A2B3]">Platform Admin</div>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-rose-600 transition-colors motion-safe:duration-150 hover:bg-rose-50"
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
