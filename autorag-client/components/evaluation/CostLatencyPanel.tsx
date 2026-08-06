"use client";

import type { ReactNode } from "react";

import type { ScoreResult } from "@/types";
import { formatLatency } from "@/lib/format";

interface CostLatencyPanelProps {
  score: ScoreResult;
}

// Real gate values, matching CLAUDE.md §9 / Rule 86's env-var-driven budget
// table -- $0.01 is the local-env MAX_QUERY_COST_USD default, 3000ms is the
// documented p95 query target. Kept as named constants here (not re-derived
// from settings, which aren't exposed to the frontend today) so the two
// numbers used for the progress bar / SLA badge below are visibly the same
// ones already shown in the sublabels, not silently drifting apart.
const COST_BUDGET_USD = 0.01;
const LATENCY_SLA_MS = 3000;

/**
 * Displays per-query LLM cost, latency, token usage, and provider for a
 * completed evaluation run. Rule 86: cost fields come from backend
 * LLMService — never computed on the client.
 *
 * Redesigned 07-Aug-2026 (Priority 3, business-friendly display): raw
 * "26891 ms" replaced with formatLatency()'s "26.9s" + an explicit SLA
 * exceeded/within badge instead of a bare color change; cost gets a real
 * budget-usage progress bar instead of just a sublabel number.
 */
export function CostLatencyPanel({ score }: CostLatencyPanelProps) {
  const latencyOk = score.latency_p95_ms !== null && score.latency_p95_ms < LATENCY_SLA_MS;
  const cost = score.cost_per_query_usd;
  const costFormatted =
    cost === null ? "—" : cost < 0.001 ? `$${(cost * 1000).toFixed(4)}m` : `$${cost.toFixed(5)}`;
  const costBudgetPct = cost === null ? null : Math.min(100, Math.round((cost / COST_BUDGET_USD) * 100));

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {/* Cost — real budget-usage bar instead of a bare sublabel number */}
      <KpiCard
        label="Cost / Query"
        value={costFormatted}
        status={cost === null ? "neutral" : cost <= COST_BUDGET_USD ? "ok" : "warn"}
      >
        {costBudgetPct !== null && cost !== null && (
          <div className="mt-1.5">
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-medium text-text-3">Budget Usage</p>
              <p className="text-xs font-semibold text-text-2">{costBudgetPct}%</p>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-accent/10">
              <div
                className={`h-full rounded-full ${cost <= COST_BUDGET_USD ? "bg-emerald-500" : "bg-amber-500"}`}
                style={{ width: `${costBudgetPct}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-text-3">
              ${cost.toFixed(4)} of ${COST_BUDGET_USD.toFixed(2)}
            </p>
          </div>
        )}
      </KpiCard>

      {/* Latency — human-readable "26.9s" + an explicit SLA badge, not just
          a color shift on a raw millisecond number. */}
      <KpiCard
        label="Latency p95"
        value={score.latency_p95_ms !== null ? formatLatency(score.latency_p95_ms) : "Not collected"}
        sublabel={
          score.latency_p95_ms === null
            ? `Target: < ${formatLatency(LATENCY_SLA_MS)}`
            : latencyOk
              ? `Within ${formatLatency(LATENCY_SLA_MS)} SLA`
              : `Exceeds ${formatLatency(LATENCY_SLA_MS)} SLA by ${formatLatency(score.latency_p95_ms - LATENCY_SLA_MS)}`
        }
        status={score.latency_p95_ms === null ? "neutral" : latencyOk ? "ok" : "warn"}
      />

      {/* Tokens */}
      <KpiCard
        label="Total Tokens"
        value={score.total_tokens === null ? "—" : score.total_tokens.toLocaleString()}
        sublabel="Prompt + completion"
        status="neutral"
      />

      {/* Provider */}
      <KpiCard
        label="LLM Provider"
        value={score.llm_provider_used ?? "—"}
        sublabel={providerPriority(score.llm_provider_used)}
        status={score.llm_provider_used === "gemini-flash-3.5" ? "ok" : "warn"}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal sub-components
// ─────────────────────────────────────────────────────────────────────────────

type Status = "ok" | "warn" | "neutral";

interface KpiCardProps {
  label: string;
  value: string;
  /** Optional now (07-Aug-2026) -- the Cost card replaces its sublabel with
   * a real budget-usage progress bar via `children` instead. */
  sublabel?: string;
  status: Status;
  children?: ReactNode;
}

function KpiCard({ label, value, sublabel, status, children }: KpiCardProps) {
  const borderColor: Record<Status, string> = {
    ok: "border-l-emerald-500",
    warn: "border-l-amber-500",
    neutral: "border-l-slate-400",
  };
  const valueColor: Record<Status, string> = {
    ok: "text-emerald-400",
    warn: "text-amber-400",
    neutral: "text-foreground",
  };

  return (
    <div
      className={`rounded-lg border border-border border-l-4 ${borderColor[status]} bg-accent/5 p-4`}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-text-3">
        {label}
      </p>
      <p className={`mt-1 text-xl font-bold ${valueColor[status]}`}>{value}</p>
      {sublabel && <p className="mt-1 text-xs text-text-3">{sublabel}</p>}
      {children}
    </div>
  );
}

function providerPriority(
  provider: ScoreResult["llm_provider_used"]
): string {
  if (provider === null) return "Unknown";
  const labels: Record<NonNullable<ScoreResult["llm_provider_used"]>, string> = {
    "gemini-flash-3.5": "Primary",
    "kimi-k2.6": "Fallback 1",
    "gemini-3.5": "Fallback 2 (expensive)",
  };
  return labels[provider];
}
