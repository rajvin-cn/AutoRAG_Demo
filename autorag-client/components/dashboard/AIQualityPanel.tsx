"use client";

/**
 * Dashboard "AI Quality" mini-dashboard (31-Jul-2026 sidebar/dashboard review
 * follow-up): the old AIObservabilityCards StatCard only ever showed
 * Unified Score + a Faithfulness hint. Per direct product review ("Feels
 * isolated... make it a proper quality card"), this expands it into one
 * compact panel: Unified Score, Faithfulness, Recall, Latency, and the fixed
 * deployment Gate -- all from computeDashboardAIQuality's real fleet-wide
 * averages (GET /experiments), no new backend endpoint, no invented numbers.
 */

import Link from "next/link";
import { Gauge } from "lucide-react";

import { formatScorePercent } from "@/lib/score";
import type { DashboardAIQuality } from "@/lib/dashboard-observability";

interface AIQualityPanelProps {
  quality: DashboardAIQuality;
  loading: boolean;
}

function formatLatency(ms: number | null): string {
  if (ms === null) return "—";
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
}

export function AIQualityPanel({ quality, loading }: AIQualityPanelProps) {
  const rows: { label: string; value: string }[] = loading
    ? []
    : [
        { label: "Unified Score", value: formatScorePercent(quality.avgUnifiedScore) },
        { label: "Faithfulness", value: formatScorePercent(quality.avgFaithfulness) },
        { label: "Recall", value: formatScorePercent(quality.avgRecall) },
        { label: "Latency (p95)", value: formatLatency(quality.avgLatencyP95Ms) },
        // Fixed platform constant (CLAUDE.md Forbidden Pattern #2 -- the
        // >=0.85 gate is non-bypassable), not derived from any average.
        { label: "Gate", value: "≥ 0.85" },
      ];

  // Nothing to observe yet -- point at the action that would populate this
  // panel (/evaluation) rather than the empty Observer page it would
  // otherwise link to (direct product review: "enterprise dashboards should
  // guide").
  const href = !loading && quality.sampleCount === 0 ? "/evaluation" : "/observe";

  return (
    <Link
      href={href}
      className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white px-5 py-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-500">
        <span>AI Quality</span>
        <Gauge className="h-4 w-4" style={{ color: "#10B981" }} aria-hidden="true" />
      </div>
      {loading ? (
        <span className="font-mono text-3xl font-black tabular-nums text-stone-900">—</span>
      ) : quality.sampleCount === 0 ? (
        <p className="text-xs font-medium text-stone-400">No scored runs yet — run your first evaluation to populate quality metrics.</p>
      ) : (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-2 border-b border-stone-100 py-1 last:border-0">
              <dt className="text-[11px] font-medium text-stone-500">{r.label}</dt>
              <dd className="font-mono text-xs font-bold tabular-nums text-stone-900">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Link>
  );
}
