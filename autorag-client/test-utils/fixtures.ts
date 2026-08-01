/** Test fixtures for dashboard components/hooks. Not collected by Vitest. */

import type {
  PipelineRunSummary,
  PipelineVersionSummary,
  PipelineWithRun,
  RunStatus,
} from "@/types";

let counter = 0;

export function makeRun(overrides: Partial<PipelineRunSummary> = {}): PipelineRunSummary {
  counter += 1;
  return {
    id: `run-${counter}-0000-0000-0000-000000000000`,
    unified_score: 0.88,
    faithfulness_score: 0.91,
    status: "completed" as RunStatus,
    finished_at: "2026-06-20T10:00:00Z",
    ...overrides,
  };
}

export function makePipeline(overrides: Partial<PipelineWithRun> = {}): PipelineWithRun {
  counter += 1;
  return {
    id: `pipe-${counter}-0000-0000-0000-000000000000`,
    organization_id: "00000000-0000-0000-0000-000000000001",
    name: `Pipeline ${counter}`,
    status: "ready",
    chunk_strategy: "semantic",
    embedding_model: "gemini-embedding-2",
    unified_score: null,
    current_version: 1,
    created_at: "2026-06-01T00:00:00Z",
    updated_at: "2026-06-20T10:00:00Z",
    latest_run: makeRun(),
    ...overrides,
  };
}

/** GET /pipelines/{id}/versions row -- real config_snapshot, never fabricated. */
export function makePipelineVersion(
  overrides: Partial<PipelineVersionSummary> = {}
): PipelineVersionSummary {
  counter += 1;
  return {
    version_number: counter,
    chunk_strategy: "semantic",
    embedding_model: "gemini-embedding-2",
    config_snapshot: {
      chunk_strategy: "semantic",
      embedding_model: "gemini-embedding-2",
      chunk_size: 512,
      child_chunk_size: 128,
      overlap: 64,
      k_value: 10,
      rerank_top_k: 5,
      prompt_template_version: "v1",
    },
    unified_score: null,
    recall: null,
    latency_p95_ms: null,
    cost_usd: null,
    score_delta: null,
    vector_table_name: `pipeline_chunks_v${counter}`,
    created_at: "2026-06-01T00:00:00Z",
    ...overrides,
  };
}
