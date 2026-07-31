/**
 * Dashboard AI-observability card derivations (31-Jul-2026 gap closure) --
 * pure, React-free, unit-testable, matching lib/observer.ts and lib/kpi.ts's
 * existing convention. Every card is derived from data the app already
 * fetches elsewhere (GET /experiments, GET /api/v1/health, GET /deploy/history)
 * -- no new backend endpoint invented for the Dashboard specifically.
 */

import type { DeepHealth, Deployment, ExperimentApiRecord } from "@/types";

function mean(values: Array<number | null>): number | null {
  const present = values.filter((v): v is number => v !== null);
  if (present.length === 0) return null;
  return present.reduce((a, b) => a + b, 0) / present.length;
}

export interface DashboardAIQuality {
  avgUnifiedScore: number | null;
  avgFaithfulness: number | null;
  /** Mean of ExperimentApiRecord.recall (RAGAS context recall, measured every run) -- real field, just not previously aggregated here. */
  avgRecall: number | null;
  /** Mean of ExperimentApiRecord.latency_p95_ms, ms -- null entries excluded, never treated as 0. */
  avgLatencyP95Ms: number | null;
  sampleCount: number;
}

/** Fleet-wide average across the same /experiments list the Experiments page uses. */
export function computeDashboardAIQuality(experiments: ExperimentApiRecord[]): DashboardAIQuality {
  const scored = experiments.filter((e) => e.unified_score !== null);
  return {
    avgUnifiedScore: mean(experiments.map((e) => e.unified_score)),
    avgFaithfulness: mean(experiments.map((e) => e.faithfulness)),
    avgRecall: mean(experiments.map((e) => e.recall)),
    avgLatencyP95Ms: mean(experiments.map((e) => e.latency_p95_ms)),
    sampleCount: scored.length,
  };
}

/** Count of experiments currently in the "running" status. */
export function countRunningExperiments(experiments: ExperimentApiRecord[]): number {
  return experiments.filter((e) => e.status === "running").length;
}

export interface ObservabilityStatusSummary {
  onlineCount: number;
  totalCount: number;
  allCriticalOnline: boolean;
}

/** Summarizes GET /api/v1/health's checks + optional_checks into one figure. */
export function computeObservabilityStatus(deepHealth: DeepHealth | null): ObservabilityStatusSummary {
  if (!deepHealth) return { onlineCount: 0, totalCount: 0, allCriticalOnline: false };
  const critical = Object.values(deepHealth.checks);
  const optional = Object.values(deepHealth.optional_checks);
  const all = [...critical, ...optional];
  return {
    onlineCount: all.filter((v) => v === "ok").length,
    totalCount: all.length,
    allCriticalOnline: critical.every((v) => v === "ok"),
  };
}

/** Newest-first by created_at, capped -- for the "Recent Evaluations" card. */
export function recentEvaluations(experiments: ExperimentApiRecord[], limit = 5): ExperimentApiRecord[] {
  return [...experiments]
    .filter((e) => e.created_at !== null)
    .sort((a, b) => (b.created_at as string).localeCompare(a.created_at as string))
    .slice(0, limit);
}

/** Newest-first by created_at across a bounded fan-out of pipelines' deployment histories. */
export function recentDeployments(deployments: Deployment[], limit = 5): Deployment[] {
  return [...deployments]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}
