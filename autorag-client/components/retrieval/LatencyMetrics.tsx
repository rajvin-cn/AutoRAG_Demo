import { Zap } from "lucide-react";

import type { RetrievalStage } from "@/types";

const STAGE_SHORT_LABELS: Record<string, string> = {
  rewrite: "Rewrite",
  embedding: "Embed",
  dense_search: "Dense",
  bm25: "BM25",
  hybrid_merge: "Hybrid",
  reranker: "Rerank",
  compression: "Compress",
  final_context: "Context",
};

interface LatencyMetricsProps {
  stages: RetrievalStage[];
  totalLatencyMs: number;
  totalTokens?: number;
}

export function LatencyMetrics({ stages, totalLatencyMs, totalTokens }: LatencyMetricsProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <Zap className="h-4 w-4 text-accent-light" aria-hidden="true" />
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Latency Breakdown
        </h3>
        <span className="ml-auto font-mono text-sm font-semibold tabular-nums text-gray-800">
          {totalLatencyMs}ms total
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {stages.map((s) => (
          <div
            key={s.stage_name}
            className="rounded-lg border border-gray-200/60 bg-bg-main px-3 py-2"
          >
            <p className="text-[10px] uppercase tracking-wide text-gray-400">
              {STAGE_SHORT_LABELS[s.stage_name] ?? s.stage_name}
            </p>
            <p className="mt-0.5 font-mono text-sm font-medium tabular-nums text-gray-700">
              {s.latency_ms}ms
            </p>
          </div>
        ))}
        {totalTokens !== undefined && (
          <div className="rounded-lg border border-gray-200/60 bg-bg-main px-3 py-2">
            <p className="text-[10px] uppercase tracking-wide text-gray-400">Tokens</p>
            <p className="mt-0.5 font-mono text-sm font-medium tabular-nums text-gray-700">
              {totalTokens.toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
