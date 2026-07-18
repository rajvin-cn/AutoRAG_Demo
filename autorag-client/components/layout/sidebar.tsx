"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { NAV_SECTIONS, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { apiClient } from "@/services/api-client";

interface SidebarProps {
  mobileOpen?: boolean;
  onNavigate?: () => void;
}

/**
 * Lifecycle sidebar (14-Jul-2026 IA redesign, 16-Jul-2026 premium shell pass):
 * Build -> Retrieve -> Quality -> Release -> Platform, flat and
 * always-expanded — mirrors AutoRAG's own closed-loop architecture.
 * Onboarding lives on /dashboard's hero + journey cards, not a numbered
 * sidebar section.
 */
export function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  // Real active-pipeline count for the footer widget — deliberately using
  // the raw listPipelines() call rather than the usePipelines() hook, which
  // does an N+1 getPipeline() detail fetch per row; not worth that cost for
  // a counter in a component mounted on every single page.
  const [pipelineCount, setPipelineCount] = useState<number | null>(null);
  useEffect(() => {
    let mounted = true;
    apiClient
      .listPipelines()
      .then((list) => { if (mounted) setPipelineCount(list.length); })
      .catch(() => { if (mounted) setPipelineCount(null); });
    return () => { mounted = false; };
  }, []);

  return (
    // 18-Jul-2026 sidebar review pass -- exact palette given by review:
    // sidebar #0F172A, active bg #1E3A8A, hover rgba(255,255,255,.05),
    // active text #FFFFFF, inactive text #CBD5E1, icons #94A3B8, dividers
    // rgba(255,255,255,.08), section pills #1E293B. Single accent color
    // (orange) reserved for branding only -- blue is now used exclusively
    // for the active nav item, nowhere else, per "don't add more colors."
    <aside
      aria-label="Primary navigation"
      className={cn(
        "sticky top-0 flex h-screen w-[240px] flex-col overflow-y-auto border-r border-white/[0.08]",
        "bg-[#0F172A] [scrollbar-width:none]",
        mobileOpen ? "fixed z-40" : "",
      )}
    >
      {/* ── Brand — single accent color (orange), rest neutral ───── */}
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex shrink-0 flex-col gap-1 border-b border-white/[0.08] px-4 py-3"
      >
        <Image
          src="/AutoRAG_logo.png"
          alt="AutoRAG Architect"
          width={1536}
          height={1024}
          className="h-auto w-[204px] object-contain object-left"
          priority
        />
        <span className="-mt-2 text-[11px] font-medium text-slate-400">
          Enterprise AI Platform <span className="text-slate-600">·</span> <span className="font-semibold text-orange-500">v3.0</span>
        </span>
      </Link>

      {/* ── Nav sections ──────────────────────────────────────── */}
      <nav className="flex flex-1 flex-col gap-1 px-3.5 py-3">
        {NAV_SECTIONS.map((section, i) => {
          const isPinnedBottom = section.label === "Platform";

          return (
            <div
              key={section.label}
              className={cn(
                "flex flex-col",
                i > 0 && !isPinnedBottom && "mt-2 border-t border-white/[0.08] pt-2",
                isPinnedBottom && "mt-auto border-t border-white/[0.08] pt-3",
              )}
            >
              {/* Section pills -- brightness reduced ~10% (bg-white/[0.06] -> #1E293B) */}
              <span className="mb-1 inline-block w-fit rounded-md bg-[#1E293B] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                {section.label}
              </span>

              <ul className="flex flex-col gap-0.5">
                {section.items.map((item) => {
                  const active = isActive(pathname, item);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex h-11 items-center gap-2.5 rounded-lg border-l-[3px] pl-2.5 pr-3 text-sm transition-colors motion-safe:duration-150",
                          active
                            ? "border-blue-500 bg-[rgba(30,58,138,0.85)] font-semibold text-white"
                            : "border-transparent font-[450] text-[#CBD5E1] hover:bg-white/[0.05]",
                        )}
                      >
                        <Icon
                          className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-[#94A3B8]")}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* ── Footer widget — real data only, neutral (single-accent rule) ── */}
      <div className="shrink-0 border-t border-white/[0.08] px-4 py-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-500">Active Pipelines</span>
          <span className="font-mono text-[13px] font-bold tabular-nums text-white">
            {pipelineCount === null ? "—" : pipelineCount}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400">v3.0 Enterprise</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            9 Agents
          </span>
        </div>
      </div>
    </aside>
  );
}
