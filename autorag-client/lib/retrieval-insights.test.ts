import { describe, expect, it } from "vitest";

import { deriveRetrievalInsights } from "@/lib/retrieval-insights";
import type { RetrievalResult, RetrievedChunk, RetrievalStage } from "@/types";

function makeChunk(overrides: Partial<RetrievedChunk> = {}): RetrievedChunk {
  return {
    chunk_id: "chunk-1",
    document_id: "doc-1",
    rank: 1,
    retrieval_score: 0.8,
    rerank_score: 0.7,
    rerank_provider: "cohere",
    source_uri: "https://example.com/doc.pdf",
    page_number: 5,
    chunk_strategy: "semantic",
    preview: "Some preview text",
    ...overrides,
  };
}

function makeResult(overrides: Partial<RetrievalResult> = {}): RetrievalResult {
  const stages: RetrievalStage[] = [
    { stage_name: "rewrite", status: "skipped", latency_ms: 0 },
    { stage_name: "embedding", status: "completed", latency_ms: 1100 },
    { stage_name: "hybrid_merge", status: "completed", latency_ms: 5300 },
    { stage_name: "reranker", status: "completed", latency_ms: 13800 },
  ];
  return {
    raw_query: "What are the key financial metrics?",
    rewritten_query: "What are the key financial metrics?",
    retrieval_strategy: "hybrid_rrf",
    retrieved_chunks: [makeChunk()],
    retrieved_ids: ["chunk-1"],
    relevant_ids: null,
    recall_at_5: null,
    recall_at_5_measured: false,
    evaluation_mode: "DIAGNOSTIC",
    stages,
    total_latency_ms: 21900,
    x_trace_id: "trace-1",
    ...overrides,
  };
}

describe("deriveRetrievalInsights", () => {
  it("returns null when there is no result yet", () => {
    expect(deriveRetrievalInsights(null)).toBeNull();
  });

  it("flags the reranker as the bottleneck when it dominates latency", () => {
    const insight = deriveRetrievalInsights(makeResult());
    expect(insight?.status).toBe("warning");
    expect(insight?.findings.some((f) => f.text.includes("Reranker"))).toBe(true);
  });

  it("reports critical when no chunks were retrieved", () => {
    const insight = deriveRetrievalInsights(makeResult({ retrieved_chunks: [], retrieved_ids: [] }));
    expect(insight?.status).toBe("critical");
    expect(insight?.summary).toMatch(/no relevant chunks/i);
  });

  it("reports Recall@5 unavailable for diagnostic mode", () => {
    const insight = deriveRetrievalInsights(makeResult());
    expect(insight?.findings.some((f) => f.text.includes("Recall@5 unavailable"))).toBe(true);
  });

  it("reports Recall@5 measured when ground truth exists", () => {
    const insight = deriveRetrievalInsights(
      makeResult({ recall_at_5_measured: true, recall_at_5: 0.9, evaluation_mode: "FULL" }),
    );
    expect(insight?.findings.some((f) => f.text.includes("measured: 0.90"))).toBe(true);
  });

  it("flags the local BGE reranker fallback", () => {
    const insight = deriveRetrievalInsights(
      makeResult({ retrieved_chunks: [makeChunk({ rerank_provider: "bge" })] }),
    );
    expect(insight?.findings.some((f) => f.text.includes("BGE"))).toBe(true);
  });

  it("always includes a Run Single Evaluation next action", () => {
    const insight = deriveRetrievalInsights(makeResult());
    expect(insight?.nextAction?.href).toBe("/evaluation");
  });
});
