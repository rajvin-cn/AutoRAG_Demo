/**
 * Shared TypeScript types for AutoRAG Architect v3.0 frontend.
 * TODO (Team 9): extend — keep in sync with backend Pydantic schemas
 * Spec: .claude/specs/api-design.md § response envelope
 */

export interface APIResponse<T> {
  status: "success" | "error";
  data: T;
  error: ErrorDetail | null;
  request_id: string;
}

export interface ErrorDetail {
  code: string;
  message: string;
  request_id: string;
}

export interface Pipeline {
  id: string;
  name: string;
  status: "pending" | "running" | "ready" | "failed";
  unified_score: number | null;
  version: number;
  created_at: string;
}

export interface ScoreResult {
  run_id: string;
  unified_score: number;        // gate: >= 0.85
  recall: number;
  quality: number;
  faithfulness: number;         // < 0.5 = hard block
  latency_p95_ms: number;       // < 3000ms required
  adversarial_passed: boolean;
  ragas_metrics: Record<string, number>;
  failure_taxonomy: string[];
  // Rule 86 cost fields — populated by LLMService, aggregated by Evaluator
  cost_per_query_usd: number;
  total_tokens: number;
  llm_provider_used: "gemini-flash-3.5" | "kimi-k2.6" | "gemini-3.5";
}

export interface AuditEvent {
  id: string;
  event_type: string;
  run_id: string;
  trace_id: string;
  created_at: string;
}

export interface CreatePipelineRequest {
  name: string;
  description?: string;
  chunk_strategy: "semantic" | "hierarchical" | "late";
  embedding_model: string;
  retrieval_top_k: number;
}

export interface JobStatusResponse {
  job_id: string;
  status: "pending" | "running" | "done" | "failed";
  result?: Record<string, unknown>;
  error?: string;
  created_at: string;
  updated_at: string;
}
