"use client";

import { useState, useCallback } from "react";
import { RefreshCw, Play } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { isHardBlock, scoreBand, DEPLOY_GATE } from "@/lib/score";
import type { ScoreResult } from "@/types";

import { UnifiedScoreGauge } from "@/components/evaluation/UnifiedScoreGauge";
import { RAGASMetrics, extractRAGASMetrics } from "@/components/evaluation/RAGASMetrics";
import { HallucinationScore } from "@/components/evaluation/HallucinationScore";
import { EvalHistoryChart } from "@/components/evaluation/EvalHistoryChart";
import type { EvalHistoryEntry } from "@/components/evaluation/EvalHistoryChart";
import { CostLatencyPanel } from "@/components/evaluation/CostLatencyPanel";

// Seeded mock history that mirrors real ScoreResult shape.
// Replace with GET /api/v1/evaluation/history once the endpoint lands.
const MOCK_HISTORY: EvalHistoryEntry[] = [
  { label: "Run 1", unified_score: 0.71, faithfulness: 0.66 },
  { label: "Run 2", unified_score: 0.78, faithfulness: 0.72 },
  { label: "Run 3", unified_score: 0.74, faithfulness: 0.48 },
  { label: "Run 4", unified_score: 0.83, faithfulness: 0.75 },
  { label: "Run 5", unified_score: 0.87, faithfulness: 0.81 },
  { label: "Run 6", unified_score: 0.91, faithfulness: 0.88 },
];

export function EvaluationDashboard() {
  const [runId, setRunId] = useState("");
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchScore = useCallback(async (id: string) => {
    const trimmed = id.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getScore(trimmed);
      setScore(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load evaluation results");
    } finally {
      setLoading(false);
    }
  }, []);

  const ragas = score
    ? extractRAGASMetrics(score.faithfulness, score.ragas_metrics)
    : null;

  const faithfulnessBlocked = score ? isHardBlock(score.faithfulness) : false;
  const band = score ? scoreBand(score.unified_score) : ("retry" as const);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header>
        <h1 className="text-2xl font-bold text-slate-50">Evaluation Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">
          Unified Score · RAGAS metrics · Adversarial benchmark · Deployment gate
        </p>
      </header>

      {/* Run ID input */}
      <div className="flex gap-3">
        <input
          type="text"
          value={runId}
          onChange={(e) => setRunId(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchScore(runId)}
          placeholder="Enter run_id to load evaluation results…"
          aria-label="Evaluation run ID"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
        />
        <button
          type="button"
          onClick={() => fetchScore(runId)}
          disabled={loading || !runId.trim()}
          className="flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors"
          aria-busy={loading}
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          {loading ? "Loading…" : "Evaluate"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4" aria-hidden="true">
          <div className="h-40 animate-pulse rounded-lg bg-slate-800" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-lg bg-slate-800" />
            ))}
          </div>
          <div className="h-32 animate-pulse rounded-lg bg-slate-800" />
        </div>
      )}

      {/* Results */}
      {score && !loading && (
        <div className="space-y-6 animate-fade-in">

          {/* Deployment gate banner */}
          <DeploymentGateBanner
            score={score.unified_score}
            adversarialPassed={score.adversarial_passed}
            faithfulnessBlocked={faithfulnessBlocked}
            band={band!}
          />

          {/* Row 1: Score gauge + RAGAS metrics */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
            <section
              aria-labelledby="gauge-heading"
              className="flex flex-col items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 p-6"
            >
              <h2
                id="gauge-heading"
                className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                Unified Score
              </h2>
              <UnifiedScoreGauge score={score.unified_score} />
            </section>

            <section aria-labelledby="ragas-heading">
              <h2
                id="ragas-heading"
                className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                RAGAS Metrics
              </h2>
              {ragas && <RAGASMetrics metrics={ragas} />}
            </section>
          </div>

          {/* Row 2: Hallucination + Cost & Latency */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section aria-labelledby="hallucination-heading">
              <h2
                id="hallucination-heading"
                className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                Adversarial Safety
              </h2>
              <HallucinationScore
                passed={score.adversarial_passed}
                failureTaxonomy={score.failure_taxonomy}
              />
            </section>

            <section aria-labelledby="cost-heading">
              <h2
                id="cost-heading"
                className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                Cost &amp; Latency (Rule 86)
              </h2>
              <CostLatencyPanel score={score} />
            </section>
          </div>
        </div>
      )}

      {/* Evaluation History — always visible */}
      <section aria-labelledby="history-heading">
        <h2
          id="history-heading"
          className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400"
        >
          Evaluation History
        </h2>
        <div className="rounded-lg border border-slate-700 bg-slate-800/60 p-4">
          <EvalHistoryChart history={MOCK_HISTORY} />
        </div>
      </section>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Deployment gate banner
// ─────────────────────────────────────────────────────────────────────────────

interface DeploymentGateBannerProps {
  score: number;
  adversarialPassed: boolean;
  faithfulnessBlocked: boolean;
  band: ReturnType<typeof scoreBand>;
}

function DeploymentGateBanner({
  score,
  adversarialPassed,
  faithfulnessBlocked,
  band,
}: DeploymentGateBannerProps) {
  const eligible = band === "deploy" && adversarialPassed && !faithfulnessBlocked;
  const hitl = band === "hitl" && adversarialPassed && !faithfulnessBlocked;

  const containerClass = eligible
    ? "border-emerald-700 bg-emerald-950/30"
    : hitl
    ? "border-amber-700 bg-amber-950/30"
    : "border-red-700 bg-red-950/30";

  const textClass = eligible
    ? "text-emerald-300"
    : hitl
    ? "text-amber-300"
    : "text-red-300";

  const label = eligible
    ? "Deploy Eligible"
    : hitl
    ? "HITL Approval Required"
    : "Hard Block — Deployment Not Allowed";

  const sublabel = faithfulnessBlocked
    ? "Faithfulness < 0.5: non-bypassable hard block regardless of total score."
    : !adversarialPassed
    ? "Adversarial benchmark failed: fabricated answer detected."
    : band === "hitl"
    ? `Score ${score.toFixed(2)} is in the HITL band (0.70 – 0.84). Human approval needed.`
    : band === "retry"
    ? `Score ${score.toFixed(2)} is below 0.70. Diagnoser + Improver loop required.`
    : `Score ${score.toFixed(2)} exceeds the ${DEPLOY_GATE} deployment gate.`;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between rounded-lg border px-5 py-4 ${containerClass}`}
    >
      <div>
        <p className={`text-base font-bold ${textClass}`}>{label}</p>
        <p className={`mt-0.5 text-xs ${textClass} opacity-70`}>{sublabel}</p>
      </div>
      <span
        className={`font-mono text-3xl font-bold ${textClass}`}
        aria-label={`Unified Score: ${score.toFixed(3)}`}
      >
        {score.toFixed(3)}
      </span>
    </div>
  );
}
