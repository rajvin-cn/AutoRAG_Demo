"use client";

import { CostLatencyPanel } from "@/components/evaluation/CostLatencyPanel";
import { FAITHFULNESS_HARD_BLOCK } from "@/lib/score";
import type { ScoreResult } from "@/types";

interface EvidenceViewerProps {
  score: ScoreResult;
}

/** Matches autorag-server/app/graph/nodes/diagnoser.py `_LATENCY_THRESHOLD_MS`. */
const LATENCY_GATE_MS = 3000;

interface MetricRow {
  label: string;
  tooltip: string;
  display: string;
  breach: boolean;
  /** Only set for metrics with a verified runtime gate in diagnoser.py — Recall/Quality
   *  have no fixed numeric threshold enforced anywhere in the real classification code. */
  gate: string | null;
}

/** The real numbers backing RootCausePanel's classification — reuses CostLatencyPanel as-is. */
export function EvidenceViewer({ score }: EvidenceViewerProps) {
  const rows: MetricRow[] = [
    {
      label: "Recall",
      tooltip: "Retrieval quality component of the Unified Score (context precision and context recall combined) — not the same as Recall@5.",
      display: score.recall !== null ? score.recall.toFixed(2) : "Not available",
      breach: false,
      gate: null,
    },
    {
      label: "Quality",
      tooltip: "Answer quality component of the Unified Score (answer correctness and relevancy combined).",
      display: score.quality !== null ? score.quality.toFixed(2) : "Not available",
      breach: false,
      gate: null,
    },
    {
      label: "Faithfulness",
      tooltip: "Whether the answer is grounded in the retrieved documents, not invented.",
      display: score.faithfulness !== null ? score.faithfulness.toFixed(2) : "Not available",
      breach: score.faithfulness !== null && score.faithfulness < FAITHFULNESS_HARD_BLOCK,
      gate: `>= ${FAITHFULNESS_HARD_BLOCK}`,
    },
    {
      label: "Latency (p95)",
      tooltip: "95th-percentile end-to-end response time for this run.",
      display: score.latency_p95_ms !== null ? `${(score.latency_p95_ms / 1000).toFixed(1)} sec` : "Not available",
      breach: score.latency_p95_ms !== null && score.latency_p95_ms > LATENCY_GATE_MS,
      gate: `< ${(LATENCY_GATE_MS / 1000).toFixed(0)} sec`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-text-3">
            <tr className="border-b border-border">
              <th className="px-4 py-3 font-medium">Metric</th>
              <th className="px-4 py-3 font-medium">Value</th>
              <th className="px-4 py-3 font-medium">Gate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-border/60">
                <td className="px-4 py-3 text-text-2" title={row.tooltip}>
                  {row.label} ⓘ
                </td>
                <td
                  className={`px-4 py-3 font-mono ${
                    row.display === "Not available"
                      ? "italic text-text-3"
                      : row.breach
                        ? "text-red-500"
                        : "text-foreground"
                  }`}
                >
                  {row.display}
                </td>
                <td className="px-4 py-3 text-xs text-text-3">{row.gate ?? "Not applicable"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CostLatencyPanel score={score} />
    </div>
  );
}
