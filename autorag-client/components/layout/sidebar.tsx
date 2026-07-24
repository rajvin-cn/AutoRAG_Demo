"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { NAV_SECTIONS, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { apiClient } from "@/services/api-client";

interface SidebarProps {
  mobileOpen?: boolean;
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

/**
 * Lifecycle sidebar (14-Jul-2026 IA redesign, 16-Jul-2026 premium shell pass,
 * 25-Jul-2026 icon-rail collapse): Build -> Retrieve -> Quality -> Release ->
 * Platform, mirrors AutoRAG's own closed-loop architecture. Desktop-only
 * collapse to an icon rail (see use-sidebar-collapsed.ts) is independent of
 * the mobile off-canvas open/close below -- two different mechanisms for two
 * different screen sizes, not merged. Onboarding lives on /dashboard's hero +
 * journey cards, not a numbered sidebar section.
 */
export function Sidebar({ mobileOpen, onNavigate, collapsed = false, onToggleCollapse }: SidebarProps) {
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

  // Real one-shot GET /health for the footer's status dot -- a single probe,
  // not the full rolling-window logic use-system-health uses for the System
  // Health page (too heavy for a component mounted on every route). A failed
  // fetch is treated as "down" rather than left blank.
  const [platformStatus, setPlatformStatus] = useState<"healthy" | "down" | null>(null);
  useEffect(() => {
    let mounted = true;
    apiClient
      .getSystemHealth()
      .then((res) => { if (mounted) setPlatformStatus(res.status === "healthy" ? "healthy" : "down"); })
      .catch(() => { if (mounted) setPlatformStatus("down"); });
    return () => { mounted = false; };
  }, []);

  return (
    // 24-Jul-2026 (ADR-010 earth-tone re-theme): sidebar/active-nav/section
    // pills all read the theme CSS vars (bg-sidebar-1, bg-accent/15, bg-card)
    // instead of hardcoded hex, so both light (default) and dark (opt-in)
    // resolve correctly. Single accent color (orange) reserved for branding
    // only -- blue is used exclusively for the active nav item's border,
    // nowhere else, per "don't add more colors."
    <aside
      aria-label="Primary navigation"
      className={cn(
        "sticky top-0 flex h-screen flex-col overflow-y-auto border-r border-border",
        "bg-sidebar-1 [scrollbar-width:none] transition-[width] motion-safe:duration-250",
        collapsed ? "w-[76px]" : "w-[280px]",
        mobileOpen ? "fixed z-40" : "",
      )}
    >
      {/* ── Brand — single accent color (orange), rest neutral ───── */}
      <div className="flex shrink-0 items-center gap-1 border-b border-border px-3 py-3">
        <Link href="/dashboard" onClick={onNavigate} className="min-w-0 flex-1 overflow-hidden">
          {collapsed ? (
            <Image
              src="/AutoRAG_logo.png"
              alt="AutoRAG Architect"
              width={1536}
              height={1024}
              className="h-8 w-8 object-cover object-[50%_28%]"
              priority
            />
          ) : (
            <>
              {/* 20-Jul-2026 review: "increase logo size ~10%". A true +10% off the
                  prior 204px would overflow the sidebar's available width at the
                  original px-4 padding -- reduced the container to px-3 (216px
                  available) instead of letting the logo clip. */}
              <Image
                src="/AutoRAG_logo.png"
                alt="AutoRAG Architect"
                width={1536}
                height={1024}
                className="h-auto w-full object-contain object-left"
                priority
              />
              <span className="-mt-2 flex flex-col leading-tight">
                <span className="text-[11px] font-medium text-text-3">Enterprise AI Platform</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-text-3/70">Version 3.0</span>
              </span>
            </>
          )}
        </Link>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden shrink-0 rounded-md p-1.5 text-text-3 transition-colors motion-safe:duration-150 hover:bg-sidebar-2 hover:text-foreground md:flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* ── Nav sections ──────────────────────────────────────── */}
      <nav className="flex flex-1 flex-col gap-1 px-3.5 py-3">
        {NAV_SECTIONS.map((section, i) => {
          const isPinnedBottom = section.label === "Platform";

          return (
            <div
              key={section.label}
              className={cn(
                "flex flex-col",
                i > 0 && !isPinnedBottom && "mt-2 border-t border-border pt-2",
                isPinnedBottom && "mt-auto border-t border-border pt-3",
              )}
            >
              {/* Section label -- plain caps + tracking, no boxed pill
                  (25-Jul-2026 tightened grouping pass); hidden entirely
                  when collapsed, leaving just the divider above. */}
              {!collapsed && (
                <span className="mb-1.5 inline-block w-fit px-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-text-3">
                  {section.label}
                </span>
              )}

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
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "group flex h-11 items-center gap-2.5 rounded-lg border-l-[3px] pl-2.5 pr-3 text-sm transition-colors motion-safe:duration-150",
                          collapsed && "justify-center px-0",
                          active
                            ? "border-blue-500 bg-accent/15 font-semibold text-foreground"
                            : "border-transparent font-[450] text-text-2 hover:bg-sidebar-2",
                        )}
                      >
                        <Icon
                          className={cn("h-5 w-5 shrink-0", active ? "text-foreground" : "text-muted-foreground")}
                          aria-hidden="true"
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* ── Footer widget — "Platform Status" card, real data only ──
          Replaced the old debug-log-style two rows (per review: "it looks
          like debug information") with a single status card: a real health
          dot from GET /health, then Version/Agents/Pipelines as a compact
          key-value grid. Hidden entirely when collapsed -- no room for the
          3-col grid, and a half-rendered version of it would be worse than
          nothing. */}
      {!collapsed && (
      <div className="shrink-0 border-t border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-3">Platform Status</span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                platformStatus === "healthy" ? "bg-emerald-500" : platformStatus === "down" ? "bg-rose-500" : "bg-slate-500",
              )}
              aria-hidden="true"
            />
            <span className={platformStatus === "healthy" ? "text-emerald-400" : platformStatus === "down" ? "text-rose-400" : "text-text-3"}>
              {platformStatus === "healthy" ? "Healthy" : platformStatus === "down" ? "Down" : "—"}
            </span>
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="font-mono text-[13px] font-bold text-foreground">v3.0</div>
            <div className="text-[9.5px] font-medium uppercase tracking-wide text-text-3">Version</div>
          </div>
          <div>
            <div className="font-mono text-[13px] font-bold text-foreground">9</div>
            <div className="text-[9.5px] font-medium uppercase tracking-wide text-text-3">Agents</div>
          </div>
          <div>
            <div className="font-mono text-[13px] font-bold tabular-nums text-foreground">{pipelineCount === null ? "—" : pipelineCount}</div>
            <div className="text-[9.5px] font-medium uppercase tracking-wide text-text-3">Pipelines</div>
          </div>
        </div>
      </div>
      )}
    </aside>
  );
}
