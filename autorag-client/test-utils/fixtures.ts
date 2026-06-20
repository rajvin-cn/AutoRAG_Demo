/** Test fixtures for dashboard components/hooks. Not collected by Vitest. */

import type { PipelineRunSummary, PipelineWithRun, RunStatus } from "@/types";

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
    project_id: "proj-1",
    version: "1.0",
    status: "active",
    chunk_strategy: "semantic",
    scoring_weights: { recall: 0.25, quality: 0.35, faithfulness: 0.25, latency: 0.1, cost: 0.05 },
    approval_mode: "auto",
    retrieval_config: {},
    created_at: "2026-06-01T00:00:00Z",
    updated_at: "2026-06-20T10:00:00Z",
    name: undefined,
    latest_run: makeRun(),
    ...overrides,
  };
}
