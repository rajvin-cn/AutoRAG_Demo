import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";

import type { RetrievalStage } from "@/types";

const STAGE_LABELS: Record<string, string> = {
  rewrite: "Query Rewrite",
  embedding: "Embedding",
  dense_search: "Dense Search",
  bm25: "BM25",
  hybrid_merge: "Hybrid Merge",
  reranker: "Reranker",
  compression: "Compression",
  final_context: "Final Context",
};

interface PipelineStageCardProps {
  stage: RetrievalStage;
  isLast?: boolean;
}

export function PipelineStageCard({ stage, isLast = false }: PipelineStageCardProps) {
  const label = STAGE_LABELS[stage.stage_name] ?? stage.stage_name;

  const Icon =
    stage.status === "completed"
      ? CheckCircle2
      : stage.status === "failed"
        ? XCircle
        : MinusCircle;

  const iconColor =
    stage.status === "completed"
      ? "text-status-success"
      : stage.status === "failed"
        ? "text-status-error"
        : "text-gray-400";

  return (
    <div>
      <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3">
        <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
        <p className="min-w-0 flex-1 text-xs font-medium text-gray-700">{label}</p>
        <div className="shrink-0 text-right">
          <span className="font-mono text-xs text-gray-500 tabular-nums">
            {stage.latency_ms}ms
          </span>
          {stage.score !== undefined && (
            <span className="ml-2 rounded bg-bg-main px-1.5 py-0.5 font-mono text-[10px] text-gray-500 tabular-nums">
              {stage.score.toFixed(3)}
            </span>
          )}
        </div>
      </div>
      {!isLast && <div className="mx-auto h-3 w-px bg-gray-200" aria-hidden="true" />}
    </div>
  );
}
