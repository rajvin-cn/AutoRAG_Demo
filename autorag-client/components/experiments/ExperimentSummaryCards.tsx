"use client";

import type { ExperimentSummary } from "@/lib/experiments";

interface Props {
  summary: ExperimentSummary;
  loading?: boolean;
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-neutral-100">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-neutral-500">{sub}</p>}
    </div>
  );
}

export function ExperimentSummaryCards({ summary, loading }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-lg bg-neutral-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      <Card label="Total Experiments" value={String(summary.total)} />
      <Card label="Active" value={String(summary.active)} sub="currently running" />
      <Card label="Completed" value={String(summary.completed)} sub="with evaluation" />
      <Card
        label="Best Unified Score"
        value={summary.bestUnifiedScore !== null ? summary.bestUnifiedScore.toFixed(3) : "—"}
        sub={summary.bestUnifiedScore !== null && summary.bestUnifiedScore >= 0.85 ? "Deploy eligible" : undefined}
      />
      <Card
        label="Avg Latency"
        value={summary.avgLatencyMs !== null ? `${Math.round(summary.avgLatencyMs)} ms` : "—"}
        sub="p95 across scored runs"
      />
    </div>
  );
}
