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
    <aside
      aria-label="Primary navigation"
      className={cn(
        "sticky top-0 flex h-screen w-[240px] flex-col overflow-y-auto border-r border-[#E2E8F0]",
        "bg-[#F8FAFC] [scrollbar-width:none]",
        mobileOpen ? "fixed z-40" : "",
      )}
    >
      {/* ── Brand ─────────────────────────────────────────────── */}
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex shrink-0 flex-col gap-1 border-b border-[#E2E8F0] px-4 py-3"
      >
        <Image
          src="/AutoRAG_logo.png"
          alt="AutoRAG Architect"
          width={1536}
          height={1024}
          className="h-auto w-[204px] object-contain object-left"
          priority
        />
        <span className="-mt-2 text-[11px] font-medium text-[#475569]">Enterprise AI Platform</span>
        <span className="text-[10px] font-bold whitespace-nowrap text-orange-500">AutoRAG Architect · v3.0</span>
        <span className="w-fit text-[10px] font-semibold whitespace-nowrap text-[#2563EB]">
          9-Agent Autonomous RAG
        </span>
      </Link>

      {/* ── Nav sections ──────────────────────────────────────── */}
      <nav className="flex flex-1 flex-col gap-1 px-2.5 py-2">
        {NAV_SECTIONS.map((section, i) => {
          const isPinnedBottom = section.label === "Platform";

          return (
            <div
              key={section.label}
              className={cn(
                "flex flex-col",
                i > 0 && !isPinnedBottom && "mt-2 border-t border-[#E2E8F0] pt-2",
                isPinnedBottom && "mt-auto border-t border-[#E2E8F0] pt-3",
              )}
            >
              <span className="mb-1 inline-block w-fit rounded-md bg-[#E2E8F0] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#334155]">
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
                            ? "border-[#2563EB] bg-[#E8F0FE] font-semibold text-[#1E40AF]"
                            : "border-transparent text-[#334155] hover:bg-[#EEF4FF] hover:text-[#1E3A8A]",
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-[#2563EB]" : "text-[#64748B] group-hover:text-[#2563EB]",
                          )}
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

      {/* ── Footer widget — real data only ───────────────────── */}
      <div className="shrink-0 border-t border-[#E2E8F0] px-4 py-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#64748B]">Active Pipelines</span>
          <span className="font-mono text-[13px] font-bold tabular-nums text-[#0F172A]">
            {pipelineCount === null ? "—" : pipelineCount}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] font-bold text-[#2563EB]">v3.0 Enterprise</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#64748B]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            9 Agents
          </span>
        </div>
      </div>
    </aside>
  );
}
