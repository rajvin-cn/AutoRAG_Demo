"use client";

/**
 * Success Criteria table (EPIC-03, 02-Aug-2026) -- tells the user what "good"
 * looks like: current value vs. the real target/threshold, so the
 * Recommendations above have a concrete finish line. Targets reused from
 * lib/score.ts / RAGASMetrics.tsx's own METRIC_SPECS targets — never
 * re-hardcoded independently (Rule 45 canonical-policy-values discipline).
 */

import { DEPLOY_GATE, FAITHFULNESS_HARD_BLOCK } from "@/lib/score";
import type { ScoreResult } from "@/types";

interface SuccessCriteriaTableProps {
  score: ScoreResult;
}

function numField(ragas: Record<string, unknown>, key: string): number | null {
  const v = ragas[key];
  return typeof v === "number" ? v : null;
}

export function SuccessCriteriaTable({ score }: SuccessCriteriaTableProps) {
  const contextRecall = numField(score.ragas_metrics, "context_recall");
  const rows: { metric: string; current: number | null; target: number; format?: (v: number) => string }[] = [
    { metric: "Faithfulness", current: score.faithfulness, target: FAITHFULNESS_HARD_BLOCK },
    { metric: "Context Recall", current: contextRecall, target: 0.85 },
    { metric: "Unified Score", current: score.unified_score, target: DEPLOY_GATE },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-text-3">
          <tr className="border-b border-border">
            <th className="px-4 py-3 font-medium">Metric</th>
            <th className="px-4 py-3 font-medium">Current</th>
            <th className="px-4 py-3 font-medium">Target</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const met = row.current !== null && row.current >= row.target;
            return (
              <tr key={row.metric} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3 text-text-2">{row.metric}</td>
                <td className={`px-4 py-3 font-mono ${row.current === null ? "italic text-text-3" : met ? "text-emerald-500" : "text-red-500"}`}>
                  {row.current !== null ? row.current.toFixed(2) : "Not available"}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-text-3">{`≥ ${row.target.toFixed(2)}`}</td>
                <td className="px-4 py-3 text-base" aria-label={row.current === null ? "Not available" : met ? "Met" : "Not met"}>
                  {row.current === null ? "—" : met ? "✅" : "❌"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
