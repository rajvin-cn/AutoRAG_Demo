"use client";

import { useState } from "react";
import { Play, FlaskConical, CheckCircle2, Clock, DollarSign, AlertTriangle } from "lucide-react";

const CARD: React.CSSProperties = {
  background: "linear-gradient(135deg, #0D1628 0%, #0A1020 100%)",
  border: "1px solid rgba(99,120,255,0.12)",
  borderRadius: 12,
  padding: 20,
};

const MOCK_RESULT = {
  query: "What is the Unified Score deployment gate threshold?",
  playground: {
    answer: "The Unified Score deployment gate requires a minimum score of 0.85 for autonomous deployment. Scores between 0.70 and 0.84 require HITL human approval. Scores below 0.70 trigger the Diagnoser + Improver loop.",
    unified_score: 0.891,
    faithfulness: 0.94,
    latency_ms: 1840,
    cost_usd: 0.0038,
    chunks_retrieved: 3,
    strategy: "semantic",
    provider: "gemini-flash-3.5",
  },
  production: {
    answer: "For deployment, a Unified Score of 0.85 or above is required for automatic promotion. Scores below this require manual review.",
    unified_score: 0.867,
    faithfulness: 0.91,
    latency_ms: 2210,
    cost_usd: 0.0044,
    chunks_retrieved: 4,
    strategy: "semantic",
    provider: "gemini-flash-3.5",
  },
};

export function PlaygroundPageClient() {
  const [query, setQuery] = useState("");
  const [chunking, setChunking] = useState("semantic");
  const [retrieval, setRetrieval] = useState("hybrid");
  const [ran, setRan] = useState(false);

  const handleRun = () => {
    if (query.trim()) setRan(true);
  };

  const PlaygroundCol = ({ title, data, color }: { title: string; data: typeof MOCK_RESULT.playground; color: string }) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color, textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: `2px solid ${color}30`, paddingBottom: 8 }}>
        {title}
      </div>

      {/* Score strip */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
        {[
          { label: "Unified Score", value: data.unified_score.toFixed(3), color: data.unified_score >= 0.85 ? "#10B981" : "#F59E0B" },
          { label: "Faithfulness",  value: data.faithfulness.toFixed(2),  color: data.faithfulness >= 0.5 ? "#10B981" : "#EF4444" },
          { label: "Latency",       value: `${(data.latency_ms/1000).toFixed(2)}s`, color: "#F59E0B" },
          { label: "Cost",          value: `$${data.cost_usd.toFixed(4)}`, color: "#A78BFA" },
        ].map(({ label, value, color: c }) => (
          <div key={label} style={{ padding: "8px 10px", borderRadius: 6, background: "rgba(99,120,255,0.05)", border: "1px solid rgba(99,120,255,0.10)", textAlign: "center" }}>
            <div style={{ fontSize: 9, color: "#4A6080", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: c }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Answer */}
      <div style={{ padding: 14, borderRadius: 8, background: "rgba(0,0,0,0.25)", border: "1px solid rgba(99,120,255,0.10)" }}>
        <div style={{ fontSize: 10, color: "#4A6080", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.04em" }}>Generated Answer</div>
        <p style={{ fontSize: 13, color: "#C0CEEA", margin: 0, lineHeight: 1.6 }}>{data.answer}</p>
      </div>

      {/* Meta */}
      <div style={{ fontSize: 11, color: "#4A6080", display: "flex", gap: 14, flexWrap: "wrap" }}>
        <span><span style={{ color: "#8899C4" }}>Chunks:</span> {data.chunks_retrieved}</span>
        <span><span style={{ color: "#8899C4" }}>Strategy:</span> {data.strategy}</span>
        <span><span style={{ color: "#8899C4" }}>Provider:</span> {data.provider}</span>
      </div>
    </div>
  );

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
        <div style={{ display: "grid", gridTemplateColumns: "1fr 200px 200px auto", gap: 12, alignItems: "flex-end" }}>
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
            disabled={!query.trim()}
            style={{
              padding: "9px 20px", borderRadius: 8, cursor: query.trim() ? "pointer" : "not-allowed",
              background: query.trim() ? "rgba(99,120,255,0.20)" : "rgba(99,120,255,0.06)",
              border: "1px solid rgba(99,120,255,0.30)",
              color: query.trim() ? "#93A8F4" : "#4A6080",
              fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 7,
            }}
          >
            <Play style={{ width: 13, height: 13 }} /> Run
          </button>
        </div>
      </div>

      {/* Side-by-side comparison */}
      {ran ? (
        <div style={CARD}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
            Side-by-Side Comparison
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <PlaygroundCol title="Playground Result" data={{ ...MOCK_RESULT.playground, strategy: chunking }} color="#F59E0B" />
            <PlaygroundCol title="Production Baseline" data={MOCK_RESULT.production} color="#10B981" />
          </div>

          {/* Delta */}
          <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 8, background: "rgba(99,120,255,0.04)", border: "1px solid rgba(99,120,255,0.12)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Delta</div>
            <div style={{ display: "flex", gap: 24, fontSize: 12 }}>
              {[
                { label: "Unified Score", delta: MOCK_RESULT.playground.unified_score - MOCK_RESULT.production.unified_score },
                { label: "Faithfulness",  delta: MOCK_RESULT.playground.faithfulness  - MOCK_RESULT.production.faithfulness },
                { label: "Latency",       delta: (MOCK_RESULT.playground.latency_ms   - MOCK_RESULT.production.latency_ms) / 1000 },
                { label: "Cost",          delta: MOCK_RESULT.playground.cost_usd      - MOCK_RESULT.production.cost_usd },
              ].map(({ label, delta }) => (
                <span key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: "#4A6080" }}>{label}:</span>
                  <span style={{ fontWeight: 700, color: delta > 0 ? "#10B981" : delta < 0 ? "#EF4444" : "#8899C4" }}>
                    {delta > 0 ? "+" : ""}{label === "Latency" ? `${delta.toFixed(2)}s` : label === "Cost" ? `$${delta.toFixed(4)}` : delta.toFixed(3)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ ...CARD, textAlign: "center", padding: 40 }}>
          <FlaskConical style={{ width: 32, height: 32, color: "#4A6080", margin: "0 auto 12px" }} />
          <div style={{ fontSize: 14, color: "#4A6080" }}>Enter a query and click Run to compare playground vs production</div>
        </div>
      )}
    </div>
  );
}
