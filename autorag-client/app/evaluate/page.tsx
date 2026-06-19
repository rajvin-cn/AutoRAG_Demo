"use client";

import { useState } from "react";
import { CostLatencyPanel } from "@/components/evaluation/CostLatencyPanel";
import { apiClient } from "@/services/api-client";
import type { ScoreResult } from "@/types";

/**
 * /evaluate — evaluation metrics dashboard.
 * Shows Unified Score breakdown + Rule 86 cost/latency KPIs for a given run.
 */
export default function EvaluatePage(): JSX.Element {
  const [runId, setRunId] = useState("");
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFetch() {
    if (!runId.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getScore(runId.trim());
      setScore(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load score");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-100">Evaluate</h1>
        <p className="mt-1 text-sm text-slate-400">
          Unified Score · RAGAS metrics · Rule 86 cost &amp; latency
        </p>
      </div>

      {/* Run ID input */}
      <div className="mb-8 flex gap-3">
        <input
          type="text"
          value={runId}
          onChange={(e) => setRunId(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleFetch()}
          placeholder="Enter run_id…"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-violet-500 focus:outline-none"
        />
        <button
          onClick={handleFetch}
          disabled={loading || !runId.trim()}
          className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Loading…" : "Load"}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-800" />
            ))}
          </div>
          <div className="h-48 animate-pulse rounded-lg bg-slate-800" />
        </div>
      )}

      {score && !loading && (
        <div className="space-y-6">
          {/* Unified Score gate */}
          <UnifiedScoreBanner score={score} />

          {/* Rule 86 cost + latency KPIs */}
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
              Cost &amp; Latency
            </h2>
            <CostLatencyPanel score={score} />
          </section>

          {/* RAGAS metrics */}
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
              Score Breakdown
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <MetricBar label="Recall" value={score.recall} />
              <MetricBar label="Quality" value={score.quality} />
              <MetricBar
                label="Faithfulness"
                value={score.faithfulness}
                warnBelow={0.5}
              />
              <MetricBar label="Unified Score" value={score.unified_score} gate={0.85} />
            </div>
          </section>

          {/* RAGAS detail */}
          {Object.keys(score.ragas_metrics).length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
                RAGAS Detail
              </h2>
              <div className="rounded-lg border border-slate-700 bg-slate-800">
                {Object.entries(score.ragas_metrics).map(([key, val]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between border-b border-slate-700 px-4 py-2 last:border-0"
                  >
                    <span className="text-sm text-slate-300">{key}</span>
                    <span className="text-sm font-mono text-slate-100">
                      {typeof val === "number" ? val.toFixed(4) : val}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Failure taxonomy */}
          {score.failure_taxonomy.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
                Failure Taxonomy
              </h2>
              <div className="flex flex-wrap gap-2">
                {score.failure_taxonomy.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-red-800 bg-red-950/40 px-3 py-1 text-xs text-red-400"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function UnifiedScoreBanner({ score }: { score: ScoreResult }) {
  const deployEligible = score.unified_score >= 0.85 && score.adversarial_passed;
  const hitlRequired =
    !deployEligible && score.unified_score >= 0.7 && score.adversarial_passed;

  const bannerStyle = deployEligible
    ? "border-emerald-700 bg-emerald-950/40 text-emerald-300"
    : hitlRequired
    ? "border-amber-700 bg-amber-950/40 text-amber-300"
    : "border-red-700 bg-red-950/40 text-red-300";

  const label = deployEligible
    ? "✓ Deploy Eligible"
    : hitlRequired
    ? "⚠ HITL Approval Required"
    : "✗ Hard Block — Retry Required";

  return (
    <div className={`rounded-lg border px-5 py-4 ${bannerStyle}`}>
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold">{label}</span>
        <span className="text-2xl font-mono font-bold">
          {score.unified_score.toFixed(3)}
        </span>
      </div>
      {!score.adversarial_passed && (
        <p className="mt-1 text-xs opacity-80">
          Adversarial benchmark failed — deployment blocked regardless of score.
        </p>
      )}
    </div>
  );
}

interface MetricBarProps {
  label: string;
  value: number;
  gate?: number;
  warnBelow?: number;
}

function MetricBar({ label, value, gate, warnBelow }: MetricBarProps) {
  const pct = Math.min(Math.round(value * 100), 100);
  const isWarn = warnBelow !== undefined && value < warnBelow;
  const isGated = gate !== undefined && value < gate;
  const barColor = isWarn || isGated ? "bg-amber-500" : "bg-violet-500";

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold text-slate-100">
        {value.toFixed(3)}
      </p>
      {gate && (
        <p className="text-xs text-slate-500">Gate: ≥ {gate}</p>
      )}
      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-700">
        <div
          className={`h-1.5 rounded-full ${barColor} transition-all`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
