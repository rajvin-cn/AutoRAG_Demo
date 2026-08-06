/**
 * Improver variant derivation (F-15) — pure, React-free, cheaply unit-testable.
 *
 * ADR-013 Step 4 (07-Aug-2026): the schema mismatch this file's header used
 * to describe as "a real product decision, not a wiring fix" is resolved --
 * ADR-013 defined the canonical `PipelineConfiguration` schema
 * (autorag-server/app/schemas/pipeline_configuration.py) that both the real
 * Configurator and the real Improver now write to. `CurrentConfiguration.tsx`
 * was rewired to read that real, canonical config directly
 * (`ImprovementResponse.current_config`) instead of this file's
 * `extractConfig()` derivation, which is why `extractConfig()`/
 * `RETRIEVAL_DEFAULTS` were removed below -- they hardcoded 4 of 5 displayed
 * fields regardless of the pipeline's actual persisted config, which is a
 * more serious problem than staleness once a real source existed to read
 * instead. `dense_weight`/`hybrid_ratio` are also removed -- Deprecated per
 * ADR-013 §1 (traced to the dead `lib/wizard.ts`, never real product
 * surface).
 *
 * What remains here: `deriveProposedConfig()`, the offline, client-side
 * *estimate* shown in `ImproverWorkspace.tsx` only when the real backend
 * genuinely has no candidates yet for the current run (explicitly labeled
 * as an estimate, never presented as the real Improver output) -- see
 * `ImproverAgentOutput.tsx` for the real, backend-scored primary path. We do
 * NOT predict numeric scores here — nothing in the platform computes them
 * for this offline path (CLAUDE.md Forbidden Pattern #2, Rule 50).
 *
 * The per-code transforms mirror the verbatim remediation hints in
 * autorag-server/app/graph/nodes/diagnoser.py `_rule_based_classify()`.
 */

import { FAILURE_CODE_INFO, isFailureCode } from "@/types";
import type { FailureCode } from "@/types";

/** The tunable subset of pipeline configuration, normalized for diffing --
 * canonical field names only (ADR-013 §1/§2). */
export interface PipelineConfig {
  chunk_strategy: string;
  reranker_enabled: boolean;
  retrieval_k: number;
}

export type ConfigKey = keyof PipelineConfig;

/** Ordered field metadata driving the offline-estimate diff table. */
export const CONFIG_FIELDS: { key: ConfigKey; label: string }[] = [
  { key: "chunk_strategy", label: "Chunk Strategy" },
  { key: "reranker_enabled", label: "Reranker" },
  { key: "retrieval_k", label: "Retrieval K" },
];

/** Only used when a pipeline's real current_config genuinely has no value
 * for a field yet -- the offline estimate still needs *some* starting
 * point to apply its deterministic transforms to. Never shown to the user
 * as "the current configuration" (CurrentConfiguration.tsx reads
 * current_config directly and shows "Not available" for a missing field
 * instead). */
const ESTIMATE_FALLBACKS: PipelineConfig = {
  chunk_strategy: "semantic",
  reranker_enabled: true,
  retrieval_k: 10,
};

/**
 * Build the offline-estimate baseline from the pipeline's real, canonical
 * current_config (ADR-013, `GET /improve/{run_id}`'s `current_config`) when
 * available, falling back to ESTIMATE_FALLBACKS only for a field genuinely
 * absent. Feeds deriveProposedConfig() below -- never displayed as the real
 * current configuration itself.
 */
export function toEstimateBaseConfig(currentConfig: Record<string, unknown> | null): PipelineConfig {
  return {
    chunk_strategy:
      typeof currentConfig?.chunk_strategy === "string"
        ? currentConfig.chunk_strategy
        : ESTIMATE_FALLBACKS.chunk_strategy,
    reranker_enabled:
      typeof currentConfig?.reranker_enabled === "boolean"
        ? currentConfig.reranker_enabled
        : ESTIMATE_FALLBACKS.reranker_enabled,
    retrieval_k:
      typeof currentConfig?.retrieval_k === "number"
        ? currentConfig.retrieval_k
        : ESTIMATE_FALLBACKS.retrieval_k,
  };
}

// ── Bounds (mirror wizard validation: retrieval_k 1..50 int) ──
const clampK = (v: number): number => Math.min(50, Math.max(1, Math.round(v)));

type Transform = (config: PipelineConfig) => PipelineConfig;

/** One deterministic config fix per failure code, with the rationale shown as the card copy. */
const FIX: Record<FailureCode, { rationale: string; apply: Transform }> = {
  "F-01": {
    rationale:
      "Retrieval miss — raise retrieval_k and enable reranking so relevant chunks surface.",
    apply: (c) => ({ ...c, retrieval_k: clampK(c.retrieval_k + 3), reranker_enabled: true }),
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
  "F-06": {
    rationale:
      "Quality drift — sustained multi-run decline; no single-run config knob fixes this deterministically. Trigger the real Improver agent instead of a client-derived guess.",
    apply: (c) => c,
  },
};

/** Canonical apply order so overlapping codes (e.g. F-03 raises k, F-05 lowers it) are deterministic. */
const CANONICAL_ORDER: FailureCode[] = ["F-01", "F-02", "F-03", "F-04", "F-05", "F-06"];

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

/** Human-friendly rendering of a single config value (used by the diff table). */
export function formatConfigValue(_key: ConfigKey, value: PipelineConfig[ConfigKey]): string {
  if (typeof value === "boolean") return value ? "Enabled" : "Disabled";
  return String(value);
}
