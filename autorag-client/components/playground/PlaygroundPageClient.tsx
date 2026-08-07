"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Play, FlaskConical, Loader2, ArrowRight, Search } from "lucide-react";
import { apiClient } from "@/services/api-client";
import { usePipelines } from "@/hooks/use-pipelines";
import { pipelineDisplayName } from "@/lib/format";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { formatLatency } from "@/lib/format";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";
import { deriveRetrievalInsights } from "@/lib/retrieval-insights";
import { RetrievalPipeline } from "@/components/retrieval/RetrievalPipeline";
import { SearchResults } from "@/components/retrieval/SearchResults";
import type { RetrievalResult, QueryAnswerResult } from "@/types";

const RECENT_QUERIES_KEY = "autorag.playground.recentQueries";

function loadRecentQueries(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_QUERIES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveRecentQuery(query: string, current: string[]): string[] {
  const next = [query, ...current.filter((q) => q !== query)].slice(0, 5);
  try {
    window.localStorage.setItem(RECENT_QUERIES_KEY, JSON.stringify(next));
  } catch {
    // localStorage unavailable (private browsing, quota) -- non-critical.
  }
  return next;
}

/** Real retrieval strategy identifiers -> a friendlier display label. */
const STRATEGY_LABELS: Record<string, string> = {
  hybrid_rrf: "Hybrid Search (RRF)",
  dense: "Dense Search",
  bm25: "Keyword Search (BM25)",
};

/** Clean a source path/URI down to a readable document name. */
function sourceName(uri: string): string {
  const parts = uri.split(/[/\\]/);
  const raw = parts[parts.length - 1] || uri;
  return raw.replace(/\.[a-zA-Z0-9]+$/, "").replace(/[_-]+/g, " ");
}

/* Light theme (13-Jul-2026 contrast correction) -- was a dark-gradient card
   left over from the pre-ADR-008 dark shell, unreadable against the light
   canvas everywhere else in the app. */
const CARD: React.CSSProperties = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  padding: 20,
  boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 4px 12px rgba(16,24,40,0.035)",
};

/**
 * P0.7 follow-up (13-Jul-2026): the previous version cast the response
 * `as unknown as RawQueryResponse` and read `unified_score`/`faithfulness`/
 * `cost_usd`/`provider`/`answer` fields that no real backend route has ever
 * returned -- unified_score/faithfulness/cost/provider always silently
 * fell back to fabricated defaults (0, "N/A", "gemini-flash-3.5"). This used
 * the real POST /api/v1/retrieve response directly: retrieval-only, no
 * answer generation, no score.
 *
 * 26-Jul-2026: retrieval-only made this page functionally identical to the
 * Retrieval Explorer, with no real distinction (direct product review).
 * Now also calls the real GET /api/v1/query generation endpoint, so this
 * page genuinely tests the full pipeline (retrieve -> rerank -> generate) a
 * real end user would hit -- still honest: no unified_score/faithfulness
 * here either, since that requires a real Evaluator run, not this endpoint.
 */
export function PlaygroundPageClient() {
  const { pipelines, isLoading: pipelinesLoading } = usePipelines();
  const [query, setQuery] = useState("");
  const [pipelineId, setPipelineId] = useState("");
  const [topK, setTopK] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RetrievalResult | null>(null);
  // 26-Jul-2026: this page previously ran the exact same retrieval-only call
  // as the Retrieval Explorer, with no real distinction between the two
  // pages. Query Playground now also calls the real GET /api/v1/query
  // generation endpoint (retrieve -> rerank -> LLM answer, prompt-constrained
  // to the provided context) so it genuinely tests the full pipeline an end
  // user would experience, not just retrieval -- that's the actual
  // difference from the Retrieval Explorer. A generation failure doesn't
  // blank out the retrieval result that already succeeded.
  const [answer, setAnswer] = useState<QueryAnswerResult | null>(null);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [answerLoading, setAnswerLoading] = useState(false);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);

  useEffect(() => {
    setRecentQueries(loadRecentQueries());
  }, []);

  const insightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(deriveRetrievalInsights(result)),
    [result],
  );

  const handleRun = async () => {
    if (!query.trim() || !pipelineId.trim()) {
      setError("A query and a pipeline selection are both required.");
      return;
    }
    setLoading(true);
    setError(null);
    setAnswer(null);
    setAnswerError(null);
    try {
      const data = await apiClient.queryRetrieval({
        pipeline_id: pipelineId.trim(),
        query: query.trim(),
        top_k: topK,
      });
      setResult(data);
      setRecentQueries(saveRecentQuery(query.trim(), recentQueries));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed");
      setLoading(false);
      return;
    }
    setLoading(false);

    setAnswerLoading(true);
    try {
      const answerData = await apiClient.queryAnswer({ pipeline_id: pipelineId.trim(), query: query.trim() });
      setAnswer(answerData);
    } catch (err) {
      setAnswerError(err instanceof Error ? err.message : "Answer generation failed");
    } finally {
      setAnswerLoading(false);
    }
  };

  // Right-panel "Query Snapshot" -- like Retrieval Explorer, this is ad-hoc
  // testing with no real fleet-wide history endpoint, so metrics reflect the
  // single most recent test run rather than an invented aggregate.
  const heroMetrics: WorkspaceHeroMetric[] = result
    ? [
        { label: "Chunks Retrieved", value: result.retrieved_chunks.length },
        { label: "Search Time", value: formatLatency(result.total_latency_ms) },
        { label: "Recall@5", value: result.recall_at_5_measured && result.recall_at_5 !== null ? result.recall_at_5.toFixed(3) : "Not Measured" },
        { label: "Answer Generated", value: answerLoading ? "Generating…" : answer ? "Yes" : answerError ? "Failed" : "—" },
      ]
    : [
        { label: "Chunks Retrieved", value: "—" },
        { label: "Search Time", value: "—" },
        { label: "Recall@5", value: "—" },
        { label: "Answer Generated", value: "—" },
      ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      <WorkspaceHero
        category="Retrieval"
        title="Query Playground"
        description="Safely test end-to-end RAG responses before deploying your pipeline. Run queries, inspect retrieved context, and review answer quality without affecting production or the Unified Score gate."
        snapshotTitle="Query Snapshot"
        snapshotScope={result ? "Last query" : undefined}
        metrics={heroMetrics}
        snapshotFooter={result ? undefined : "Run a query below to see live results."}
      />

      {/* Sandbox status badges (Redesign Phase 4, 07-Aug-2026) -- replaces a
          single verbose sentence with the same information as compact,
          scannable chips per direct review. */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-700">
          <FlaskConical className="h-3 w-3" aria-hidden="true" />
          Sandbox
        </span>
        {["No Deployment", "No Unified Score", "No Production Changes"].map((label) => (
          <span key={label} className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-text-3">
            <span className="text-emerald-600" aria-hidden="true">✓</span>
            {label}
          </span>
        ))}
      </div>

      {/* Config panel */}
      <div style={CARD}>
        <h3 style={{ fontSize: 12, fontWeight: 700, color: "#FBBF24", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>
          Sandbox Configuration
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 180px 180px 180px auto", gap: 12, alignItems: "flex-end" }}>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "var(--text-3)", marginBottom: 6 }}>Test Query</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your question..."
              onKeyDown={(e) => e.key === "Enter" && handleRun()}
              style={{
                width: "100%", padding: "9px 12px",
                background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))",
                borderRadius: 8, color: "var(--text-1)", fontSize: 13,
              }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "var(--text-3)", marginBottom: 6 }}>Pipeline</label>
            <select
              value={pipelineId}
              onChange={(e) => setPipelineId(e.target.value)}
              disabled={pipelinesLoading}
              style={{
                width: "100%", padding: "9px 12px",
                background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))",
                borderRadius: 8, color: "var(--text-1)", fontSize: 13,
              }}
            >
              <option value="">
                {pipelinesLoading ? "Loading pipelines…" : pipelines.length === 0 ? "No pipelines" : "Select a pipeline…"}
              </option>
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {pipelineDisplayName(p)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "var(--text-3)", marginBottom: 6 }}>Top-K</label>
            <input
              type="number"
              min={1}
              max={20}
              value={topK}
              onChange={(e) => setTopK(parseInt(e.target.value, 10) || 5)}
              style={{
                width: "100%", padding: "9px 12px",
                background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))",
                borderRadius: 8, color: "var(--text-1)", fontSize: 13,
              }}
            />
          </div>
          <button
            onClick={handleRun}
            disabled={!query.trim() || loading}
            style={{
              padding: "9px 20px", borderRadius: 8,
              cursor: (query.trim() && !loading) ? "pointer" : "not-allowed",
              background: (query.trim() && !loading) ? "#5B5CE2" : "rgba(15,23,42,0.1)",
              border: "1px solid transparent",
              color: (query.trim() && !loading) ? "hsl(var(--card))" : "var(--text-3)",
              fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 7,
            }}
          >
            {loading
              ? <><Loader2 style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} /> Running</>
              : <><Play style={{ width: 13, height: 13 }} /> Run</>
            }
          </button>
        </div>
        {recentQueries.length > 0 && (
          <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, color: "var(--text-3)" }}>Recent:</span>
            {recentQueries.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuery(q)}
                title={q}
                style={{
                  maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  padding: "4px 10px", borderRadius: 999, fontSize: 11, color: "var(--text-2)",
                  background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))", cursor: "pointer",
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ padding: "10px 16px", borderRadius: 8, background: "rgba(244,63,94,0.12)", border: "1px solid #FECDCA", fontSize: 13, color: "#B42318" }}>
          {error}
        </div>
      )}

      {/* Answer — real generation via GET /api/v1/query. This is what
          actually distinguishes Query Playground from the Retrieval
          Explorer: it runs the full retrieve -> rerank -> generate pipeline
          a real end user would hit, not just retrieval. */}
      {(answerLoading || answer || answerError) && (
        <div style={CARD}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: "#FBBF24", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
            Answer
          </h3>
          {answerLoading && (
            <div style={{ fontSize: 13, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 8 }}>
              <Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> Generating answer…
            </div>
          )}
          {answerError && !answerLoading && (
            <div style={{ fontSize: 13, color: "#B42318" }}>{answerError}</div>
          )}
          {answer && !answerLoading && (
            <>
              <p style={{ fontSize: 14, color: "var(--text-1)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                {answer.answer}
              </p>

              {answer.latency_ms >= 3000 && (
                <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 8, background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.25)", fontSize: 12, color: "#B42318" }}>
                  ⚠ This query completed in {formatLatency(answer.latency_ms)}, exceeding the 3-second target.
                  {(() => {
                    const bottleneck = result ? [...result.stages].sort((a, b) => b.latency_ms - a.latency_ms)[0] : null;
                    return bottleneck && bottleneck.stage_name === "reranker"
                      ? " Most of this time is coming from the reranking stage."
                      : "";
                  })()}
                </div>
              )}

              <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid hsl(var(--border))", display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 10, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>Evidence</div>
                  <div style={{ fontSize: 13, color: "var(--text-1)" }}>
                    {answer.retrieval_count} supporting chunk{answer.retrieval_count === 1 ? "" : "s"}
                  </div>
                </div>

                {answer.citations.length > 0 && (
                  <div>
                    <div style={{ fontSize: 10, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>Sources</div>
                    {Array.from(
                      answer.citations.reduce((map, c) => {
                        const name = sourceName(c.source);
                        const existing = map.get(name) ?? [];
                        if (c.page !== null && !existing.includes(c.page)) existing.push(c.page);
                        map.set(name, existing);
                        return map;
                      }, new Map<string, number[]>()),
                    ).map(([source, pages]) => (
                      <div key={source} style={{ fontSize: 13, color: "var(--text-1)" }}>
                        {source}
                        {pages.length > 0 && (
                          <span style={{ color: "var(--text-3)" }}>
                            {" — "}
                            {pages.sort((a, b) => a - b).map((p) => `Page ${p}`).join(" · ")}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <div style={{ fontSize: 10, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>Generation Time</div>
                  <div style={{ fontSize: 13, color: "var(--text-1)" }}>{formatLatency(answer.latency_ms)}</div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Retrieval detail — real retrieval-only data from POST /api/v1/retrieve,
          shown alongside the generated answer above so users can inspect
          exactly what context produced it. */}
      {result ? (
        <>
          {/* AI Insights — reuses the exact same rule-based derivation as
              Retrieval Explorer (lib/retrieval-insights.ts), since this page's
              `result` is the same RetrievalResult shape. */}
          <AIInsightsCard provider={insightsProvider} sources={["Retrieval"]} />

          <div style={CARD}>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: "#FBBF24", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
              Performance
            </h3>
            <RetrievalPipeline stages={result.stages} />
          </div>

          <div style={CARD}>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: "#FBBF24", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
              Retrieved Context
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
              {[
                { label: "Chunks Retrieved", value: String(result.retrieved_chunks.length), color: "#3448C5" },
                { label: "Search Time", value: formatLatency(result.total_latency_ms), color: "#FBBF24" },
                {
                  label: "Recall@5",
                  value: result.recall_at_5_measured && result.recall_at_5 !== null
                    ? result.recall_at_5.toFixed(3)
                    : "Not Measured",
                  color: result.recall_at_5_measured ? "#10B981" : "var(--text-3)",
                },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ padding: "8px 10px", borderRadius: 6, background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))", textAlign: "center" }}>
                  <div style={{ fontSize: 9, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color }}>{value}</div>
                </div>
              ))}
            </div>

            {!result.recall_at_5_measured && (
              <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: -8, marginBottom: 16 }}>
                Recall@5 is only available for curated golden dataset evaluations — it isn&apos;t measured for ad hoc Playground queries like this one.
              </p>
            )}

            <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 12 }}>
              <span style={{ color: "var(--text-3)" }}>Retrieval Strategy:</span> {STRATEGY_LABELS[result.retrieval_strategy] ?? result.retrieval_strategy}
            </div>
          </div>

          <SearchResults chunks={result.retrieved_chunks} rawQuery={result.raw_query} />

          {/* Quick Actions */}
          <div style={{ ...CARD, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link
              href="/retrieve"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, color: "var(--text-2)", background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))", textDecoration: "none" }}
            >
              <Search style={{ width: 13, height: 13 }} aria-hidden />
              Open Retrieval Explorer
            </Link>
            <Link
              href={`/evaluation?pipeline_id=${pipelineId}&prefill_query=${encodeURIComponent(query)}`}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, color: "hsl(var(--card))", background: "#5B5CE2", border: "1px solid transparent", textDecoration: "none" }}
            >
              Run Full Evaluation
              <ArrowRight style={{ width: 13, height: 13 }} aria-hidden />
            </Link>
          </div>
        </>
      ) : !loading && (
        <div style={{ ...CARD, textAlign: "center", padding: 32 }}>
          {/* Workflow strip replaces the previous long paragraph (Redesign
              Phase 4, 07-Aug-2026) -- shows the real flow this page runs
              (retrieve -> answer -> optionally evaluate), not an aspirational
              step ("LLM Review") this page doesn't actually perform. */}
          <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-text-3">
            {["Question", "Retrieval", "Generated Answer", "Run Evaluation"].map((step, i, arr) => (
              <span key={step} className="flex items-center gap-1.5">
                <span className="rounded-full border border-border bg-accent/5 px-2.5 py-1">{step}</span>
                {i < arr.length - 1 && <ArrowRight className="h-3 w-3" aria-hidden="true" />}
              </span>
            ))}
          </div>
          <div style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 14 }}>
            Test retrieval and generation in a safe sandbox before running a formal evaluation.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
            {["What was the company's revenue in FY2025?", "Summarize the chairman's message.", "What are the major risk factors?"].map(
              (example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuery(example)}
                  style={{
                    padding: "6px 12px", borderRadius: 999, fontSize: 12, color: "var(--text-2)",
                    background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))", cursor: "pointer",
                  }}
                >
                  {example}
                </button>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
