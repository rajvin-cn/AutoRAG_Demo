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
/** LLM generation provider — failover chain order (CLAUDE.md §1). */
export type LLMProvider = "gemini-flash-3.5" | "kimi-k2.6" | "gemini-3.5";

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

/**
 * GET /health envelope `data` payload (F-19). The backend actually returns an
 * enveloped body — `{ status, data: { service, version, environment, status }, ... }`
 * (autorag-server/app/main.py health_check). `checkHealth` reads it raw for the
 * header dot; the System Health Dashboard unwraps `data` via apiClient.getSystemHealth
 * to surface the real version/environment/status.
 */
export interface SystemHealth {
  service: string;
  version: string;
  environment: string;
  status: string; // "healthy"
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
  run_id: string | null;
  organization_id: string | null;
  x_trace_id: string | null;
  payload: Record<string, unknown>;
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

// ─────────────────────────────────────────────────────────────────────────────
// Configurator wizard (E-5) — API_SPEC.md #1 POST /configurator, #2 POST /ingest
// ─────────────────────────────────────────────────────────────────────────────

/** POST /ingest (multipart) response — Step 1 document upload (API_SPEC #2). */
export interface IngestResponse {
  document_id: string;
  chunk_count: number;
  /** Categories of PII the masker flagged at ingestion (never the raw values). */
  pii_detected: string[];
  job_id: string;
  status: JobStatus;
}

/** POST /configurator request — one step at a time (API_SPEC #1). */
export interface ConfiguratorStepRequest {
  step: number;
  project_id: string;
  data: Record<string, unknown>;
}

/** POST /configurator response — threads pipeline_id + drives next step. */
export interface ConfiguratorStepResponse {
  step: number;
  pipeline_id: string;
  /** Backend-driven next step; null signals the wizard is complete. */
  next_step: number | null;
  yaml_preview: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Retrieval Explorer (E-10) — Chapter 22 specifications
// ─────────────────────────────────────────────────────────────────────────────

/** POST /api/v1/retrieval/query request payload. */
export interface RetrievalRequest {
  pipeline_id: string;
  query: string;
  top_k?: number;
  filters?: Record<string, unknown>;
}

/** Individual stage in the 8-stage retrieval pipeline (Chapter 22.9). */
export interface RetrievalStage {
  stage_name: "rewrite" | "embedding" | "dense_search" | "bm25" | "hybrid_merge" | "reranker" | "compression" | "final_context";
  latency_ms: number;
  score?: number;
  status: "pending" | "running" | "completed" | "failed";
  output?: string;
}

/** Retrieved chunk with similarity score and metadata (Chapter 22.10). */
export interface RetrievedChunk {
  chunk_id: string;
  text: string;
  similarity_score: number;
  source_uri: string;
  chunk_strategy: ChunkStrategy;
  page_number?: number;
  metadata: Record<string, unknown>;
}

/** Retrieval metrics breakdown (Chapter 22.11 — Rule 86 compliance). */
export interface RetrievalMetrics {
  total_latency_ms: number;
  retrieval_time_ms: number;
  rewrite_time_ms: number;
  embedding_time_ms: number;
  search_time_ms: number;
  rerank_time_ms: number;
  compression_time_ms: number;
  retrieved_tokens: number;
}

/** POST /api/v1/retrieval/query response payload (API_SPEC.md + Chapter 22.14). */
export interface RetrievalResult {
  query_id: string;
  original_query: string;
  rewritten_query: string;
  chunks: RetrievedChunk[];
  stages: RetrievalStage[];
  metrics: RetrievalMetrics;
  x_trace_id: string;
}

/** GET /api/v1/retrieval/history response item. */
export interface RetrievalHistoryItem {
  query_id: string;
  query: string;
  pipeline_id: string;
  total_latency_ms: number;
  chunk_count: number;
  created_at: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Deployment Center (E-12) — Chapter 24. Mirrors the real `deployments` table
// enum (models/deployment.py ck_deployments_status) — NOT the stale
// queued/deploying/healthy vocabulary in API_SPEC.md, which was never wired up.
// ─────────────────────────────────────────────────────────────────────────────

export type DeploymentStatus = "pending" | "blue_green" | "promoted" | "rolled_back" | "failed";

/** A single deployments-table row, as returned by /api/v1/deploy/{status,history}. */
export interface Deployment {
  id: string;
  pipeline_id: string;
  status: DeploymentStatus;
  task_arn: string;
  rollback_task_arn: string | null;
  unified_score_at_deploy: number | null;
  deployed_at: string | null;
  promoted_at: string | null;
  rolled_back_at: string | null;
  created_at: string;
}

/** POST /api/v1/deploy/{run_id} request body. */
export interface DeployRequest {
  task_arn: string;
  approval_token?: string;
}

/** POST /api/v1/deploy/rollback request body. */
export interface RollbackRequest {
  pipeline_id: string;
  rollback_reason: string;
}

/** POST /api/v1/deploy/promote request body. */
export interface PromoteRequest {
  pipeline_id: string;
}

/** GET /api/v1/deploy/history response payload. */
export interface DeploymentHistoryResponse {
  pipeline_id: string;
  deployments: Deployment[];
}

/** GET /api/v1/deploy/status response payload. */
export interface DeploymentStatusResponse {
  pipeline_id: string;
  deployment: Deployment | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Audit Logs (E-13) — Chapter 25. Mirrors the real `audit_log` table
// (models/audit_log.py APPROVED_EVENT_TYPES) — NOT the richer severity/user/IP
// vocabulary in Chapter 25 or the stale `days` param in API_SPEC.md, neither of
// which the real GET /api/v1/audit-log route supports.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * 13 approved event types, verbatim from `app/models/audit_log.py`.
 * Keep in sync manually — no `/audit/categories` endpoint exists to source this from.
 */
export const APPROVED_AUDIT_EVENT_TYPES = [
  "pipeline_created",
  "pipeline_updated",
  "ingest_started",
  "ingest_completed",
  "eval_started",
  "eval_completed",
  "deploy_started",
  "deploy_completed",
  "rollback_triggered",
  "hitl_approved",
  "hitl_rejected",
  "cost_limit_exceeded",
  "guardrail_blocked",
] as const;

export type AuditEventType = (typeof APPROVED_AUDIT_EVENT_TYPES)[number];

/** GET /api/v1/audit-log query params (route: app/routes/audit_log.py). */
export interface AuditLogListParams {
  event_type?: AuditEventType;
  run_id?: string;
  limit?: number;
  offset?: number;
}

/** GET /api/v1/audit-log response `data` payload. */
export interface AuditLogListResponse {
  items: AuditEvent[];
  limit: number;
  offset: number;
  count: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Diagnoser Workspace (F-14) — Chapter 28. There is no working read endpoint for
// diagnoser output today (routes/diagnose.py is an unregistered NotImplementedError
// stub) — this feature is built entirely against the real, already-working
// GET /api/v1/score/{run_id} (apiClient.getScore), whose `failure_taxonomy` field
// is the actual persisted Diagnoser/Evaluator output (evaluation_runs.failure_taxonomy).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * 5-code failure taxonomy, transcribed verbatim from the real Diagnoser node
 * (autorag-server/app/graph/nodes/diagnoser.py docstring) — NOT the 8-category
 * taxonomy in Handbook Chapter 28 / STARTER_KIT, which has no backing implementation.
 */
export type FailureCode = "F-01" | "F-02" | "F-03" | "F-04" | "F-05";

export const FAILURE_CODE_INFO: Record<FailureCode, { label: string; description: string }> = {
  "F-01": { label: "Retrieval Miss", description: "Retrieved chunks were empty or all low-relevance." },
  "F-02": { label: "Context Overflow", description: "Compressed context exceeded the token budget." },
  "F-03": { label: "Hallucination", description: "Faithfulness fell below the safety threshold." },
  "F-04": { label: "Answer Incomplete", description: "Low answer quality despite grounded retrieval." },
  "F-05": { label: "Latency Spike", description: "p95 response latency exceeded the 3s SLA." },
};

/** Type guard — `ScoreResult.failure_taxonomy` is untyped `string[]` at the API boundary. */
export function isFailureCode(value: string): value is FailureCode {
  return value in FAILURE_CODE_INFO;
}

// ─────────────────────────────────────────────────────────────────────────────
// Documents Management (F-17) — Chapter 31 specifications
// ─────────────────────────────────────────────────────────────────────────────

/** Document processing status from Chapter 31.12. */
export type DocumentStatus =
  | "uploaded"
  | "validating"
  | "chunking"
  | "embedding"
  | "indexed"
  | "failed"
  | "archived";

/** Supported file MIME types from Chapter 31.7. */
export type FileType =
  | "application/pdf"
  | "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  | "text/plain"
  | "text/markdown"
  | "text/html"
  | "text/csv";

/** Document schema from API_SPEC.md § Document. */
export interface Document {
  id: string;
  project_id: string;
  file_name: string;
  version: number;
  storage_bucket: string;
  storage_path: string;
  mime_type: string;
  file_size: number; // bytes
  uploaded_by: string;
  uploaded_at: string;
  status: DocumentStatus;
  created_at: string;
}

/** GET /api/v1/documents/{id} detail response. */
export interface DocumentDetail extends Document {
  chunk_count: number;
  indexed_chunks: number;
  failed_chunks: number;
  embedding_status: "pending" | "processing" | "complete" | "failed";
  tags?: string[];
  categories?: string[];
  metadata: Record<string, unknown>;
}

/** GET /api/v1/documents list response (API_SPEC.md § GET /documents). */
export interface DocumentsListResponse {
  documents: Document[];
  total: number;
  limit: number;
  offset: number;
}

/** Upload progress tracking (client-side state). */
export interface UploadProgress {
  file_name: string;
  file_size: number;
  progress: number; // 0-100
  status: "pending" | "uploading" | "processing" | "complete" | "failed";
  document_id?: string;
  error?: string;
}

/** Processing pipeline stage (Chapter 31.12). */
export interface ProcessingStage {
  stage: "uploaded" | "validating" | "chunking" | "embedding" | "indexed";
  status: "pending" | "active" | "complete" | "failed";
  started_at?: string;
  completed_at?: string;
  error?: string;
}

/**
 * Document list filters with pagination and sorting support.
 * Phase 4: Added page, page_size, sort_by, sort_order.
 */
export interface DocumentFilters {
  search?: string;
  status?: DocumentStatus;
  mime_type?: FileType;
  uploaded_after?: string;
  uploaded_before?: string;
  min_size?: number;
  max_size?: number;
  // Phase 4: Pagination and sorting
  page?: number;
  page_size?: number;
  sort_by?: "file_name" | "uploaded_at" | "file_size" | "status";
  sort_order?: "asc" | "desc";
}

// ─────────────────────────────────────────────────────────────────────────────
// Phase 2 Types — Processing Status & Bulk Operations (Chapter 31.12, 31.14)
// ─────────────────────────────────────────────────────────────────────────────

/** Detailed processing status response from GET /documents/{id}/status. */
export interface ProcessingStatusResponse {
  document_id: string;
  current_stage: DocumentStatus;
  stages: ProcessingStageDetail[];
  overall_progress: number; // 0-100
  estimated_completion?: string; // ISO timestamp
  error_message?: string;
}

/** Individual stage detail with timing and progress. */
export interface ProcessingStageDetail {
  stage: "uploaded" | "validating" | "chunking" | "embedding" | "indexed" | "failed";
  status: "pending" | "active" | "complete" | "failed";
  started_at?: string;
  completed_at?: string;
  duration_ms?: number;
  progress?: number; // 0-100 for current stage
  chunks_processed?: number;
  chunks_total?: number;
  error?: string;
}

/** Bulk operation request payload. */
export interface BulkOperationRequest {
  document_ids: string[];
  operation: "delete" | "archive" | "reprocess" | "assign_tags" | "assign_pipeline";
  metadata?: Record<string, unknown>; // For tags/pipeline assignment
}

/** Bulk operation response. */
export interface BulkOperationResponse {
  job_id: string;
  total_documents: number;
  status: "queued" | "processing" | "completed" | "failed";
  results?: {
    succeeded: string[]; // document IDs
    failed: string[]; // document IDs
  };
  error?: string;
}

/** CSV metadata export structure. */
export interface DocumentMetadataExport {
  id: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  status: DocumentStatus;
  uploaded_at: string;
  uploaded_by: string;
  chunk_count?: number;
  tags?: string[];
  categories?: string[];
  pipeline_id?: string;
}
