/**
 * Improver variant derivation (F-15) — pure, React-free, cheaply unit-testable.
 *
 * The backend Improver Agent (autorag-server/app/routes/improve.py) is a bare
 * `raise NotImplementedError`, and no /improver/variants|predictions|history
 * endpoints exist. So — exactly as F-14 Diagnoser did against the real
 * GET /score endpoint — this feature derives a single *proposed* pipeline
 * variant deterministically from the persisted `failure_taxonomy` (F-01..F-05),
 * tuning only the config knobs a pipeline actually carries:
 *
 *   - chunk_strategy        (top-level Pipeline field)
 *   - retrieval_config.dense_weight
 *   - retrieval_config.hybrid_ratio
 *   - retrieval_config.reranker_enabled
 *   - retrieval_config.retrieval_k
 *
 * These are the real keys the Configurator wizard persists (see lib/wizard.ts
 * `RetrievalConfig`). We do NOT invent chunk_size / overlap / compression knobs
 * that no pipeline stores, and we do NOT predict numeric scores — nothing in the
 * platform computes them (CLAUDE.md Forbidden Pattern #2, Rule 50).
 *
 * The per-code transforms mirror the verbatim remediation hints in
 * autorag-server/app/graph/nodes/diagnoser.py `_rule_based_classify()`.
 */

import { FAILURE_CODE_INFO, isFailureCode } from "@/types";
import type { FailureCode, Pipeline } from "@/types";

/** The tunable subset of pipeline configuration, normalized for diffing. */
export interface PipelineConfig {
  chunk_strategy: string;
  dense_weight: number;
  hybrid_ratio: number;
  reranker_enabled: boolean;
  retrieval_k: number;
}

export type ConfigKey = keyof PipelineConfig;

/** Ordered field metadata driving both the Current config panel and the diff table. */
export const CONFIG_FIELDS: { key: ConfigKey; label: string }[] = [
  { key: "chunk_strategy", label: "Chunk Strategy" },
  { key: "dense_weight", label: "Dense Weight" },
  { key: "hybrid_ratio", label: "Hybrid Ratio" },
  { key: "reranker_enabled", label: "Reranker" },
  { key: "retrieval_k", label: "Retrieval K" },
];

/** Defaults mirror lib/wizard.ts `initialWizardState().retrieval`. */
const RETRIEVAL_DEFAULTS = {
  dense_weight: 0.5,
  hybrid_ratio: 0.5,
  reranker_enabled: true,
  retrieval_k: 5,
} as const;

// ── Typed narrowing (retrieval_config is Record<string, unknown> at the boundary) ──
function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

/** Read a normalized PipelineConfig off a real Pipeline object (never throws). */
export function extractConfig(pipeline: Pipeline): PipelineConfig {
  const rc: Record<string, unknown> = pipeline.retrieval_config ?? {};
  return {
    chunk_strategy: pipeline.chunk_strategy,
    dense_weight: asNumber(rc.dense_weight, RETRIEVAL_DEFAULTS.dense_weight),
    hybrid_ratio: asNumber(rc.hybrid_ratio, RETRIEVAL_DEFAULTS.hybrid_ratio),
    reranker_enabled: asBoolean(rc.reranker_enabled, RETRIEVAL_DEFAULTS.reranker_enabled),
    retrieval_k: asNumber(rc.retrieval_k, RETRIEVAL_DEFAULTS.retrieval_k),
  };
}

// ── Bounds (mirror wizard validation: hybrid/dense 0..1, retrieval_k 1..50 int) ──
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const clampK = (v: number): number => Math.min(50, Math.max(1, Math.round(v)));

type Transform = (config: PipelineConfig) => PipelineConfig;

/** One deterministic config fix per failure code, with the rationale shown as the card copy. */
const FIX: Record<FailureCode, { rationale: string; apply: Transform }> = {
  "F-01": {
    rationale:
      "Retrieval miss — shift toward hybrid (BM25 + dense) and enable reranking so relevant chunks surface.",
    apply: (c) => ({ ...c, hybrid_ratio: clamp01(Math.max(c.hybrid_ratio, 0.6)), reranker_enabled: true }),
  },
  "F-02": {
    rationale:
      "Context overflow — reduce retrieval_k so the compressed context fits inside the token budget.",
    apply: (c) => ({ ...c, retrieval_k: clampK(c.retrieval_k - 2) }),
  },
  "F-03": {
    rationale:
      "Hallucination — raise retrieval_k and enable reranking to ground answers in more relevant context.",
    apply: (c) => ({ ...c, retrieval_k: clampK(c.retrieval_k + 3), reranker_enabled: true }),
  },
  "F-04": {
    rationale: "Answer incomplete — retrieve more chunks to close context gaps.",
    apply: (c) => ({ ...c, retrieval_k: clampK(c.retrieval_k + 2) }),
  },
  "F-05": {
    rationale: "Latency spike — reduce retrieval_k to cut retrieval and LLM input time.",
    apply: (c) => ({ ...c, retrieval_k: clampK(c.retrieval_k - 1) }),
  },
};

/** Canonical apply order so overlapping codes (e.g. F-03 raises k, F-05 lowers it) are deterministic. */
const CANONICAL_ORDER: FailureCode[] = ["F-01", "F-02", "F-03", "F-04", "F-05"];

export interface Recommendation {
  code: FailureCode;
  label: string;
  rationale: string;
}

export interface ProposedResult {
  proposed: PipelineConfig;
  changedKeys: ConfigKey[];
  recommendations: Recommendation[];
}

function fieldsEqual(a: PipelineConfig[ConfigKey], b: PipelineConfig[ConfigKey]): boolean {
  return a === b;
}

/**
 * Derive the proposed variant + change set + recommendations from a run's failures.
 * Unrecognized codes are ignored; duplicates collapse; empty input yields an
 * unchanged config with no recommendations.
 */
export function deriveProposedConfig(
  current: PipelineConfig,
  failureCodes: string[],
): ProposedResult {
  const active = new Set(failureCodes.filter(isFailureCode));
  const ordered = CANONICAL_ORDER.filter((code) => active.has(code));

  let proposed = current;
  for (const code of ordered) {
    proposed = FIX[code].apply(proposed);
  }

  const changedKeys = CONFIG_FIELDS.map((f) => f.key).filter(
    (key) => !fieldsEqual(current[key], proposed[key]),
  );

  const recommendations: Recommendation[] = ordered.map((code) => ({
    code,
    label: FAILURE_CODE_INFO[code].label,
    rationale: FIX[code].rationale,
  }));

  return { proposed, changedKeys, recommendations };
}

/** Human-friendly rendering of a single config value (used by the panels + diff table). */
export function formatConfigValue(key: ConfigKey, value: PipelineConfig[ConfigKey]): string {
  if (typeof value === "boolean") return value ? "Enabled" : "Disabled";
  if (key === "retrieval_k") return String(value);
  if (typeof value === "number") return value.toFixed(2);
  return String(value);
}
