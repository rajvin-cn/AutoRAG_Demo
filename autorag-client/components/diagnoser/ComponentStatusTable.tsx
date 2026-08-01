"use client";

/**
 * Root Cause Analysis — per-component status table (EPIC-03, 02-Aug-2026).
 * Every status/analysis cell is derived from a real field already on
 * ScoreResult -- never fabricated. Query Rewrite has no per-run signal on
 * ScoreResult (only the Retrieval Explorer's ad-hoc /retrieve response
 * carries a rewrite stage), so it honestly reports "Not measured" rather
 * than guessing -- same "never fabricate a metric with no data" discipline
 * as Recall@5's NOT_COLLECTED elsewhere in this app.
 */

import { CheckCircle2, AlertTriangle, XCircle, HelpCircle } from "lucide-react";

import { FAITHFULNESS_HARD_BLOCK } from "@/lib/score";
import type { RetrievedContextPreviewChunk, ScoreResult } from "@/types";

interface ComponentStatusTableProps {
  score: ScoreResult;
}

type Status = "ok" | "warning" | "critical" | "unknown";

const STATUS_ICON: Record<Status, { Icon: typeof CheckCircle2; className: string }> = {
  ok: { Icon: CheckCircle2, className: "text-emerald-500" },
  warning: { Icon: AlertTriangle, className: "text-amber-500" },
  critical: { Icon: XCircle, className: "text-red-500" },
  unknown: { Icon: HelpCircle, className: "text-text-3" },
};

/** Likelihood this component contributed to the failure -- directly derived
 * from the same status classification above, not a separate judgment, so the
 * two columns can never disagree. */
const STATUS_LIKELIHOOD: Record<Status, string> = {
  critical: "🔴 High",
  warning: "🟡 Medium",
  ok: "🟢 Low",
  unknown: "⚪ Unknown",
};

interface ComponentRow {
  component: string;
  status: Status;
  analysis: string;
}

function numField(ragas: Record<string, unknown>, key: string): number | null {
  const v = ragas[key];
  return typeof v === "number" ? v : null;
}

function buildRows(score: ScoreResult): ComponentRow[] {
  const contextRecall = numField(score.ragas_metrics, "context_recall");
  const contextPrecision = numField(score.ragas_metrics, "context_precision");
  const answerRelevance =
    numField(score.ragas_metrics, "answer_relevance") ?? numField(score.ragas_metrics, "answer_relevancy");
  const context = score.retrieved_context_preview ?? null;
  const rerankRan = context?.some((c: RetrievedContextPreviewChunk) => c.rerank_score !== null) ?? null;

  return [
    {
      component: "Query Rewrite",
      status: "unknown",
      analysis: "Not measured for this run — no per-run rewrite signal is captured by the Evaluator. See Retrieval Explorer for a live rewrite check.",
    },
    {
      component: "Retrieval",
      status:
        contextRecall === null
          ? "unknown"
          : contextRecall === 0
            ? "critical"
            : contextRecall < 0.7 || (contextPrecision !== null && contextPrecision < 0.7)
              ? "warning"
              : "ok",
      analysis:
        contextRecall === null
          ? "Context Recall was not computed for this run."
          : contextRecall === 0
            ? "Context Recall is 0.00 — retrieval did not surface any of the evidence this question needed."
            : contextRecall < 0.7
              ? `Context Recall (${contextRecall.toFixed(2)}) is below target — some supporting evidence was likely missed.`
              : `Context Recall (${contextRecall.toFixed(2)}) is healthy — retrieval found the needed evidence.`,
    },
    {
      component: "Reranker",
      status: rerankRan === null ? "unknown" : rerankRan ? "ok" : "warning",
      analysis:
        rerankRan === null
          ? "No retrieved-context preview was captured for this run."
          : rerankRan
            ? "Reranking ran and re-scored the retrieved chunks."
            : "No rerank scores present on the retrieved chunks — reranking may not have run for this query.",
    },
    {
      component: "LLM Generation",
      status: answerRelevance === null ? "unknown" : answerRelevance < 0.7 ? "warning" : "ok",
      analysis:
        answerRelevance === null
          ? "Answer Relevance was not computed for this run."
          : answerRelevance < 0.7
            ? `Answer Relevance (${answerRelevance.toFixed(2)}) suggests the answer may not fully address the question.`
            : "The answer addresses the user's question well.",
    },
    {
      component: "Grounding",
      status: score.faithfulness === null ? "unknown" : score.faithfulness < FAITHFULNESS_HARD_BLOCK ? "critical" : "ok",
      analysis:
        score.faithfulness === null
          ? "Faithfulness was not computed for this run."
          : score.faithfulness < FAITHFULNESS_HARD_BLOCK
            ? `Faithfulness (${score.faithfulness.toFixed(2)}) is below the ${FAITHFULNESS_HARD_BLOCK} hard-block floor — the answer is not fully supported by retrieved evidence.`
            : "The answer is well-grounded in the retrieved documents.",
    },
  ];
}

export function ComponentStatusTable({ score }: ComponentStatusTableProps) {
  const rows = buildRows(score);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-text-3">
          <tr className="border-b border-border">
            <th className="px-4 py-3 font-medium">Component</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Likelihood</th>
            <th className="px-4 py-3 font-medium">Analysis</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const { Icon, className } = STATUS_ICON[row.status];
            return (
              <tr key={row.component} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3 font-medium text-foreground">{row.component}</td>
                <td className="px-4 py-3">
                  <Icon className={`h-4 w-4 ${className}`} aria-hidden="true" />
                </td>
                <td className="px-4 py-3 text-xs text-text-2">{STATUS_LIKELIHOOD[row.status]}</td>
                <td className="px-4 py-3 text-xs text-text-2">{row.analysis}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
