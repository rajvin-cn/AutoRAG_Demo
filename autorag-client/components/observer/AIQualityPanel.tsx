"use client";

/**
 * AI Quality Panel — Observer dashboard (30-Jul-2026 observability restructure).
 * Fleet-wide average of the 5 RAGAS sub-scores, computed client-side from each
 * monitored pipeline's latest ScoreResult.ragas_metrics (already fetched by
 * ObserverDashboardClient's getScore fan-out — no new endpoint). Same data
 * source as the Prometheus Gauges in app/metrics.py (both trace back to
 * evaluator.py's RAGASService call), so this panel and the Grafana "AI
 * Quality" dashboard row should agree.
 */

import { Card } from "@/components/ui/card";
import { formatScorePercent } from "@/lib/score";
import type { AIQualityAverages } from "@/lib/observer";

interface AIQualityPanelProps {
  averages: AIQualityAverages;
}

/** Warning-tier thresholds mirror config/production/slo.yaml (alert-only, not deployment gates). */
const METRICS: { key: keyof Omit<AIQualityAverages, "sampleCount">; label: string; warnBelow: number; tooltip: string }[] = [
  { key: "unified_score", label: "Unified Score", warnBelow: 0.85, tooltip: "Overall quality score combining retrieval and answer-generation metrics." },
  { key: "faithfulness", label: "Faithfulness", warnBelow: 0.75, tooltip: "Whether the answer is grounded in the retrieved documents, not invented." },
  { key: "context_precision", label: "Context Precision", warnBelow: 0.75, tooltip: "Of the retrieved chunks, how many were actually relevant to the question." },
  { key: "context_recall", label: "Context Recall", warnBelow: 0.75, tooltip: "Of the relevant chunks available, how many were successfully retrieved." },
  { key: "answer_relevancy", label: "Answer Relevancy", warnBelow: 0.8, tooltip: "How directly the generated answer addresses the question asked." },
  { key: "recall_at_5", label: "Retrieval Recall@5", warnBelow: 0.8, tooltip: "Of the top 5 retrieved results, how many were actually relevant." },
];

export function AIQualityPanel({ averages }: AIQualityPanelProps) {
  // Explain the missing prerequisite once, not per-card (Redesign Phase 4,
  // 07-Aug-2026, per direct review: "six large empty cards with identical
  // messages"). Individual cards collapse to a muted "—" once this banner
  // has already said why.
  if (averages.sampleCount === 0) {
    return (
      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Production Quality Metrics</h3>
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <p className="text-sm text-foreground">No production evaluation data available yet.</p>
          <p className="max-w-sm text-xs text-text-3">
            Run an evaluation and deploy a pipeline to begin monitoring production quality.
          </p>
          <a href="/evaluation" className="mt-1 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-600">
            Run Evaluation
          </a>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3
          className="text-sm font-semibold text-foreground"
          title="RAGAS is a framework for evaluating retrieval and answer quality using metrics such as Faithfulness, Context Precision, Context Recall, and Answer Relevancy."
        >
          RAGAS Quality Metrics ⓘ
        </h3>
        <span className="text-xs text-text-3">
          Averaged over {averages.sampleCount} monitored pipeline{averages.sampleCount === 1 ? "" : "s"}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {METRICS.map(({ key, label, warnBelow, tooltip }) => {
          const value = averages[key];
          const isLow = value !== null && value < warnBelow;
          const unavailableReason =
            key === "recall_at_5"
              ? "Recall@5 is only measured for curated golden-dataset evaluations, not ad hoc production runs."
              : "No completed production evaluation run has this metric yet.";
          return (
            <div key={key} className="rounded-lg border border-border p-3">
              <p className="text-xs text-text-3" title={tooltip}>
                {label} ⓘ
              </p>
              <p
                className={`mt-1 text-lg font-semibold ${isLow ? "text-amber-700" : value === null ? "text-text-3" : "text-foreground"}`}
                title={value === null ? unavailableReason : undefined}
              >
                {value !== null ? formatScorePercent(value) : "—"}
              </p>
              {isLow && <p className="mt-0.5 text-[11px] text-amber-700">Below {Math.round(warnBelow * 100)}% target</p>}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-text-3">
        Same metrics also exported to Prometheus (
        <code className="font-mono">autorag_faithfulness</code>, etc.) — see the Grafana AIOps
        dashboard&apos;s AI Quality row for historical trend.
      </p>
    </Card>
  );
}
