import type { ScoreResult } from "@/types";

/** The exact object embedded in the Appendix -- extracted so the hash and the
 * printed JSON can never drift from each other (both callers import this). */
export function buildAppendixPayload(score: ScoreResult) {
  return {
    run_id: score.run_id,
    pipeline_id: score.pipeline_id,
    status: score.status,
    unified_score: score.unified_score,
    recall: score.recall,
    quality: score.quality,
    faithfulness: score.faithfulness,
    latency_p95_ms: score.latency_p95_ms,
    adversarial_passed: score.adversarial_passed,
    cost_per_query_usd: score.cost_per_query_usd,
    total_tokens: score.total_tokens,
    llm_provider_used: score.llm_provider_used,
    failure_taxonomy: score.failure_taxonomy,
    evaluation_mode: score.evaluation_mode ?? null,
    score_provenance: score.score_provenance ?? null,
    retrieved_context_preview: score.retrieved_context_preview ?? null,
    node_trace: score.node_trace ?? null,
  };
}

/**
 * Content Integrity Hash -- a real SHA-256 of the report's underlying
 * evaluation data (the same object embedded in the Appendix), computed via
 * the standard Web Crypto API. Deliberately NOT a cryptographic signature:
 * there is no signing key or PKI in this app, and claiming "digitally
 * signed" would be dishonest. This hash lets a reader verify the report
 * wasn't hand-edited after export by recomputing it over the appendix JSON --
 * a real, reproducible integrity check without fabricating authorship proof.
 */
export async function sha256Hex(payload: unknown): Promise<string> {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
