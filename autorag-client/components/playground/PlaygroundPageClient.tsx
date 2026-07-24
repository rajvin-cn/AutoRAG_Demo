"use client";

import { useState } from "react";
import { Play, FlaskConical, Loader2 } from "lucide-react";
import { apiClient } from "@/services/api-client";
import type { RetrievalResult } from "@/types";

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
 * fell back to fabricated defaults (0, "N/A", "gemini-flash-3.5"). This now
 * uses the real POST /api/v1/retrieve response directly: retrieval-only,
 * no answer generation, no score -- honest about what a retrieval sandbox
 * actually is.
 */
export function PlaygroundPageClient() {
  const [query, setQuery] = useState("");
  const [pipelineId, setPipelineId] = useState("");
  const [topK, setTopK] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RetrievalResult | null>(null);

  const handleRun = async () => {
    if (!query.trim() || !pipelineId.trim()) {
      setError("Both a query and a pipeline ID are required.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.queryRetrieval({
        pipeline_id: pipelineId.trim(),
        query: query.trim(),
        top_k: topK,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <header>
        {/* Was rgba(45,51,26,0.06) (near-white) on the light canvas -- effectively invisible
            after the light-theme migration (13-Jul-2026 readability fix). */}
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "var(--text-1)", marginBottom: 4 }}>Pipeline Playground</h1>
        <p style={{ fontSize: 13, color: "var(--text-3)" }}>
          Sandbox environment — test queries against your pipeline without affecting production.
          No Unified Score gate enforced.
        </p>
      </header>

      {/* Sandbox banner */}
      <div style={{
        padding: "10px 16px", borderRadius: 8,
        background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.20)",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <FlaskConical style={{ width: 14, height: 14, color: "#F59E0B", flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: "#F59E0B" }}>
          Sandbox mode — queries run against a dev pipeline snapshot and do not affect production data, deployments, or evaluation history.
        </span>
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
                background: "rgba(45,51,26,0.04)", border: "1px solid hsl(var(--border))",
                borderRadius: 8, color: "var(--text-1)", fontSize: 13,
              }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "var(--text-3)", marginBottom: 6 }}>Pipeline ID</label>
            <input
              value={pipelineId}
              onChange={(e) => setPipelineId(e.target.value)}
              placeholder="optional"
              style={{
                width: "100%", padding: "9px 12px",
                background: "rgba(45,51,26,0.04)", border: "1px solid hsl(var(--border))",
                borderRadius: 8, color: "var(--text-1)", fontSize: 13,
              }}
            />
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
                background: "rgba(45,51,26,0.04)", border: "1px solid hsl(var(--border))",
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
              background: (query.trim() && !loading) ? "#5B5CE2" : "rgba(45,51,26,0.1)",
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
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ padding: "10px 16px", borderRadius: 8, background: "rgba(244,63,94,0.12)", border: "1px solid #FECDCA", fontSize: 13, color: "#B42318" }}>
          {error}
        </div>
      )}

      {/* Result — real retrieval-only data (POST /api/v1/retrieve never
          generates an answer or a score; that's /query + /evaluate's job). */}
      {result ? (
        <div style={CARD}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: "#FBBF24", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
            Retrieval Result
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
            {[
              { label: "Chunks Retrieved", value: String(result.retrieved_chunks.length), color: "#3448C5" },
              { label: "Latency", value: `${result.total_latency_ms}ms`, color: "#FBBF24" },
              {
                label: "Recall@5",
                value: result.recall_at_5_measured && result.recall_at_5 !== null
                  ? result.recall_at_5.toFixed(3)
                  : "NOT_COLLECTED",
                color: result.recall_at_5_measured ? "#10B981" : "var(--text-3)",
              },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ padding: "8px 10px", borderRadius: 6, background: "rgba(45,51,26,0.04)", border: "1px solid hsl(var(--border))", textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Top chunk preview */}
          {result.retrieved_chunks[0] && (
            <div style={{ padding: 14, borderRadius: 8, background: "rgba(45,51,26,0.04)", border: "1px solid hsl(var(--border))", marginBottom: 12 }}>
              <div style={{ fontSize: 10, color: "var(--text-3)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Top Chunk (rank 1{result.retrieved_chunks[0].rerank_score !== null ? `, rerank score ${result.retrieved_chunks[0].rerank_score.toFixed(3)}` : ""})
              </div>
              <p style={{ fontSize: 13, color: "var(--text-1)", margin: 0, lineHeight: 1.6 }}>
                {result.retrieved_chunks[0].preview}
              </p>
            </div>
          )}

          <div style={{ fontSize: 11, color: "var(--text-3)", display: "flex", gap: 14, flexWrap: "wrap" }}>
            <span><span style={{ color: "var(--text-3)" }}>Strategy:</span> {result.retrieval_strategy}</span>
          </div>
        </div>
      ) : !loading && (
        <div style={{ ...CARD, textAlign: "center", padding: 40 }}>
          <FlaskConical style={{ width: 32, height: 32, color: "var(--text-3)", margin: "0 auto 12px" }} />
          <div style={{ fontSize: 14, color: "var(--text-3)" }}>Enter a query and click Run to test your pipeline</div>
        </div>
      )}
    </div>
  );
}
