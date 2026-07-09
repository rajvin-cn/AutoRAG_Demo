"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, AlertCircle, Clock, DollarSign, Hash, ChevronDown, ChevronUp } from "lucide-react";

const CARD: React.CSSProperties = {
  background: "linear-gradient(135deg, #0D1628 0%, #0A1020 100%)",
  border: "1px solid rgba(99,120,255,0.12)",
  borderRadius: 12,
  padding: 20,
};

const AGENT_META: Record<string, { label: string; color: string; num: number }> = {
  "ingestion":      { label: "Ingestion",      color: "#3B82F6", num: 1 },
  "query-rewriter": { label: "Query Rewriter",  color: "#8B5CF6", num: 2 },
  "builder":        { label: "Builder",         color: "#2563EB", num: 3 },
  "compressor":     { label: "Compressor",      color: "#0EA5E9", num: 4 },
  "evaluator":      { label: "Evaluator",       color: "#F59E0B", num: 5 },
  "observer":       { label: "Observer",        color: "#10B981", num: 6 },
  "diagnoser":      { label: "Diagnoser",       color: "#F59E0B", num: 7 },
  "improver":       { label: "Improver",        color: "#A855F7", num: 8 },
  "deployer":       { label: "Deployer",        color: "#10B981", num: 9 },
};

function genRuns(agentId: string) {
  const baseLatency = {
    "ingestion": 3200, "query-rewriter": 220, "builder": 1800, "compressor": 100,
    "evaluator": 2100, "observer": 80, "diagnoser": 1600, "improver": 3100, "deployer": 8200,
  }[agentId] ?? 500;

  return Array.from({ length: 8 }, (_, i) => ({
    id: `run-${8 - i}`,
    timestamp: new Date(Date.now() - i * 3_600_000 * 6).toISOString().slice(0, 16).replace("T", " "),
    status: i === 2 ? "error" : i === 5 ? "retry" : "success",
    latency_ms: Math.round(baseLatency + (Math.random() - 0.5) * baseLatency * 0.2),
    cost_usd: Math.round(agentId === "observer" ? 0 : (0.001 + Math.random() * 0.005) * 10000) / 10000,
    prompt_tokens: Math.round(800 + Math.random() * 400),
    completion_tokens: Math.round(200 + Math.random() * 150),
    provider: i === 6 ? "kimi-k2.6" : "gemini-flash-3.5",
    retry_count: i === 5 ? 1 : 0,
    x_trace_id: `018f${Math.random().toString(16).slice(2, 14)}`,
    failure_type: i === 2 ? "F-01" : null,
  }));
}

interface Props { agentId: string; }

export function AgentDetailPageClient({ agentId }: Props) {
  const meta = AGENT_META[agentId] ?? { label: agentId, color: "#60A5FA", num: 0 };
  const runs = genRuns(agentId);
  const [expandedRun, setExpandedRun] = useState<string | null>(null);

  const successCount = runs.filter(r => r.status === "success").length;
  const avgLatency = Math.round(runs.reduce((s, r) => s + r.latency_ms, 0) / runs.length);
  const totalCost = runs.reduce((s, r) => s + r.cost_usd, 0);
  const avgTokens = Math.round(runs.reduce((s, r) => s + r.prompt_tokens + r.completion_tokens, 0) / runs.length);

  const statusIcon = (status: string) => {
    if (status === "success") return <CheckCircle2 style={{ width: 14, height: 14, color: "#10B981" }} />;
    if (status === "error")   return <XCircle style={{ width: 14, height: 14, color: "#EF4444" }} />;
    return <AlertCircle style={{ width: 14, height: 14, color: "#F59E0B" }} />;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <header style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: `${meta.color}18`, border: `1px solid ${meta.color}40`,
          fontSize: 16, fontWeight: 800, color: meta.color,
        }}>{meta.num}</div>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#F1F5F9", marginBottom: 2 }}>
            {meta.label} Agent
          </h1>
          <p style={{ fontSize: 13, color: "#8899C4" }}>
            Execution history, I/O viewer, token usage, and cost breakdown from execution_trace
          </p>
        </div>
      </header>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
        {[
          { label: "Success Rate",    value: `${Math.round((successCount / runs.length) * 100)}%`, color: "#10B981" },
          { label: "Avg Latency",     value: avgLatency >= 1000 ? `${(avgLatency/1000).toFixed(2)}s` : `${avgLatency}ms`, color: "#F59E0B" },
          { label: "Total Cost (8R)", value: `$${totalCost.toFixed(4)}`, color: "#A78BFA" },
          { label: "Avg Tokens/Run",  value: String(avgTokens), color: "#60A5FA" },
          { label: "Total Runs Shown",value: String(runs.length), color: "#8899C4" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ ...CARD, padding: 14 }}>
            <div style={{ fontSize: 10, color: "#4A6080", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Run History Table */}
      <div style={CARD}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
          Run History
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(99,120,255,0.15)" }}>
                {["Run ID", "Timestamp", "Status", "Latency", "Cost", "Prompt T.", "Completion T.", "Provider", "x_trace_id", ""].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "6px 10px", color: "#4A6080", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {runs.map(r => (
                <>
                  <tr
                    key={r.id}
                    onClick={() => setExpandedRun(expandedRun === r.id ? null : r.id)}
                    style={{
                      borderBottom: "1px solid rgba(99,120,255,0.06)",
                      cursor: "pointer",
                      background: expandedRun === r.id ? "rgba(99,120,255,0.04)" : "transparent",
                    }}
                  >
                    <td style={{ padding: "8px 10px", color: "#60A5FA", fontFamily: "monospace" }}>{r.id}</td>
                    <td style={{ padding: "8px 10px", color: "#8899C4", whiteSpace: "nowrap" }}>{r.timestamp}</td>
                    <td style={{ padding: "8px 10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        {statusIcon(r.status)}
                        <span style={{ color: r.status === "success" ? "#10B981" : r.status === "error" ? "#EF4444" : "#F59E0B" }}>
                          {r.status}{r.retry_count > 0 ? ` (retry)` : ""}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: "8px 10px", color: "#F59E0B", fontVariantNumeric: "tabular-nums" }}>
                      {r.latency_ms >= 1000 ? `${(r.latency_ms/1000).toFixed(2)}s` : `${r.latency_ms}ms`}
                    </td>
                    <td style={{ padding: "8px 10px", color: "#10B981", fontVariantNumeric: "tabular-nums" }}>${r.cost_usd.toFixed(4)}</td>
                    <td style={{ padding: "8px 10px", color: "#C0CEEA", fontVariantNumeric: "tabular-nums" }}>{r.prompt_tokens}</td>
                    <td style={{ padding: "8px 10px", color: "#C0CEEA", fontVariantNumeric: "tabular-nums" }}>{r.completion_tokens}</td>
                    <td style={{ padding: "8px 10px", color: "#8899C4" }}>{r.provider}</td>
                    <td style={{ padding: "8px 10px", color: "#4A6080", fontFamily: "monospace", fontSize: 10 }}>{r.x_trace_id.slice(0, 16)}…</td>
                    <td style={{ padding: "8px 10px", color: "#4A6080" }}>
                      {expandedRun === r.id ? <ChevronUp style={{ width: 13, height: 13 }} /> : <ChevronDown style={{ width: 13, height: 13 }} />}
                    </td>
                  </tr>
                  {expandedRun === r.id && (
                    <tr key={`${r.id}-detail`}>
                      <td colSpan={10} style={{ padding: "0 10px 12px 10px", background: "rgba(99,120,255,0.03)" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, paddingTop: 12 }}>
                          <div style={{ borderRadius: 8, border: "1px solid rgba(99,120,255,0.10)", padding: 12, background: "rgba(0,0,0,0.2)" }}>
                            <div style={{ fontSize: 10, color: "#4A6080", marginBottom: 6, fontWeight: 600, textTransform: "uppercase" }}>Input (masked)</div>
                            <pre style={{ fontSize: 11, color: "#8899C4", margin: 0, fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
{`{
  "x_trace_id": "${r.x_trace_id}",
  "original_query": "[PII-MASKED]",
  "pipeline_id": "pipe-0042",
  "retry_count": ${r.retry_count}
}`}
                            </pre>
                          </div>
                          <div style={{ borderRadius: 8, border: "1px solid rgba(99,120,255,0.10)", padding: 12, background: "rgba(0,0,0,0.2)" }}>
                            <div style={{ fontSize: 10, color: "#4A6080", marginBottom: 6, fontWeight: 600, textTransform: "uppercase" }}>
                              Output {r.failure_type ? `— ${r.failure_type}` : ""}
                            </div>
                            <pre style={{ fontSize: 11, color: r.status === "error" ? "#EF444488" : "#8899C4", margin: 0, fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
{r.status === "error"
  ? `{
  "status": "error",
  "failure_type": "${r.failure_type}",
  "message": "Retrieval returned 0 chunks",
  "x_trace_id": "${r.x_trace_id}"
}`
  : `{
  "status": "success",
  "latency_ms": ${r.latency_ms},
  "cost_usd": ${r.cost_usd},
  "provider": "${r.provider}",
  "prompt_tokens": ${r.prompt_tokens},
  "completion_tokens": ${r.completion_tokens}
}`}
                            </pre>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cost breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={CARD}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
            Provider Split
          </h3>
          {[
            { provider: "gemini-flash-3.5", count: runs.filter(r => r.provider === "gemini-flash-3.5").length, color: "#4285F4" },
            { provider: "kimi-k2.6",        count: runs.filter(r => r.provider === "kimi-k2.6").length,        color: "#A855F7" },
          ].map(({ provider, count, color }) => (
            <div key={provider} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: "#8899C4", flex: 1 }}>{provider}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color }}>{count} runs</span>
            </div>
          ))}
        </div>
        <div style={CARD}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
            Token Distribution
          </h3>
          {runs.slice(0, 4).map(r => {
            const total = r.prompt_tokens + r.completion_tokens;
            const pct = Math.round((r.prompt_tokens / total) * 100);
            return (
              <div key={r.id} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#4A6080", marginBottom: 3 }}>
                  <span>{r.id}</span>
                  <span>{total} total</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: "rgba(99,120,255,0.15)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, #3B82F6, #60A5FA)`, borderRadius: 3 }} />
                </div>
              </div>
            );
          })}
          <div style={{ fontSize: 10, color: "#4A6080", marginTop: 4 }}>
            <span style={{ color: "#3B82F6" }}>■</span> Prompt &nbsp;&nbsp;
            <span style={{ color: "#A855F7" }}>■</span> Completion
          </div>
        </div>
      </div>
    </div>
  );
}
