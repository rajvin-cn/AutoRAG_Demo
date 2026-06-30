import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";

import type { RetrievalStageLatency } from "@/types";

const STAGE_LABELS: Record<string, string> = {
  rewrite: "Query Rewrite",
  embedding: "Embedding",
  dense: "Dense Search",
  bm25: "BM25",
  hybrid: "Hybrid Merge",
  rerank: "Reranker",
  compress: "Compression",
};

interface PipelineStageCardProps {
  stage: RetrievalStageLatency;
  isLast?: boolean;
}

export function PipelineStageCard({ stage, isLast = false }: PipelineStageCardProps) {
  const label = STAGE_LABELS[stage.stage] ?? stage.stage;

  const Icon =
    stage.status === "success"
      ? CheckCircle2
      : stage.status === "error"
        ? XCircle
        : MinusCircle;

  const iconColor =
    stage.status === "success"
      ? "text-status-success"
      : stage.status === "error"
        ? "text-status-error"
        : "text-slate-500";

  return (
    <div>
      <div className="flex items-center gap-3 rounded-lg border border-line bg-bg-card px-4 py-3">
        <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
        <p className="min-w-0 flex-1 text-xs font-medium text-slate-200">{label}</p>
        <div className="shrink-0 text-right">
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {stage.latency_ms}ms
          </span>
          {stage.score !== undefined && (
            <span className="ml-2 rounded bg-bg-main px-1.5 py-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
              {stage.score.toFixed(3)}
            </span>
          )}
        </div>
      </div>
      {!isLast && <div className="mx-auto h-3 w-px bg-line" aria-hidden="true" />}
    </div>
  );
}
