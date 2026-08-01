import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";
import type { RetrievalResult } from "@/types";

const SLA_MS = 3000;

const STAGE_LABELS: Record<string, string> = {
  rewrite: "Query Rewrite",
  embedding: "Embedding",
  dense_search: "Dense Search",
  bm25: "Keyword Search (BM25)",
  hybrid_merge: "Hybrid Search (RRF)",
  reranker: "Reranker",
};

/**
 * Retrieval Explorer's AI Insights (EPIC-01, 02-Aug-2026) -- summarizes the
 * real per-stage timing breakdown, chunk scores, and Recall@5 provenance
 * already returned by POST /api/v1/retrieve (RetrievalResult), the same data
 * RetrievalPipeline.tsx/MetricsDashboard.tsx already render. Pure function,
 * no new data fetch. Never claims topical relevance the data can't support --
 * only reports what was actually measured (chunk count, scores, timings).
 */
export function deriveRetrievalInsights(result: RetrievalResult | null): AIInsight | null {
  if (!result) return null;

  const chunkCount = result.retrieved_chunks.length;
  const slaExceeded = result.total_latency_ms > SLA_MS;
  const completedStages = result.stages.filter((s) => s.status === "completed");
  const bottleneck = completedStages.reduce(
    (max, s) => (s.latency_ms > (max?.latency_ms ?? -1) ? s : max),
    completedStages[0],
  );
  const bottleneckShare = bottleneck ? Math.round((bottleneck.latency_ms / result.total_latency_ms) * 100) : 0;

  const rerankStage = result.stages.find((s) => s.stage_name === "reranker");
  const rerankProvider = result.retrieved_chunks.find((c) => c.rerank_provider)?.rerank_provider ?? null;

  const findings: AIInsightFinding[] = [];

  if (chunkCount === 0) {
    findings.push({ text: "No chunks were retrieved for this query.", tone: "warning" });
  } else {
    findings.push({ text: `Retrieved ${chunkCount} chunk${chunkCount === 1 ? "" : "s"}.`, tone: "positive" });
  }

  if (bottleneck && bottleneckShare >= 40) {
    findings.push({
      text: `${STAGE_LABELS[bottleneck.stage_name] ?? bottleneck.stage_name} is the bottleneck — ${bottleneckShare}% of total latency.`,
      tone: slaExceeded ? "warning" : "positive",
    });
  }

  if (rerankStage?.status === "completed" && rerankProvider === "bge") {
    findings.push({
      text: "Reranking used the local BGE fallback (no Cohere API key configured) — slower than the hosted reranker.",
      tone: "warning",
    });
  } else if (rerankProvider === "none") {
    findings.push({ text: "Reranking did not run for this query.", tone: "warning" });
  }

  findings.push({
    text: result.recall_at_5_measured
      ? `Recall@5 measured: ${result.recall_at_5 !== null ? result.recall_at_5.toFixed(2) : "n/a"}.`
      : "Recall@5 not measured — no curated ground truth exists for this query (diagnostic mode).",
    tone: result.recall_at_5_measured ? "positive" : "warning",
  });

  const status: AIInsight["status"] = chunkCount === 0 ? "critical" : slaExceeded ? "warning" : "healthy";

  const summaryParts: string[] = [];
  summaryParts.push(
    chunkCount === 0
      ? "Retrieval found no relevant chunks for this query."
      : `Retrieval completed successfully, finding ${chunkCount} chunk${chunkCount === 1 ? "" : "s"}.`,
  );
  if (slaExceeded && bottleneck) {
    summaryParts.push(
      `Performance needs improvement — ${STAGE_LABELS[bottleneck.stage_name] ?? bottleneck.stage_name} dominates the response time.`,
    );
  }

  const recommendations: string[] = [];
  if (slaExceeded && bottleneck?.stage_name === "reranker") {
    recommendations.push("Configure a hosted Cohere API key to replace the slower local BGE fallback.");
  } else if (slaExceeded) {
    recommendations.push(`Investigate the ${STAGE_LABELS[bottleneck?.stage_name ?? ""] ?? "slowest"} stage first.`);
  }
  if (chunkCount === 0) {
    recommendations.push("Try a more specific query, or confirm the document processed successfully.");
  }
  recommendations.push("Run a Single Evaluation on this question to see if the LLM produces a faithful answer from this retrieved context.");

  return {
    status,
    summary: summaryParts.join(" "),
    findings,
    recommendations,
    nextAction: {
      label: "Run Single Evaluation",
      description: "See whether the LLM generates a faithful, grounded answer from this retrieved context.",
      href: "/evaluation",
    },
  };
}
