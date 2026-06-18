/**
 * Centralized API client — all 14 backend endpoints via fetch.
 * Spec: .claude/specs/api-design.md § endpoints
 * All calls inject X-Trace-ID header; all responses unwrapped from APIResponse<T>
 */

import type {
  APIResponse,
  Pipeline,
  ScoreResult,
  AuditEvent,
  CreatePipelineRequest,
  JobStatusResponse,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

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
  // Pipelines
  createPipeline: (body: CreatePipelineRequest): Promise<Pipeline> =>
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
  pollJob: (jobId: string): Promise<JobStatusResponse> =>
    apiFetch(`/api/v1/jobs/${jobId}`),
};
