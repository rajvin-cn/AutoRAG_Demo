"use client";

import type { ScoreResult } from "@/types";

interface EvaluationEngineCardProps {
  score: ScoreResult;
  /** Real pipeline.embedding_model (ADR-012 follow-up, 06-Aug-2026) --
   * fetched separately by the caller since ScoreResult carries no
   * pipeline-level fields. Null while loading or if the fetch failed;
   * rendered as "Not available" rather than a guess either way. */
  embeddingModel?: string | null;
}

/**
 * ADR-012 (03-Aug-2026): "Evaluation Engine" observability panel -- shows
 * which real model generated the answer vs. which real model judged it.
 * Before this ADR, only the Generation provider was ever captured
 * (score.llm_provider_used); the RAGAS judge silently shared the same
 * provider chain with zero visibility into which provider actually ran.
 *
 * Every value here comes from runtime execution (score.llm_provider_used,
 * score.ragas_metrics.judge_*), never from static configuration or a
 * hardcoded label -- a pre-ADR-012 historical run has no judge_provider key
 * at all, and this component must render that honestly, not fabricate one.
 */
export function EvaluationEngineCard({ score, embeddingModel = null }: EvaluationEngineCardProps) {
  const judgeProvider = asString(score.ragas_metrics.judge_provider);
  const judgeModel = asString(score.ragas_metrics.judge_model);
  const judgeCalls = asNumber(score.ragas_metrics.judge_total_calls);
  const judgeFallbackUsed = score.ragas_metrics.judge_fallback_used === true;
  const judgeChain = Array.isArray(score.ragas_metrics.judge_provider_chain)
    ? (score.ragas_metrics.judge_provider_chain as unknown[]).filter(
        (v): v is string => typeof v === "string",
      )
    : null;

  const [generationProvider, generationModel] = splitProviderLabel(score.llm_provider_used);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <EngineRow
        title="Generation"
        provider={generationProvider}
        model={generationModel}
        footnote={null}
      />
      <EngineRow
        title="LLM Judge"
        provider={judgeProvider}
        model={judgeModel}
        footnote={
          judgeProvider === null
            ? "Not captured for this run — evaluated before ADR-012 shipped judge tracking."
            : judgeFallbackUsed
              ? `Failover occurred mid-run (chain: ${judgeChain?.join(" → ") ?? "unknown"})`
              : judgeCalls !== null
                ? `${judgeCalls} judge call${judgeCalls === 1 ? "" : "s"} this run`
                : null
        }
      />
      <EngineRow
        title="Embedding"
        provider={null}
        model={embeddingModel ?? "Not available"}
        footnote={embeddingModel ? null : "Could not load this pipeline's embedding config."}
      />
      <EngineRow
        title="Reranker"
        provider={null}
        model="Not available"
        footnote="Reranker choice (Cohere vs. local BGE fallback) is decided per-call by API key availability — it is not a stored pipeline setting, so there is nothing to fetch here."
      />
      <div className="rounded-lg border border-border bg-accent/5 p-4 sm:col-span-2">
        <p className="text-xs font-medium uppercase tracking-wide text-text-3">
          Evaluation Framework
        </p>
        <p className="mt-1 text-lg font-bold text-foreground">RAGAS</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────────────────────────────────────

interface EngineRowProps {
  title: string;
  provider: string | null;
  model: string | null;
  footnote: string | null;
}

function EngineRow({ title, provider, model, footnote }: EngineRowProps) {
  return (
    <div className="rounded-lg border border-border bg-accent/5 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-text-3">{title}</p>
      <p className="mt-1 text-lg font-bold text-foreground">{model ?? "Not available"}</p>
      {provider && (
        <p className="mt-0.5 text-xs text-text-3">Provider: {provider}</p>
      )}
      {footnote && <p className="mt-1 text-xs text-text-3">{footnote}</p>}
    </div>
  );
}

/** Splits "openrouter:meta-llama/llama-3.3-70b-instruct" -> ["openrouter", "meta-llama/..."],
 * or a bare EURI alias like "gemini-flash-3.5" -> ["EURI", "gemini-flash-3.5"] -- mirrors
 * ragas_service.py's _split_provider_label() convention on the backend. */
function splitProviderLabel(label: string | null): [string | null, string | null] {
  if (!label) return [null, null];
  if (label.includes(":")) {
    const idx = label.indexOf(":");
    return [label.slice(0, idx), label.slice(idx + 1)];
  }
  return ["EURI", label];
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}
