"use client";

import { Info } from "lucide-react";

import { isHardBlock, FAITHFULNESS_HARD_BLOCK } from "@/lib/score";

export interface RAGASMetricValues {
  faithfulness: number;
  answer_relevance: number;
  context_recall: number;
  context_precision: number;
  /** G-8 (02-Aug-2026): independent, informational metric — never a deployment
   * gate input. See .claude/specs/unified-score.md §11. */
  citation_accuracy: number;
  /** EPIC-02 (02-Aug-2026): null whenever no ground-truth answer was seeded for
   * this run (compute_quality_score() falls back to answer_relevance alone in
   * that case, per CLAUDE.md §9's v1.2 formula) -- never fabricated as 0. */
  answer_correctness: number | null;
}

interface RAGASMetricsProps {
  metrics: RAGASMetricValues;
}

interface MetricSpec {
  key: keyof RAGASMetricValues;
  label: string;
  target: number;
  hardBlockBelow?: number;
  /** What the metric measures, in plain language (shown in the (i) tooltip). */
  explanation: string;
  /** Why the *current* value matters -- computed per-render, not a static string. */
  reason: (value: number, blocked: boolean, belowTarget: boolean) => string;
}

const METRIC_SPECS: MetricSpec[] = [
  {
    key: "faithfulness",
    label: "Faithfulness",
    target: 0.8,
    hardBlockBelow: FAITHFULNESS_HARD_BLOCK,
    explanation: "Measures whether every statement in the generated answer is supported by the retrieved context.",
    reason: (v, blocked) =>
      blocked
        ? `Below the ${FAITHFULNESS_HARD_BLOCK} hard-block floor — the answer contains claims that could not be verified from the retrieved context. Deployment is non-bypassably blocked.`
        : v < 0.8
          ? "Above the hard-block floor but below the 0.80 target — some statements may be weakly supported."
          : "The answer is well-grounded in the retrieved documents.",
  },
  {
    key: "answer_relevance",
    label: "Answer Relevance",
    target: 0.8,
    explanation: "Measures whether the generated answer actually addresses the user's question.",
    reason: (v, _blocked, belowTarget) =>
      belowTarget
        ? "The answer may miss part of the question's intent — relevant, but not fully on-target."
        : "The answer directly addresses what was asked. Note: high relevance alone does not guarantee the answer is faithful to the retrieved context.",
  },
  {
    key: "context_recall",
    label: "Context Recall",
    target: 0.85,
    explanation: "Measures whether retrieval found all the information needed to fully answer the question.",
    reason: (v, _blocked, belowTarget) =>
      v === 0
        ? "Retrieval did not surface any of the supporting evidence this question needed — a likely root cause of any faithfulness failure."
        : belowTarget
          ? "Some supporting evidence was missed during retrieval."
          : "Retrieval surfaced the supporting evidence this question needed.",
  },
  {
    key: "context_precision",
    label: "Context Precision",
    target: 0.8,
    explanation: "Measures how much of the retrieved context was actually useful for answering the question.",
    reason: (v, _blocked, belowTarget) =>
      belowTarget
        ? "A meaningful share of retrieved context was irrelevant — wasted tokens and higher hallucination risk."
        : "Most of the retrieved context was directly useful for the answer.",
  },
  {
    key: "answer_correctness",
    label: "Answer Correctness",
    target: 0.8,
    explanation: "Measures whether the answer is factually correct compared to a ground-truth reference answer.",
    reason: (v, _blocked, belowTarget) =>
      belowTarget
        ? "The answer diverges from the reference answer for this question."
        : "The answer matches the reference answer closely.",
  },
  // G-8 (02-Aug-2026): no hardBlockBelow — informational only, never gates
  // deployment. Target (0.8) mirrors citation_validator.py's own internal
  // "fully cited" threshold, shown here for reference only.
  {
    key: "citation_accuracy",
    label: "Citation Accuracy",
    target: 0.8,
    explanation: "Measures whether the answer's citations correctly reference the retrieved source chunks. Informational only — does not affect the Unified Score or deployment gate.",
    reason: (v, _blocked, belowTarget) =>
      belowTarget
        ? "Some citations don't match the retrieved sources. Note: this does not mean the answer's citations are correct — only that they trace to real retrieved content."
        : "Citations correctly trace back to the retrieved sources. This does not by itself confirm the answer is faithful — see Faithfulness above.",
  },
];

export function RAGASMetrics({ metrics }: RAGASMetricsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {METRIC_SPECS.map((spec) => {
        const rawValue = metrics[spec.key];
        if (rawValue === null) {
          return (
            <div key={spec.key} className="rounded-lg border border-border bg-card p-4 animate-fade-in">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-wide text-text-3">{spec.label}</p>
                <span title={spec.explanation}>
                  <Info className="h-3.5 w-3.5 shrink-0 text-text-3" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 text-lg font-semibold text-text-3">Not available</p>
              <p className="mt-1 text-[11px] leading-snug text-text-3">
                No ground-truth reference answer was seeded for this run — Answer Correctness can
                only be measured against a known-correct answer.
              </p>
            </div>
          );
        }

        const value = rawValue;
        const blocked = spec.hardBlockBelow !== undefined && value < spec.hardBlockBelow;
        const belowTarget = value < spec.target;

        const borderClass = blocked
          ? "border-red-700"
          : belowTarget
          ? "border-amber-700"
          : "border-border";

        const valueClass = blocked
          ? "text-red-500"
          : belowTarget
          ? "text-amber-400"
          : "text-emerald-400";

        const barColor = blocked
          ? "bg-red-500"
          : belowTarget
          ? "bg-amber-500"
          : "bg-emerald-500";

        return (
          <div
            key={spec.key}
            className={`rounded-lg border ${borderClass} bg-card p-4 animate-fade-in`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-text-3">
                {spec.label}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <span title={spec.explanation}>
                  <Info className="h-3.5 w-3.5 text-text-3" aria-hidden="true" />
                </span>
                {blocked && (
                  <span className="rounded-full bg-red-900/60 px-2 py-0.5 text-[10px] font-bold text-red-600">
                    HARD BLOCK
                  </span>
                )}
              </div>
            </div>

            <p className={`mt-2 text-2xl font-bold font-mono ${valueClass}`}>
              {value.toFixed(3)}
            </p>

            <p className="mt-0.5 text-[10px] text-text-3">
              Target: {"≥"} {spec.target}
              {spec.hardBlockBelow !== undefined && (
                <span className="ml-1 text-red-500">
                  (block &lt; {spec.hardBlockBelow})
                </span>
              )}
            </p>

            {/* Progress bar */}
            <div className="mt-2 h-1 w-full rounded-full bg-gray-200">
              <div
                className={`h-1 rounded-full ${barColor} motion-safe:transition-all motion-safe:duration-500`}
                style={{ width: `${Math.min(value * 100, 100)}%` }}
                role="progressbar"
                aria-valuenow={Math.round(value * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>

            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-text-3">Why?</p>
            <p className="mt-0.5 text-[11px] leading-snug text-text-2">
              {spec.reason(value, blocked, belowTarget)}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/** Pull a numeric field out of the loose `ragas_metrics` record, or 0 if absent/non-numeric. */
function _numField(ragas: Record<string, unknown>, key: string): number {
  const value = ragas[key];
  return typeof value === "number" ? value : 0;
}

/**
 * Extract RAGAS metrics from the loose `ragas_metrics` record + known ScoreResult fields.
 * `ragas_metrics` also carries non-numeric provenance keys (evaluation_mode,
 * recall_at_5_measured, score_provenance — P0.6, 13-Jul-2026), hence the
 * `unknown` value type and the numeric guard above.
 */
export function extractRAGASMetrics(
  faithfulness: number,
  ragas: Record<string, unknown>,
): RAGASMetricValues {
  const rawCorrectness = ragas["answer_correctness"];
  return {
    faithfulness,
    answer_relevance:
      _numField(ragas, "answer_relevance") || _numField(ragas, "answer_relevancy"),
    context_recall: _numField(ragas, "context_recall"),
    context_precision: _numField(ragas, "context_precision"),
    // G-8 (02-Aug-2026): backend field is "citation_coverage" (see
    // app/graph/nodes/evaluator.py / .claude/specs/unified-score.md §11).
    citation_accuracy: _numField(ragas, "citation_coverage"),
    // EPIC-02 (02-Aug-2026): real when a ground-truth answer was seeded for
    // this run (evaluation_service.py::compute_quality_score()'s 0.6/0.4
    // blend input) -- computed by ragas_service.py's D-16 answer_correctness
    // judge, previously typed but never rendered anywhere in this component.
    answer_correctness: typeof rawCorrectness === "number" ? rawCorrectness : null,
  };
}

// Re-export for convenience
export { isHardBlock };
