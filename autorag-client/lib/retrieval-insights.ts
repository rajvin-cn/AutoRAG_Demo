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

// Plain-language gloss for each technical stage name, so a non-technical
// reader can understand a finding without knowing what "RRF" or "BM25"
// mean -- direct user feedback that the Key Findings list read as "a bit
// technical." The technical label above is kept alongside it, not replaced,
// since engineers reading the same page still need the precise stage name.
const STAGE_PLAIN_DESCRIPTIONS: Record<string, string> = {
  rewrite: "rephrasing your question",
  embedding: "converting your question into a searchable form",
  dense_search: "meaning-based search",
  bm25: "keyword search",
  hybrid_merge: "combines keyword and semantic search",
  reranker: "re-ordering results by relevance",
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
    findings.push({
      text: `Retrieved the top ${chunkCount} most relevant document section${chunkCount === 1 ? "" : "s"} for this query.`,
      tone: "positive",
    });
  }

  if (bottleneck && bottleneckShare >= 40) {
    const stageLabel = STAGE_LABELS[bottleneck.stage_name] ?? bottleneck.stage_name;
    const stagePlain = STAGE_PLAIN_DESCRIPTIONS[bottleneck.stage_name];
    findings.push({
      text: stagePlain
        ? `${stageLabel} (${stagePlain}) took ${bottleneckShare}% of the total retrieval time. This is the primary contributor to search latency.`
        : `${stageLabel} took ${bottleneckShare}% of the total retrieval time. This is the primary contributor to search latency.`,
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

  // Not "linked to a Golden Dataset" -- that's a different feature
  // (evaluation_datasets/golden_questions, used for batch evaluation).
  // Recall@5 is gated by app/services/ground_truth_service.py's
  // resolve_relevant_ids(), a hardcoded check against one specific
  // golden-path demo document + a fixed set of recognized questions --
  // creating a Golden Dataset would not change this result, so this
  // finding must not imply that it would.
  findings.push({
    text: result.recall_at_5_measured
      ? `Recall@5 measured: ${result.recall_at_5 !== null ? result.recall_at_5.toFixed(2) : "n/a"}.`
      : "Recall@5 unavailable. Retrieval accuracy scoring is currently supported only for the built-in golden-path demo and is not yet available for general pipelines.",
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

  // Category-prefixed so a first-time reader can tell at a glance whether a
  // recommendation is about speed (Performance), answer correctness
  // (Quality), or a search-input problem (Search) -- direct feedback that a
  // flat bullet list left users unsure which recommendation to act on
  // first or why.
  const recommendations: string[] = [];
  if (slaExceeded && bottleneck?.stage_name === "reranker") {
    recommendations.push(
      "Performance: Configure a hosted Cohere API key to replace the slower local BGE fallback reranker.",
    );
  } else if (slaExceeded) {
    const stageLabel = STAGE_LABELS[bottleneck?.stage_name ?? ""] ?? "slowest";
    recommendations.push(
      `Performance: ${stageLabel} contributed the most to retrieval latency — review this stage if you want to improve search speed.`,
    );
  }
  if (chunkCount === 0) {
    recommendations.push("Search: Try a more specific query, or confirm the document processed successfully.");
  }
  recommendations.push(
    "Quality: Run a Single Evaluation to verify the generated answer is accurate, faithful, and supported by the retrieved document sections.",
  );

  return {
    status,
    summary: summaryParts.join(" "),
    findings,
    recommendations,
    nextAction: {
      label: "Run Single Evaluation",
      description: "Run a Single Evaluation using this query to verify the AI's answer is supported by the retrieved document context.",
      href: "/evaluation",
    },
  };
}
