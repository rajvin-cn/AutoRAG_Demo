"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
  icon: LucideIcon;
  /** Real, already-computed status text shown under the label, e.g. "23 Evaluations",
   * "Healthy", "2 Findings". Never fabricate a count the page hasn't actually loaded --
   * omit this prop for that tab instead of guessing. */
  status?: string;
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[];
  active: T;
  onChange: (key: T) => void;
  className?: string;
}

/**
 * Shared enterprise tab navigation (Redesign Phase 0, 07-Aug-2026) -- replaces the
 * hand-rolled `border-b-[3px]` button row previously copy-pasted independently in
 * EvaluationCenterClient.tsx, DatasetsPageClient.tsx, and KnowledgeBasePageClient.tsx.
 * Each tab is a navigation card (icon + label + real status line), not bare text --
 * active state mirrors sidebar.tsx's own bg-fill + glow treatment so tab nav and
 * sidebar nav finally share one visual language instead of two unrelated ones.
 */
export function Tabs<T extends string>({ tabs, active, onChange, className }: TabsProps<T>) {
  return (
    <div role="tablist" className={cn("flex flex-wrap gap-1.5", className)}>
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        const Icon = tab.icon;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.key}`}
            id={`tab-${tab.key}`}
            onClick={() => onChange(tab.key)}
            className={cn(
              "flex min-w-[132px] flex-col items-start gap-1 rounded-xl border px-3.5 py-2.5 text-left transition-all motion-safe:duration-150",
              isActive
                ? "border-transparent bg-orange-600 text-white shadow-lg shadow-orange-600/30"
                : "border-border bg-card text-text-3 hover:border-orange-500/30 hover:bg-orange-500/5 hover:text-foreground",
            )}
          >
            <span className="flex items-center gap-1.5 text-[13px] font-semibold">
              <Icon className={cn("h-3.5 w-3.5", isActive ? "text-white" : "text-text-3")} aria-hidden="true" />
              {tab.label}
            </span>
            {tab.status && (
              <span className={cn("text-[11px] font-medium", isActive ? "text-orange-100" : "text-text-3")}>
                {tab.status}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
