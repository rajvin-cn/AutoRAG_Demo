/**
 * Pipeline Version History derivation (F-20) — pure, React-free, unit-testable.
 *
 * No /pipelines/{id}/versions|history|compare backend exists (Ch 34.17 lists
 * them, but the pipelines route is a create-only stub). The version history is
 * therefore DERIVED from real data: pipelines are versioned via the `version`
 * field and grouped by `project_id`, so the sibling pipelines of a given project
 * ARE its version history. Config comparison diffs the real, persisted Pipeline
 * fields — no fabricated change-log reasons/authors (those have no backing).
 */

import type { PipelineWithRun } from "@/types";

// ── Version ordering ──────────────────────────────────────────────────────────
/** Parse "1.10" → [1, 10]; non-numeric segments become 0. */
export function parseVersion(version: string): number[] {
  return version.split(".").map((part) => Number.parseInt(part, 10) || 0);
}

/** Compare two version strings numerically, segment by segment (ascending). */
export function compareVersions(a: string, b: string): number {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Newest-first version ordering. Primary key is the parsed version number;
 * `created_at` breaks ties so identical version strings stay deterministic.
 */
export function sortVersionsDesc(pipelines: PipelineWithRun[]): PipelineWithRun[] {
  return [...pipelines].sort((a, b) => {
    const byVersion = compareVersions(b.version, a.version);
    if (byVersion !== 0) return byVersion;
    return b.created_at.localeCompare(a.created_at);
  });
}

// ── Config comparison ─────────────────────────────────────────────────────────
export interface PipelineConfigView {
  chunk_strategy: string;
  approval_mode: string;
  dense_weight: number;
  hybrid_ratio: number;
  reranker_enabled: boolean;
  retrieval_k: number;
  weight_recall: number;
  weight_quality: number;
  weight_faithfulness: number;
}

export type ConfigKey = keyof PipelineConfigView;

export const CONFIG_FIELDS: { key: ConfigKey; label: string }[] = [
  { key: "chunk_strategy", label: "Chunk Strategy" },
  { key: "approval_mode", label: "Approval Mode" },
  { key: "dense_weight", label: "Dense Weight" },
  { key: "hybrid_ratio", label: "Hybrid Ratio" },
  { key: "reranker_enabled", label: "Reranker" },
  { key: "retrieval_k", label: "Retrieval K" },
  { key: "weight_recall", label: "Weight · Recall" },
  { key: "weight_quality", label: "Weight · Quality" },
  { key: "weight_faithfulness", label: "Weight · Faithfulness" },
];

const RETRIEVAL_DEFAULTS = { dense_weight: 0.5, hybrid_ratio: 0.5, reranker_enabled: true, retrieval_k: 5 };

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

/** Flatten a pipeline's real config into the comparable view (never throws). */
export function extractConfigView(pipeline: PipelineWithRun): PipelineConfigView {
  const rc: Record<string, unknown> = pipeline.retrieval_config ?? {};
  const sw: Record<string, number> = pipeline.scoring_weights ?? {};
  return {
    chunk_strategy: pipeline.chunk_strategy,
    approval_mode: pipeline.approval_mode,
    dense_weight: asNumber(rc.dense_weight, RETRIEVAL_DEFAULTS.dense_weight),
    hybrid_ratio: asNumber(rc.hybrid_ratio, RETRIEVAL_DEFAULTS.hybrid_ratio),
    reranker_enabled: asBoolean(rc.reranker_enabled, RETRIEVAL_DEFAULTS.reranker_enabled),
    retrieval_k: asNumber(rc.retrieval_k, RETRIEVAL_DEFAULTS.retrieval_k),
    weight_recall: asNumber(sw.recall, 0),
    weight_quality: asNumber(sw.quality, 0),
    weight_faithfulness: asNumber(sw.faithfulness, 0),
  };
}

export interface ConfigDiffRow {
  key: ConfigKey;
  label: string;
  aValue: string;
  bValue: string;
  changed: boolean;
}

/** Row-per-field diff between two versions' configs; `changed` flags modifications. */
export function diffConfigs(a: PipelineConfigView, b: PipelineConfigView): ConfigDiffRow[] {
  return CONFIG_FIELDS.map(({ key, label }) => ({
    key,
    label,
    aValue: formatConfigValue(key, a[key]),
    bValue: formatConfigValue(key, b[key]),
    changed: a[key] !== b[key],
  }));
}

export function formatConfigValue(key: ConfigKey, value: PipelineConfigView[ConfigKey]): string {
  if (typeof value === "boolean") return value ? "Enabled" : "Disabled";
  if (key === "retrieval_k") return String(value);
  if (typeof value === "number") return value.toFixed(2);
  return String(value);
}
