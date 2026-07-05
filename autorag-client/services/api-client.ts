/**
 * Centralized API client — every backend call goes through here (Rule 35).
 * Contract: .claude/docs/API_SPEC.md (v1.0 FROZEN).
 *
 * - All enveloped calls inject `X-Trace-ID` and unwrap `APIResponse<T>.data`.
 * - `GET /health` is NON-enveloped, so it has a dedicated raw method.
 * - Zero raw `fetch` is allowed in components — import `apiClient` instead.
 */

import type {
  APIResponse,
  ApproveResponse,
  ApprovalDecision,
  AuditEvent,
  BulkOperationResponse,
  ChunkStrategy,
  ConfiguratorStepRequest,
  ConfiguratorStepResponse,
  CreatePipelineRequest,
  Document,
  DocumentDetail,
  DocumentFilters,
  DocumentsListResponse,
  HealthResponse,
  IngestResponse,
  JobStatusResponse,
  PaginatedPipelines,
  PaginatedProjects,
  Pipeline,
  PipelineDetail,
  ProcessingStatusResponse,
  Project,
  RetrievalResult,
  ScoreResult,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** Performs an enveloped request and returns the unwrapped `data` payload. */
async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Trace-ID": crypto.randomUUID(),
      ...init?.headers,
    },
  });

  const envelope: APIResponse<T> = await res.json();

  if (!res.ok || envelope.status === "error") {
    const msg = envelope.error?.message ?? `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return envelope.data;
}

export const apiClient = {
  // ── Projects ───────────────────────────────────────────────────────────────
  listProjects: async (status?: "active" | "archived"): Promise<Project[]> => {
    const qs = status ? `?status=${status}` : "";
    const data = await apiFetch<PaginatedProjects>(`/api/v1/projects${qs}`);
    return data.projects;
  },

  // ── Pipelines ────────────────────────────────────────────────────────────────
  createPipeline: (body: CreatePipelineRequest): Promise<Pipeline> =>
    apiFetch("/api/v1/pipelines", { method: "POST", body: JSON.stringify(body) }),

  /** GET /pipelines?project_id= — unwraps the paginated `{ pipelines, ... }` envelope. */
  listPipelines: async (projectId?: string): Promise<Pipeline[]> => {
    const qs = projectId ? `?project_id=${encodeURIComponent(projectId)}` : "";
    const data = await apiFetch<PaginatedPipelines>(`/api/v1/pipelines${qs}`);
    return data.pipelines;
  },

  /** GET /pipelines/{id} — pipeline + latest_run + version_count. */
  getPipeline: (pipelineId: string): Promise<PipelineDetail> =>
    apiFetch(`/api/v1/pipelines/${pipelineId}`),

  // ── Configurator wizard (E-5; API_SPEC #1, #2) ───────────────────────────────
  /** POST /configurator — persist one wizard step; returns pipeline_id + next_step. */
  submitConfiguratorStep: (
    body: ConfiguratorStepRequest,
  ): Promise<ConfiguratorStepResponse> =>
    apiFetch("/api/v1/configurator", { method: "POST", body: JSON.stringify(body) }),

  /**
   * POST /ingest — Step 1 document upload as multipart/form-data (API_SPEC #2).
   * Deliberately bypasses `apiFetch`: that helper forces `Content-Type: application/json`
   * + `JSON.stringify`, which corrupts a multipart body. Here the browser sets the
   * multipart boundary itself, so `Content-Type` is intentionally omitted. X-Trace-ID
   * is still injected; the standard envelope is still unwrapped (mirrors `checkHealth`).
   */
  ingestDocument: async (
    file: File,
    projectId: string,
    chunkStrategy?: ChunkStrategy,
  ): Promise<IngestResponse> => {
    const form = new FormData();
    form.append("file", file);
    form.append("project_id", projectId);
    if (chunkStrategy) form.append("chunk_strategy", chunkStrategy);

    const res = await fetch(`${BASE_URL}/api/v1/ingest`, {
      method: "POST",
      headers: { "X-Trace-ID": crypto.randomUUID() }, // NO Content-Type — browser sets boundary
      body: form,
    });

    const envelope: APIResponse<IngestResponse> = await res.json();
    if (!res.ok || envelope.status === "error") {
      throw new Error(envelope.error?.message ?? `HTTP ${res.status}`);
    }
    return envelope.data;
  },

  // ── Evaluation ──────────────────────────────────────────────────────────────
  startEvaluation: (pipelineId: string): Promise<{ run_id: string; job_id: string }> =>
    apiFetch(`/api/v1/pipelines/${pipelineId}/evaluate`, {
      method: "POST",
      body: JSON.stringify({ pipeline_id: pipelineId }),
    }),

  getScore: (runId: string): Promise<ScoreResult> => apiFetch(`/api/v1/score/${runId}`),

  // ── HITL approval (API_SPEC #11) ─────────────────────────────────────────────
  approve: (
    runId: string,
    decision: ApprovalDecision,
    notes?: string,
  ): Promise<ApproveResponse> =>
    apiFetch("/api/v1/approve", {
      method: "POST",
      body: JSON.stringify({ run_id: runId, decision, notes }),
    }),

  // ── Deployment ───────────────────────────────────────────────────────────────
  deploy: (runId: string): Promise<{ deployment_id: string; job_id: string }> =>
    apiFetch(`/api/v1/deploy/${runId}`, { method: "POST" }),

  /** Canonical frozen endpoint: POST /deploy/rollback (NOT /rollback). */
  rollback: (pipelineId: string, rollbackReason: string): Promise<{ deployment_id: string; job_id: string }> =>
    apiFetch("/api/v1/deploy/rollback", {
      method: "POST",
      body: JSON.stringify({ pipeline_id: pipelineId, rollback_reason: rollbackReason }),
    }),

  // ── Audit log (E-13 owns the page; API_SPEC params: event_type, days, limit) ──
  listAuditLog: (days?: number, limit?: number): Promise<AuditEvent[]> => {
    const params = new URLSearchParams();
    if (days !== undefined) params.set("days", String(days));
    if (limit !== undefined) params.set("limit", String(limit));
    const qs = params.toString() ? `?${params.toString()}` : "";
    return apiFetch(`/api/v1/audit-log${qs}`);
  },

  // ── Jobs ──────────────────────────────────────────────────────────────────────
  pollJob: (jobId: string): Promise<JobStatusResponse> => apiFetch(`/api/v1/jobs/${jobId}`),

  // ── Retrieval Explorer (E-10; Chapter 22) ────────────────────────────────────
  /** GET /retrieve — runs the full 4-stage retrieval stack for a query (Rule 50). */
  queryRetrieval: (query: string, pipelineId: string): Promise<RetrievalResult> => {
    const params = new URLSearchParams({ query, pipeline_id: pipelineId });
    return apiFetch(`/api/v1/retrieve?${params.toString()}`);
  },

  // ── Documents Management (F-17; Chapter 31) ───────────────────────────────────
  /**
   * GET /documents — list documents with optional filters (API_SPEC § GET /documents).
   * Phase 4: Returns full paginated response with total count
   */
  listDocuments: async (filters?: DocumentFilters): Promise<DocumentsListResponse> => {
    const params = new URLSearchParams();
    if (filters?.search) params.set("search", filters.search);
    if (filters?.status) params.set("status", filters.status);
    if (filters?.mime_type) params.set("mime_type", filters.mime_type);
    if (filters?.uploaded_after) params.set("uploaded_after", filters.uploaded_after);
    if (filters?.uploaded_before) params.set("uploaded_before", filters.uploaded_before);
    // Phase 4: Pagination and sorting
    if (filters?.page !== undefined) params.set("page", String(filters.page));
    if (filters?.page_size !== undefined) params.set("page_size", String(filters.page_size));
    if (filters?.sort_by) params.set("sort_by", filters.sort_by);
    if (filters?.sort_order) params.set("sort_order", filters.sort_order);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return await apiFetch<DocumentsListResponse>(`/api/v1/documents${qs}`);
  },

  /** GET /documents/{id} — get document detail with chunk counts. */
  getDocument: (documentId: string): Promise<DocumentDetail> =>
    apiFetch(`/api/v1/documents/${documentId}`),

  /** POST /documents/reprocess — trigger re-chunking and re-embedding. */
  reprocessDocument: (documentId: string): Promise<{ job_id: string }> =>
    apiFetch("/api/v1/documents/reprocess", {
      method: "POST",
      body: JSON.stringify({ document_id: documentId }),
    }),

  /** DELETE /documents/{id} — archive or delete document. */
  deleteDocument: (documentId: string): Promise<void> =>
    apiFetch(`/api/v1/documents/${documentId}`, { method: "DELETE" }),

  /** PUT /documents/{id} — update document metadata (tags, categories). */
  updateDocument: (
    documentId: string,
    updates: { tags?: string[]; categories?: string[] },
  ): Promise<DocumentDetail> =>
    apiFetch(`/api/v1/documents/${documentId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    }),

  // ── Phase 2: Processing Status & Bulk Operations (F-17 Phase 2) ───────────────
  /** GET /documents/{id}/status — get live processing status with stage details. */
  getProcessingStatus: (documentId: string): Promise<ProcessingStatusResponse> =>
    apiFetch(`/api/v1/documents/${documentId}/status`),

  /** POST /documents/bulk/delete — bulk delete multiple documents. */
  bulkDeleteDocuments: (documentIds: string[]): Promise<BulkOperationResponse> =>
    apiFetch("/api/v1/documents/bulk/delete", {
      method: "POST",
      body: JSON.stringify({ document_ids: documentIds }),
    }),

  /** POST /documents/bulk/archive — bulk archive multiple documents. */
  bulkArchiveDocuments: (documentIds: string[]): Promise<BulkOperationResponse> =>
    apiFetch("/api/v1/documents/bulk/archive", {
      method: "POST",
      body: JSON.stringify({ document_ids: documentIds }),
    }),

  /** POST /documents/bulk/reprocess — bulk reprocess multiple documents. */
  bulkReprocessDocuments: (documentIds: string[]): Promise<BulkOperationResponse> =>
    apiFetch("/api/v1/documents/bulk/reprocess", {
      method: "POST",
      body: JSON.stringify({ document_ids: documentIds }),
    }),

  /** GET /documents/export/metadata — export metadata as CSV. */
  exportDocumentMetadata: async (documentIds?: string[]): Promise<Blob> => {
    const params = new URLSearchParams();
    if (documentIds && documentIds.length > 0) {
      params.set("ids", documentIds.join(","));
    }
    const qs = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`${BASE_URL}/api/v1/documents/export/metadata${qs}`, {
      headers: {
        "X-Trace-ID": crypto.randomUUID(),
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status}: ${text}`);
    }
    return await res.blob();
  },

  // ── Health (NON-enveloped; used for the Header connectivity dot) ──────────────
  checkHealth: async (): Promise<HealthResponse> => {
    const res = await fetch(`${BASE_URL}/health`, {
      headers: { "X-Trace-ID": crypto.randomUUID() },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as HealthResponse;
  },
};
