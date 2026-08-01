/**
 * Pipeline Version History derivation (F-20) — pure, React-free, unit-testable.
 *
 * P0-3 fix (02-Aug-2026, unified-score.md section 13.19/13.21): previously
 * this module wrapped a single PipelineWithRun into a synthetic "versions"
 * array and diffed hardcoded RETRIEVAL_DEFAULTS/GLOBAL_SCORE_WEIGHTS
 * constants that don't even correspond to any real persisted config key
 * (compare improver.py's real variant_config shape: chunk_size,
 * child_chunk_size, overlap, k_value, rerank_top_k, prompt_template_version
 * -- never dense_weight/hybrid_ratio/reranker_enabled/retrieval_k). Now
 * consumes the real GET /pipelines/{id}/versions rows
 * (PipelineVersionSummary, apiClient.listPipelineVersions /
 * hooks/use-pipeline-versions.ts) and diffs each version's real, persisted
 * config_snapshot. A field absent from config_snapshot (e.g. v1, created
 * before any apply-improvement flow existed) renders as "—", never a
 * fabricated default.
 */

import type { PipelineVersionSummary } from "@/types";

/** Newest-first by version_number (int), created_at breaks ties. */
export function sortVersionsDesc(
  versions: PipelineVersionSummary[]
): PipelineVersionSummary[] {
  return [...versions].sort((a, b) => {
    const byVersion = b.version_number - a.version_number;
    if (byVersion !== 0) return byVersion;
    return (b.created_at ?? "").localeCompare(a.created_at ?? "");
  });
}

// ── Config comparison ─────────────────────────────────────────────────────────
export interface PipelineConfigView {
  chunk_strategy: string;
  embedding_model: string;
  chunk_size: number | null;
  child_chunk_size: number | null;
  overlap: number | null;
  k_value: number | null;
  rerank_top_k: number | null;
  prompt_template_version: string | null;
}

export type ConfigKey = keyof PipelineConfigView;

export const CONFIG_FIELDS: { key: ConfigKey; label: string }[] = [
  { key: "chunk_strategy", label: "Chunk Strategy" },
  { key: "embedding_model", label: "Embedding Model" },
  { key: "chunk_size", label: "Chunk Size" },
  { key: "child_chunk_size", label: "Child Chunk Size" },
  { key: "overlap", label: "Overlap" },
  { key: "k_value", label: "Retrieval K" },
  { key: "rerank_top_k", label: "Rerank Top K" },
  { key: "prompt_template_version", label: "Prompt Template" },
];

function numField(snapshot: Record<string, unknown> | null, key: string): number | null {
  const value = snapshot?.[key];
  return typeof value === "number" ? value : null;
}

function strField(
  snapshot: Record<string, unknown> | null,
  key: string
): string | null {
  const value = snapshot?.[key];
  return typeof value === "string" ? value : null;
}

/**
 * Flatten a version's real, persisted config_snapshot into the comparable
 * view (never throws, never fabricates -- missing keys become null/"—").
 * chunk_strategy/embedding_model fall back to the version's own top-level
 * columns (always populated, see migration 0015) if absent from the
 * snapshot itself.
 */
export function extractConfigView(version: PipelineVersionSummary): PipelineConfigView {
  const snapshot = version.config_snapshot;
  return {
    chunk_strategy: strField(snapshot, "chunk_strategy") ?? version.chunk_strategy,
    embedding_model: strField(snapshot, "embedding_model") ?? version.embedding_model,
    chunk_size: numField(snapshot, "chunk_size"),
    child_chunk_size: numField(snapshot, "child_chunk_size"),
    overlap: numField(snapshot, "overlap"),
    k_value: numField(snapshot, "k_value"),
    rerank_top_k: numField(snapshot, "rerank_top_k"),
    prompt_template_version: strField(snapshot, "prompt_template_version"),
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

export function formatConfigValue(
  key: ConfigKey,
  value: PipelineConfigView[ConfigKey]
): string {
  if (value === null) return "—";
  return String(value);
}
