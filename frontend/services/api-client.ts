/**
 * Centralized API client — all 14 backend endpoints via fetch.
 * TODO (Team 9): implement — Spec: .claude/specs/api-design.md § endpoints
 * All calls inject X-Trace-ID header; all responses unwrapped from APIResponse<T>
 */

import type { APIResponse, Pipeline, ScoreResult, AuditEvent } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  // TODO: inject X-Trace-ID, handle 4xx/5xx with ErrorDetail
  throw new Error("Not implemented");
}

export const apiClient = {
  // Pipelines
  createPipeline: (body: unknown): Promise<Pipeline> =>
    apiFetch("/api/v1/pipelines", { method: "POST", body: JSON.stringify(body) }),

  listPipelines: (orgId: string): Promise<Pipeline[]> =>
    apiFetch(`/api/v1/pipelines?org_id=${orgId}`),

  // Evaluation
  startEvaluation: (pipelineId: string): Promise<{ job_id: string }> =>
    apiFetch("/api/v1/evaluate", { method: "POST", body: JSON.stringify({ pipeline_id: pipelineId }) }),

  getScore: (runId: string): Promise<ScoreResult> =>
    apiFetch(`/api/v1/score/${runId}`),

  // Deployment
  deploy: (runId: string): Promise<{ task_arn: string }> =>
    apiFetch(`/api/v1/deploy/${runId}`, { method: "POST" }),

  rollback: (): Promise<void> =>
    apiFetch("/api/v1/rollback", { method: "POST" }),

  // Audit log
  listAuditLog: (orgId: string): Promise<AuditEvent[]> =>
    apiFetch(`/api/v1/audit-log?org_id=${orgId}`),

  // Job polling
  pollJob: (jobId: string): Promise<{ status: string; result: unknown }> =>
    apiFetch(`/api/v1/jobs/${jobId}`),
};
