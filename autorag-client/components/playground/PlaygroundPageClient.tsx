"use client";

import { useState } from "react";
import { Play, FlaskConical, Loader2 } from "lucide-react";
import { apiClient } from "@/services/api-client";

const CARD: React.CSSProperties = {
  background: "linear-gradient(135deg, #0D1628 0%, #0A1020 100%)",
  border: "1px solid rgba(99,120,255,0.12)",
  borderRadius: 12,
  padding: 20,
};

interface RunResult {
  answer: string;
  unified_score: number | null;
  faithfulness: number | null;
  latency_ms: number;
  cost_usd: number;
  chunks_retrieved: number;
  strategy: string;
  provider: string;
}

export function PlaygroundPageClient() {
  const [query, setQuery] = useState("");
  const [pipelineId, setPipelineId] = useState("");
  const [chunking, setChunking] = useState("semantic");
  const [retrieval, setRetrieval] = useState("hybrid");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);

  const handleRun = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.queryRetrieval(query.trim(), pipelineId.trim() || "default");
      setResult({
        answer: (data as any).answer ?? data.chunks?.[0]?.text ?? "(no answer returned)",
        unified_score: (data as any).unified_score ?? null,
        faithfulness: (data as any).faithfulness ?? null,
        latency_ms: data.metrics?.total_latency_ms ?? 0,
        cost_usd: (data as any).cost_usd ?? 0,
        chunks_retrieved: data.chunks?.length ?? 0,
        strategy: chunking,
        provider: (data as any).provider ?? "gemini-flash-3.5",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <header>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#F1F5F9", marginBottom: 4 }}>Pipeline Playground</h1>
        <p style={{ fontSize: 13, color: "#8899C4" }}>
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
        <h3 style={{ fontSize: 12, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>
          Sandbox Configuration
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 180px 180px 180px auto", gap: 12, alignItems: "flex-end" }}>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "#8899C4", marginBottom: 6 }}>Test Query</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your question..."
              onKeyDown={(e) => e.key === "Enter" && handleRun()}
              style={{
                width: "100%", padding: "9px 12px",
                background: "rgba(0,0,0,0.3)", border: "1px solid rgba(99,120,255,0.20)",
                borderRadius: 8, color: "#C0CEEA", fontSize: 13,
              }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "#8899C4", marginBottom: 6 }}>Pipeline ID</label>
            <input
              value={pipelineId}
              onChange={(e) => setPipelineId(e.target.value)}
              placeholder="optional"
              style={{
                width: "100%", padding: "9px 12px",
                background: "rgba(0,0,0,0.3)", border: "1px solid rgba(99,120,255,0.20)",
                borderRadius: 8, color: "#C0CEEA", fontSize: 13,
              }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "#8899C4", marginBottom: 6 }}>Chunking Strategy</label>
            <select
              value={chunking}
              onChange={(e) => setChunking(e.target.value)}
              style={{
                width: "100%", padding: "9px 10px",
                background: "#0D1628", border: "1px solid rgba(99,120,255,0.20)",
                borderRadius: 8, color: "#C0CEEA", fontSize: 12,
              }}
            >
              <option value="semantic">Semantic</option>
              <option value="hierarchical">Hierarchical</option>
              <option value="late">Late (token-level)</option>
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, color: "#8899C4", marginBottom: 6 }}>Retrieval Mode</label>
            <select
              value={retrieval}
              onChange={(e) => setRetrieval(e.target.value)}
              style={{
                width: "100%", padding: "9px 10px",
                background: "#0D1628", border: "1px solid rgba(99,120,255,0.20)",
                borderRadius: 8, color: "#C0CEEA", fontSize: 12,
              }}
            >
              <option value="dense">Dense only</option>
              <option value="hybrid">Hybrid (Dense+BM25)</option>
              <option value="reranked">Hybrid + Rerank</option>
              <option value="hyde">Hybrid + HyDE</option>
            </select>
          </div>
          <button
            onClick={handleRun}
            disabled={!query.trim() || loading}
            style={{
              padding: "9px 20px", borderRadius: 8,
              cursor: (query.trim() && !loading) ? "pointer" : "not-allowed",
              background: (query.trim() && !loading) ? "rgba(99,120,255,0.20)" : "rgba(99,120,255,0.06)",
              border: "1px solid rgba(99,120,255,0.30)",
              color: (query.trim() && !loading) ? "#93A8F4" : "#4A6080",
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
        <div style={{ padding: "10px 16px", borderRadius: 8, background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.20)", fontSize: 13, color: "#F87171" }}>
          {error}
        </div>
      )}

      {/* Result */}
      {result ? (
        <div style={CARD}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
            Query Result
          </h3>

          {/* Score strip */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 16 }}>
            {[
              { label: "Unified Score", value: result.unified_score != null ? result.unified_score.toFixed(3) : "N/A", color: result.unified_score != null && result.unified_score >= 0.85 ? "#10B981" : "#F59E0B" },
              { label: "Faithfulness",  value: result.faithfulness  != null ? result.faithfulness.toFixed(2)  : "N/A", color: result.faithfulness  != null && result.faithfulness  >= 0.5  ? "#10B981" : "#EF4444" },
              { label: "Latency",       value: `${(result.latency_ms / 1000).toFixed(2)}s`,                            color: "#F59E0B" },
              { label: "Cost",          value: `$${result.cost_usd.toFixed(4)}`,                                        color: "#A78BFA" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ padding: "8px 10px", borderRadius: 6, background: "rgba(99,120,255,0.05)", border: "1px solid rgba(99,120,255,0.10)", textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "#4A6080", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Answer */}
          <div style={{ padding: 14, borderRadius: 8, background: "rgba(0,0,0,0.25)", border: "1px solid rgba(99,120,255,0.10)", marginBottom: 12 }}>
            <div style={{ fontSize: 10, color: "#4A6080", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.04em" }}>Generated Answer</div>
            <p style={{ fontSize: 13, color: "#C0CEEA", margin: 0, lineHeight: 1.6 }}>{result.answer}</p>
          </div>

          <div style={{ fontSize: 11, color: "#4A6080", display: "flex", gap: 14, flexWrap: "wrap" }}>
            <span><span style={{ color: "#8899C4" }}>Chunks:</span> {result.chunks_retrieved}</span>
            <span><span style={{ color: "#8899C4" }}>Strategy:</span> {result.strategy}</span>
            <span><span style={{ color: "#8899C4" }}>Provider:</span> {result.provider}</span>
          </div>
        </div>
      ) : !loading && (
        <div style={{ ...CARD, textAlign: "center", padding: 40 }}>
          <FlaskConical style={{ width: 32, height: 32, color: "#4A6080", margin: "0 auto 12px" }} />
          <div style={{ fontSize: 14, color: "#4A6080" }}>Enter a query and click Run to test your pipeline</div>
        </div>
      )}
    </div>
  );
}
