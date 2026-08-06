/**
 * Pipeline Version History derivation (F-20) — pure, React-free, unit-testable.
 *
 * P0-3 fix (02-Aug-2026, unified-score.md section 13.19/13.21): previously
 * this module wrapped a single PipelineWithRun into a synthetic "versions"
 * array and diffed hardcoded RETRIEVAL_DEFAULTS/GLOBAL_SCORE_WEIGHTS
 * constants that don't even correspond to any real persisted config key.
 * Now consumes the real GET /pipelines/{id}/versions rows
 * (PipelineVersionSummary, apiClient.listPipelineVersions /
 * hooks/use-pipeline-versions.ts) and diffs each version's real, persisted
 * config_snapshot. A field absent from config_snapshot (e.g. v1, created
 * before any apply-improvement flow existed) renders as "—", never a
 * fabricated default.
 *
 * ADR-013 Step 4 (07-Aug-2026): field names below are the canonical
 * PipelineConfiguration names (app/schemas/pipeline_configuration.py) --
 * previously this module read the pre-rename legacy names (`overlap`,
 * `k_value`), a real regression introduced by ADR-013 Step 2 (which
 * renamed every *writer* to the canonical names but never touched this
 * *reader*): any version created after Step 2 shipped silently showed "—"
 * for Retrieval K/Overlap here, masked as "field genuinely absent" by this
 * module's own honest no-fabrication design. The backend now also
 * normalizes config_snapshot server-side before it ever reaches this file
 * (PipelineConfiguration.normalize_snapshot(), called from
 * PipelineService.list_versions_with_scores()) -- so a pre-Step-2 version's
 * snapshot resolves correctly here too, with no alias handling needed on
 * this side. Field coverage also widened to the rest of ADR-013 SS1's
 * Active fields (reranker_enabled, retrieval_mode, hyde_enabled,
 * llm_provider, temperature, max_tokens) that Compare previously omitted
 * entirely.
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
  chunk_overlap: number | null;
  retrieval_k: number | null;
  retrieval_mode: string | null;
  hyde_enabled: boolean | null;
  reranker_enabled: boolean | null;
  rerank_top_k: number | null;
  llm_provider: string | null;
  temperature: number | null;
  max_tokens: number | null;
  prompt_template_version: string | null;
}

export type ConfigKey = keyof PipelineConfigView;

export const CONFIG_FIELDS: { key: ConfigKey; label: string }[] = [
  { key: "chunk_strategy", label: "Chunk Strategy" },
  { key: "embedding_model", label: "Embedding Model" },
  { key: "chunk_size", label: "Chunk Size" },
  { key: "child_chunk_size", label: "Child Chunk Size" },
  { key: "chunk_overlap", label: "Chunk Overlap" },
  { key: "retrieval_k", label: "Retrieval K" },
  { key: "retrieval_mode", label: "Retrieval Mode" },
  { key: "hyde_enabled", label: "HyDE" },
  { key: "reranker_enabled", label: "Reranker" },
  { key: "rerank_top_k", label: "Rerank Top K" },
  { key: "llm_provider", label: "LLM Provider" },
  { key: "temperature", label: "Temperature" },
  { key: "max_tokens", label: "Max Tokens" },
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

function boolField(snapshot: Record<string, unknown> | null, key: string): boolean | null {
  const value = snapshot?.[key];
  return typeof value === "boolean" ? value : null;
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
    chunk_overlap: numField(snapshot, "chunk_overlap"),
    retrieval_k: numField(snapshot, "retrieval_k"),
    retrieval_mode: strField(snapshot, "retrieval_mode"),
    hyde_enabled: boolField(snapshot, "hyde_enabled"),
    reranker_enabled: boolField(snapshot, "reranker_enabled"),
    rerank_top_k: numField(snapshot, "rerank_top_k"),
    llm_provider: strField(snapshot, "llm_provider"),
    temperature: numField(snapshot, "temperature"),
    max_tokens: numField(snapshot, "max_tokens"),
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
  if (typeof value === "boolean") return value ? "Enabled" : "Disabled";
  return String(value);
}
