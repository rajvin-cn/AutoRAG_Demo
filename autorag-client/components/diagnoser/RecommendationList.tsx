import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { FAILURE_SEVERITY } from "@/lib/score";
import { FAILURE_CODE_INFO, isFailureCode } from "@/types";
import type { FailureCode } from "@/types";

interface RecommendationListProps {
  codes: string[];
  pipelineId?: string;
}

/**
 * Verbatim `remediation_hint` strings from the real rule-based branches in
 * autorag-server/app/graph/nodes/diagnoser.py `_rule_based_classify()` — the
 * actual recommendation the backend would compute, just not exposed via any
 * endpoint today. One recommendation per code (not a fabricated multi-item
 * list with invented confidence/impact scores — those aren't computed anywhere).
 */
const RECOMMENDATIONS: Record<FailureCode, string> = {
  "F-01": "Switch from dense-only to hybrid retrieval (BM25 + dense) and lower similarity threshold.",
  "F-02": "Reduce chunk_size or reduce top-k retrieval to fit context within token budget.",
  "F-03": "Increase retrieval k-value and apply cross-encoder reranking to surface more relevant context.",
  "F-04": "Review retrieved chunks and prompt template for completeness gaps.",
  "F-05": "Reduce top-k retrieval count and enable context compression to cut LLM input size.",
  "F-06": "Trigger the Improver agent to generate hyperparameter variants; review chunking strategy and embedding model version for data drift.",
};

const PRIORITY_RANK: Record<"High" | "Medium" | "Low", number> = { High: 0, Medium: 1, Low: 2 };
const PRIORITY_BADGE: Record<"High" | "Medium" | "Low", string> = {
  High: "bg-red-900/60 text-red-600",
  Medium: "bg-amber-900/40 text-amber-600",
  Low: "bg-emerald-900/30 text-emerald-600",
};

export function RecommendationList({ codes, pipelineId }: RecommendationListProps) {
  const recognized = codes
    .filter(isFailureCode)
    .slice()
    .sort((a, b) => PRIORITY_RANK[FAILURE_SEVERITY[a].priority] - PRIORITY_RANK[FAILURE_SEVERITY[b].priority]);

  if (recognized.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-sm text-text-3">
        No recommendations are available — this run has no active failures to address.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recognized.map((code) => {
        const priority = FAILURE_SEVERITY[code].priority;
        return (
          <div key={code} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${PRIORITY_BADGE[priority]}`}>
                    {priority} Priority
                  </span>
                  <span className="font-mono text-[11px] text-red-500">{code}</span>
                  <span className="text-xs font-semibold text-text-3">{FAILURE_CODE_INFO[code].label}</span>
                </div>
                <p className="mt-1.5 text-sm text-text-2">{RECOMMENDATIONS[code]}</p>
              </div>
              <Link
                href={pipelineId ? `/improve?pipeline_id=${pipelineId}` : "/improve"}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-text-2 hover:bg-accent/5"
              >
                Open Improver
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
