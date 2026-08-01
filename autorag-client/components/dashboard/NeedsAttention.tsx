"use client";

/**
 * Needs Attention — Dashboard Zone C (frontend_design.md §10.1).
 * Reuses the exact same derivation ObserverDashboardClient.tsx uses:
 * a bounded getScore fan-out over the fleet's latest_run ids, then
 * lib/observer's deriveAlerts (real threshold breaches only — faithfulness
 * hard-block, adversarial failure, Unified Score below gate/HITL, latency
 * SLA). No fabricated data, no placeholder rows: an empty result renders an
 * explicit "all healthy" confirmation, not a hidden/blank section.
 */

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { deriveAlerts, type AlertSeverity, type PipelineTelemetry } from "@/lib/observer";
import type { PipelineWithRun } from "@/types";

interface NeedsAttentionProps {
  pipelines: PipelineWithRun[];
  isLoading: boolean;
}

/** Same cap ObserverDashboardClient.tsx uses — bounds the getScore fan-out. */
const MAX_MONITORED = 40;

const SEVERITY_STYLE: Record<AlertSeverity, { dot: string; text: string }> = {
  critical: { dot: "bg-red-400", text: "text-red-500" },
  warning: { dot: "bg-amber-400", text: "text-amber-500" },
  info: { dot: "bg-sky-400", text: "text-sky-500" },
};

export function NeedsAttention({ pipelines, isLoading }: NeedsAttentionProps) {
  const monitored = useMemo(() => pipelines.slice(0, MAX_MONITORED), [pipelines]);
  const runIds = useMemo(
    () => monitored.map((p) => p.latest_run?.id).filter((id): id is string => Boolean(id)),
    [monitored],
  );

  const { data: scores = [], isLoading: scoresLoading } = useQuery({
    queryKey: ["dashboard-needs-attention-scores", runIds],
    queryFn: () => Promise.all(runIds.map((id) => apiClient.getScore(id))),
    enabled: runIds.length > 0,
  });

  const telemetry = useMemo<PipelineTelemetry[]>(() => {
    const byRun = new Map(scores.map((s) => [s.run_id, s]));
    return monitored.map((pipeline) => ({
      pipeline,
      score: pipeline.latest_run ? byRun.get(pipeline.latest_run.id) ?? null : null,
    }));
  }, [monitored, scores]);

  const alerts = useMemo(() => deriveAlerts(telemetry), [telemetry]);
  const loading = isLoading || (runIds.length > 0 && scoresLoading);

  // Merge per-condition alerts into one card per pipeline (02-Aug-2026 review:
  // a single failing run previously showed as 2+ separate rows -- e.g.
  // "Hallucination" and "Unified Score Drop" for the same run are one story,
  // not two). Groups deriveAlerts' real output by pipelineLabel; nothing here
  // fabricates a new alert type. Computed before the early returns below so
  // this hook always runs in the same order (Rules of Hooks).
  const grouped = useMemo(() => {
    const byPipeline = new Map<string, typeof alerts>();
    for (const alert of alerts) {
      const existing = byPipeline.get(alert.pipelineLabel) ?? [];
      existing.push(alert);
      byPipeline.set(alert.pipelineLabel, existing);
    }
    const rank: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 };
    return Array.from(byPipeline.entries())
      .map(([pipelineLabel, group]) => ({
        pipelineLabel,
        primary: [...group].sort((a, b) => rank[a.severity] - rank[b.severity])[0],
        all: group,
      }))
      .sort((a, b) => rank[a.primary.severity] - rank[b.primary.severity]);
  }, [alerts]);

  if (loading) {
    return (
      <div className="flex min-h-[76px] items-center rounded-2xl border border-stone-200/90 bg-white px-4 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <p className="text-xs font-medium text-stone-500">Checking pipeline health…</p>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex min-h-[76px] items-center gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-3">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        <p className="text-xs font-medium leading-snug text-emerald-900">
          All monitored pipelines within thresholds — no quality, faithfulness, or latency breaches.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
      <ul className="divide-y divide-stone-100">
        {grouped.map(({ pipelineLabel, primary, all }) => {
          const style = SEVERITY_STYLE[primary.severity];
          const others = all.filter((a) => a.id !== primary.id);
          return (
            <li key={pipelineLabel} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-stone-900">
                  <span className={`font-bold ${style.text}`}>{primary.category}</span>
                  <span className="text-stone-500"> · {pipelineLabel}</span>
                  {others.length > 0 && (
                    <span className="text-stone-400"> (+{others.length} more)</span>
                  )}
                </p>
                <p className="text-xs font-medium text-stone-500">{primary.message}</p>
                {others.length > 0 && (
                  <p className="mt-0.5 text-[11px] text-stone-400">
                    Also: {others.map((o) => o.category).join(", ")}
                  </p>
                )}
              </div>
              <Link href="/observe" className="shrink-0 text-xs font-bold text-orange-600 hover:text-orange-700">
                Diagnose →
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
