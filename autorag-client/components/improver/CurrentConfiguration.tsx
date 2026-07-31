import { CONFIG_FIELDS, formatConfigValue } from "@/lib/variant";
import type { ConfigKey, PipelineConfig } from "@/lib/variant";
import type { ScoreResult } from "@/types";

interface CurrentConfigurationProps {
  version: string;
  config: PipelineConfig;
  score: ScoreResult | null;
}

const FIELD_TOOLTIPS: Record<ConfigKey, string> = {
  chunk_strategy: "How source documents are split into retrievable chunks (e.g. semantic, hierarchical, or fixed-size).",
  dense_weight: "How much weight dense (vector similarity) search carries versus keyword search in hybrid retrieval.",
  hybrid_ratio: "The blend ratio between dense and keyword (BM25) retrieval when combining results.",
  reranker_enabled: "Whether a cross-encoder reranker reorders retrieved chunks by relevance before generation.",
  retrieval_k: "The number of top-ranked chunks retrieved and passed to the LLM for each question.",
};

/**
 * §29.7 Current Configuration — real, persisted pipeline values only.
 * Embedding model / prompt template from the original spec are intentionally
 * omitted: the frozen Pipeline schema does not carry them, so showing them would
 * mean fabricating data (CLAUDE.md Rule 45 / Forbidden Pattern #2).
 */
export function CurrentConfiguration({ version, config, score }: CurrentConfigurationProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
        <Row label="Pipeline Version" value={`v${version}`} />
        {CONFIG_FIELDS.map((field) => (
          <Row
            key={field.key}
            label={field.label}
            tooltip={FIELD_TOOLTIPS[field.key]}
            value={formatConfigValue(field.key, config[field.key])}
          />
        ))}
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
