import type { ScoreResult } from "@/types";

interface CurrentConfigurationProps {
  version: string;
  /** ADR-013 Step 4 (07-Aug-2026): the pipeline's real, live active config --
   * `ImprovementResponse.current_config`, sourced from
   * `PipelineService.get_active_config()` (already normalized to canonical
   * key names server-side). Replaces the previous `extractConfig(pipeline)`
   * derivation, which hardcoded RETRIEVAL_DEFAULTS for 4 of 5 fields
   * regardless of the pipeline's actual config -- see ADR-013's Step 4 gap
   * analysis. `null` when the pipeline genuinely has no config_snapshot yet
   * (e.g. still mid-Configurator-wizard) -- rendered honestly as "Not
   * available" per field, never a fabricated default. */
  config: Record<string, unknown> | null;
  score: ScoreResult | null;
}

interface FieldSpec {
  key: string;
  label: string;
  tooltip: string;
  format?: (value: unknown) => string;
}

interface FieldGroup {
  title: string;
  fields: FieldSpec[];
}

const formatBoolean = (value: unknown): string => {
  if (typeof value !== "boolean") return "Not available";
  return value ? "Enabled" : "Disabled";
};

/**
 * Canonical field groups (ADR-013 §1) -- only Active fields with a real
 * runtime consumer are shown. Deprecated fields (dense_weight, hybrid_ratio
 * -- traced to the dead lib/wizard.ts, never real product surface) are not
 * rendered at all, not hidden-but-present.
 */
const FIELD_GROUPS: FieldGroup[] = [
  {
    title: "Chunking",
    fields: [
      { key: "chunk_strategy", label: "Strategy", tooltip: "How source documents are split into retrievable chunks." },
      { key: "chunk_size", label: "Chunk Size", tooltip: "Target size, in characters, of each chunk." },
      { key: "chunk_overlap", label: "Chunk Overlap", tooltip: "How much adjacent chunks overlap, to avoid losing context at boundaries." },
    ],
  },
  {
    title: "Retrieval",
    fields: [
      { key: "retrieval_mode", label: "Mode", tooltip: "Dense (vector-only) or hybrid (dense + keyword) retrieval." },
      { key: "retrieval_k", label: "Retrieval K", tooltip: "The number of top-ranked chunks retrieved and passed to the LLM for each question." },
      { key: "hyde_enabled", label: "HyDE", tooltip: "Whether Hypothetical Document Embeddings rewrite the query before retrieval.", format: formatBoolean },
      { key: "reranker_enabled", label: "Reranker", tooltip: "Whether a cross-encoder reranker reorders retrieved chunks by relevance before generation.", format: formatBoolean },
    ],
  },
  {
    title: "Generation",
    fields: [
      { key: "llm_provider", label: "LLM Provider", tooltip: "The preferred LLM provider for answer generation." },
      { key: "temperature", label: "Temperature", tooltip: "Sampling temperature for the generation LLM." },
      { key: "max_tokens", label: "Max Tokens", tooltip: "Maximum completion length for a generated answer." },
    ],
  },
  {
    title: "Embeddings",
    fields: [
      { key: "embedding_model", label: "Embedding Model", tooltip: "The model used to embed chunks and queries." },
    ],
  },
];

function formatValue(field: FieldSpec, value: unknown): string {
  if (value === undefined || value === null) return "Not available";
  if (field.format) return field.format(value);
  return String(value);
}

/**
 * §29.7 Current Configuration -- real, persisted pipeline values only.
 * Rewritten for ADR-013 Step 4: previously read a client-side
 * `extractConfig(pipeline)` derivation that hardcoded 4 of its 5 displayed
 * fields regardless of the pipeline's real config. Now renders directly
 * from the real backend `current_config` -- no client-side defaults, no
 * translation.
 */
export function CurrentConfiguration({ version, config, score }: CurrentConfigurationProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
        <Row label="Pipeline Version" value={`v${version}`} />
        {FIELD_GROUPS.flatMap((group) => [
          <GroupLabel key={group.title} label={group.title} />,
          ...group.fields.map((field) => (
            <Row
              key={field.key}
              label={field.label}
              tooltip={field.tooltip}
              value={formatValue(field, config?.[field.key])}
            />
          )),
        ])}
        <GroupLabel label="Evaluation" />
        <Row
          label="Unified Score"
          tooltip="Overall quality score combining retrieval and answer-generation metrics."
          value={score && score.unified_score !== null ? score.unified_score.toFixed(2) : "Not available"}
        />
        <Row
          label="Latency (p95)"
          value={score && score.latency_p95_ms !== null ? `${(score.latency_p95_ms / 1000).toFixed(1)} sec` : "Not available"}
        />
      </dl>
    </div>
  );
}

function GroupLabel({ label }: { label: string }) {
  return (
    <div className="col-span-2 mt-1 border-t border-border/60 pt-3 text-[11px] font-semibold uppercase tracking-wide text-text-3 first:mt-0 first:border-0 first:pt-0">
      {label}
    </div>
  );
}

function Row({ label, value, tooltip }: { label: string; value: string; tooltip?: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-text-3" title={tooltip}>
        {label}
        {tooltip && " ⓘ"}
      </dt>
      <dd className="mt-1 font-mono text-sm text-foreground">{value}</dd>
    </div>
  );
}
