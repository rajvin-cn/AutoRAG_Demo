/**
 * Shared TypeScript types for AutoRAG Architect v3.0 frontend.
 * Aligned to the FROZEN API contract: .claude/docs/API_SPEC.md (v1.0).
 * Monorepo rule: shared DTOs live here only — never duplicated in components.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Enums (verbatim from API_SPEC.md § Enums)
// ─────────────────────────────────────────────────────────────────────────────

export type JobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";
export type PipelineStatus = "draft" | "active" | "deprecated" | "archived";
export type ApprovalStatus = "pending" | "approved" | "rejected";
/** Decision sent to POST /approve. */
export type ApprovalDecision = "auto" | "approve" | "reject";
/** Pipeline-level gating mode (auto-deploy vs human-in-the-loop). */
export type ApprovalMode = "auto" | "hitl";
/** PipelineRun lifecycle (from GRAPH_STATE.md). */
export type RunStatus = "running" | "completed" | "failed" | "rolled_back";
export type ChunkStrategy = "semantic" | "hierarchical" | "late-chunking";

// ─────────────────────────────────────────────────────────────────────────────
// Response envelope (API_SPEC.md § Global Requirements)
// ─────────────────────────────────────────────────────────────────────────────

export interface APIResponse<T> {
  status: "success" | "error";
  data: T;
  error: ErrorDetail | null;
  request_id: string;
}

export interface ErrorDetail {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Core domain schemas (from DB_SCHEMA.md / GRAPH_STATE.md via API_SPEC.md)
// ─────────────────────────────────────────────────────────────────────────────

export interface Project {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  created_by: string;
  status: "active" | "archived";
  created_at: string;
  updated_at: string;
}

/** Pipeline schema — NOTE: the frozen contract carries no `name` and no score. */
export interface Pipeline {
  id: string;
  project_id: string;
  version: string; // e.g. "1.0", "1.1"
  status: PipelineStatus;
  chunk_strategy: ChunkStrategy;
  scoring_weights: Record<string, number>;
  approval_mode: ApprovalMode;
  retrieval_config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  /**
   * Display name. NOT part of the frozen Pipeline schema — resolved client-side
   * from the owning project (see usePipelines). Optional until D-1 confirms a
   * server-provided name (open question with Team 10).
   */
  name?: string;
}

/** Latest evaluation run summary, returned by GET /pipelines/{id}. */
export interface PipelineRunSummary {
  id: string;
  unified_score: number;
  faithfulness_score: number;
  status: RunStatus;
  finished_at: string | null;
}

/** GET /pipelines/{id} response payload. */
export interface PipelineDetail {
  pipeline: Pipeline;
  latest_run: PipelineRunSummary | null;
  version_count: number;
}

/** A pipeline enriched with its latest run — the dashboard's display row. */
export interface PipelineWithRun extends Pipeline {
  latest_run: PipelineRunSummary | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Paginated list envelopes (API_SPEC.md § list endpoints)
// ─────────────────────────────────────────────────────────────────────────────

export interface Paginated {
  total: number;
  limit: number;
  offset: number;
}

export interface PaginatedPipelines extends Paginated {
  pipelines: Pipeline[];
}

export interface PaginatedProjects extends Paginated {
  projects: Project[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Action payloads
// ─────────────────────────────────────────────────────────────────────────────

/** POST /approve response (API_SPEC.md #11). */
export interface ApproveResponse {
  run_id: string;
  approval_status: "approved" | "rejected" | "pending_hitl";
  next_step: "deploy" | "improve" | string;
}

/** GET /health — minimal, NON-enveloped container health (API_SPEC.md § Health). */
export interface HealthResponse {
  status: string; // "ok"
  service: string;
}

export interface CreatePipelineRequest {
  project_id: string;
  version: string;
  chunk_strategy: ChunkStrategy;
  scoring_weights: Record<string, number>;
  approval_mode: ApprovalMode;
  retrieval_config: Record<string, unknown>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Evaluation scorecard (consumed by components/evaluation/CostLatencyPanel)
// ─────────────────────────────────────────────────────────────────────────────

export interface ScoreResult {
  run_id: string;
  unified_score: number; // gate: >= 0.85
  recall: number;
  quality: number;
  faithfulness: number; // < 0.5 = hard block
  latency_p95_ms: number; // < 3000ms required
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

/** GET /jobs/{job_id} (API_SPEC.md § Jobs). */
export interface JobStatusResponse {
  job_id: string;
  status: JobStatus;
  progress?: number;
  result?: Record<string, unknown> | null;
  error?: string | null;
  started_at?: string;
  finished_at?: string | null;
}
