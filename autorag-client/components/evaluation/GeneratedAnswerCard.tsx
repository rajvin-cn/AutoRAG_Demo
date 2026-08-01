"use client";

/**
 * Generated Answer card (EPIC-02, 02-Aug-2026) — shows the exact LLM answer an
 * evaluation run produced, above the score breakdown. Verified gap: the backend
 * (GET /api/v1/score/{run_id}) already returns `generated_answer` and
 * `retrieved_context_preview` on every ScoreResult, but no component in the
 * single ad-hoc evaluation view ever rendered them (only
 * ResultDetailDrawer.tsx's Golden Dataset drill-down and PromptStudioPageClient.tsx
 * did). Without this, users could see metrics like Faithfulness without ever
 * seeing the answer those metrics describe.
 */

import { useState } from "react";
import { Copy, Check } from "lucide-react";

import type { RetrievedContextPreviewChunk, ScoreResult } from "@/types";

interface GeneratedAnswerCardProps {
  question: string | null;
  score: ScoreResult;
}

export function GeneratedAnswerCard({ question, score }: GeneratedAnswerCardProps) {
  const [copied, setCopied] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);

  const answer = score.generated_answer ?? null;
  const context = score.retrieved_context_preview ?? null;

  if (!answer) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(answer ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access denied (e.g. insecure context) -- non-critical, no error UI needed.
    }
  }

  return (
    <section aria-labelledby="generated-answer-heading" className="panel-card space-y-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="generated-answer-heading" className="eyebrow">Generated Answer</h2>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-text-2 hover:bg-accent/5"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {question && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-text-3">Question</p>
          <p className="mt-1 text-sm text-foreground">{question}</p>
        </div>
      )}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-text-3">Generated Answer</p>
          {score.llm_provider_used && (
            <p className="text-[11px] text-text-3">Generated using {score.llm_provider_used}</p>
          )}
        </div>
        <p className="mt-1 whitespace-pre-wrap rounded-lg border border-border bg-accent/5 px-3 py-2.5 text-sm text-foreground">
          {answer}
        </p>
      </div>

      {context && context.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-text-3">Sources Used</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {Array.from(
              new Set(
                context
                  .filter((c) => c.page_number !== null)
                  .map((c) => c.page_number as number),
              ),
            )
              .sort((a, b) => a - b)
              .map((page) => (
                <span
                  key={page}
                  className="rounded-full border border-border bg-card px-2 py-0.5 text-[11px] text-text-2"
                >
                  Page {page}
                </span>
              ))}
          </div>
        </div>
      )}

      {context && context.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setContextOpen((v) => !v)}
            className="text-[11px] font-semibold uppercase tracking-wide text-text-3 hover:text-foreground"
            aria-expanded={contextOpen}
          >
            {contextOpen ? "Hide" : "Show"} Retrieved Context ({context.length} chunk{context.length === 1 ? "" : "s"})
          </button>
          {contextOpen && (
            <div className="mt-2 space-y-2">
              {context.map((chunk: RetrievedContextPreviewChunk) => (
                <div
                  key={`${chunk.chunk_id ?? "chunk"}-${chunk.rank}`}
                  className="rounded-lg border border-border bg-card px-3 py-2 text-xs"
                >
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] text-text-3">
                    <span className="font-semibold text-foreground">#{chunk.rank}</span>
                    {chunk.retrieval_score !== null && <span>Retrieval {chunk.retrieval_score.toFixed(3)}</span>}
                    {chunk.rerank_score !== null && <span>Rerank {chunk.rerank_score.toFixed(3)}</span>}
                    {chunk.page_number !== null && <span>Page {chunk.page_number}</span>}
                    {chunk.chunk_strategy && <span>{chunk.chunk_strategy}</span>}
                  </div>
                  <p className="text-text-2">{chunk.preview}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-4 border-t border-border pt-3 text-[11px] text-text-3">
        <span>
          <span className="font-semibold text-text-2">Model:</span>{" "}
          {score.llm_provider_used ?? "Unknown"}
        </span>
        <span>
          <span className="font-semibold text-text-2">Tokens:</span>{" "}
          {score.total_tokens !== null ? score.total_tokens.toLocaleString() : "Not available"}
        </span>
        <span>
          <span className="font-semibold text-text-2">Cost:</span>{" "}
          {score.cost_per_query_usd !== null ? `$${score.cost_per_query_usd.toFixed(5)}` : "Not available"}
        </span>
      </div>
    </section>
  );
}
