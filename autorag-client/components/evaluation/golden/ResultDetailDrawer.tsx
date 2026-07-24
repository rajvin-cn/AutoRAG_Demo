"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { extractRAGASMetrics, RAGASMetrics } from "@/components/evaluation/RAGASMetrics";
import type { ResultDetail } from "@/types";

interface ResultDetailDrawerProps {
  batchEvaluationId: string | null;
  onClose: () => void;
}

/**
 * Drill-in view for a single batch_evaluations row (Evaluation Center Phase
 * 2d). Only renders sections backed by data GET /batch-evaluations/results/
 * {id}/detail genuinely returns (ragas_metrics, agent_execution_metadata,
 * failure_taxonomy, from evaluation_runs) -- no fabricated "Prompt" or
 * "Retrieved Chunks" section, since that raw context isn't persisted today.
 */
export function ResultDetailDrawer({ batchEvaluationId, onClose }: ResultDetailDrawerProps) {
  const [detail, setDetail] = useState<ResultDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!batchEvaluationId) {
      setDetail(null);
      return;
    }
    setLoading(true);
    setError(null);
    apiClient
      .getResultDetail(batchEvaluationId)
      .then(setDetail)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load result"))
      .finally(() => setLoading(false));
  }, [batchEvaluationId]);

  if (!batchEvaluationId) return null;

  const ragas =
    detail?.ragas_metrics && typeof detail.ragas_metrics.faithfulness === "number"
      ? extractRAGASMetrics(detail.ragas_metrics.faithfulness, detail.ragas_metrics)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" role="dialog" aria-modal="true">
      <div className="h-full w-full max-w-lg overflow-y-auto border-l border-border bg-background p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Result Detail</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1 text-text-3 hover:bg-accent/5 hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {loading && (
          <div className="space-y-3" aria-hidden="true">
            <div className="h-24 motion-safe:animate-pulse rounded-lg bg-accent/5" />
            <div className="h-24 motion-safe:animate-pulse rounded-lg bg-accent/5" />
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {detail && !loading && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 text-xs">
              <span className="rounded-full border border-border bg-white/5 px-2.5 py-0.5 font-semibold text-text-2">
                {detail.status}
              </span>
              <span className="rounded-full border border-border bg-white/5 px-2.5 py-0.5 font-semibold text-text-2">
                review: {detail.review_status}
              </span>
              {detail.unified_score !== null && (
                <span className="font-mono font-bold text-foreground">
                  Score {detail.unified_score.toFixed(3)}
                </span>
              )}
            </div>

            {ragas && (
              <section>
                <h3 className="eyebrow mb-2">RAGAS Metrics</h3>
                <RAGASMetrics metrics={ragas} />
              </section>
            )}

            {detail.ragas_metrics?.answer_correctness !== undefined && (
              <section className="text-xs text-text-3">
                Answer Correctness:{" "}
                <span className="font-mono text-foreground">
                  {detail.ragas_metrics.answer_correctness !== null
                    ? detail.ragas_metrics.answer_correctness.toFixed(3)
                    : "NOT_COLLECTED (no ground truth)"}
                </span>
              </section>
            )}

            {detail.failure_taxonomy && (
              <section>
                <h3 className="eyebrow mb-2">Failure Taxonomy</h3>
                <pre className="overflow-x-auto rounded-lg border border-border bg-card p-3 text-[11px] text-text-2">
                  {JSON.stringify(detail.failure_taxonomy, null, 2)}
                </pre>
              </section>
            )}

            {detail.agent_execution_metadata && (
              <section>
                <h3 className="eyebrow mb-2">Agent Execution Metadata</h3>
                <pre className="overflow-x-auto rounded-lg border border-border bg-card p-3 text-[11px] text-text-2">
                  {JSON.stringify(detail.agent_execution_metadata, null, 2)}
                </pre>
              </section>
            )}

            {!ragas && !detail.evaluation_run_id && (
              <p className="text-xs text-text-3">
                This question hasn&apos;t completed a graph run yet — no metrics available.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
