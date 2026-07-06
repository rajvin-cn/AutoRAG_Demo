"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const AGENTS = [
  { n: 1, name: "Ingestion",   role: "Parse · PII Mask · Chunk",      color: "#06B6D4", icon: "📥", detail: "Parses PDFs, DOCX, HTML. Runs Custom PII masking. Applies Semantic + Hierarchical chunking." },
  { n: 2, name: "Rewriter",    role: "Query Clarification",            color: "#7C3AED", icon: "✏️", detail: "Uses Gemini Flash to rewrite ambiguous queries. Improves retrieval precision." },
  { n: 3, name: "Builder",     role: "Embed · Index",                  color: "#2563EB", icon: "🔨", detail: "Generates Gemini Embedding-2 vectors. Indexes into Supabase pgvector tables." },
  { n: 4, name: "Compressor",  role: "Context Window Trim",            color: "#3B82F6", icon: "🗜️", detail: "Reduces retrieved context to fit token budget using cross-encoder scoring." },
  { n: 5, name: "Evaluator",   role: "Unified Score · RAGAS",          color: "#10B981", icon: "📊", detail: "Computes Recall, Quality, Faithfulness. Gate: ≥0.85 auto-deploy · 0.70-0.84 HITL · <0.70 retry." },
  { n: 6, name: "Observer",    role: "Latency · Cost · Quality",       color: "#38BDF8", icon: "👁️", detail: "Watches p95 latency, cost per query, and Unified Score drift in production." },
  { n: 7, name: "Diagnoser",   role: "Root Cause Classification",      color: "#F59E0B", icon: "🔍", detail: "Classifies failures: F-01 Retrieval · F-02 Hallucination · F-03 Latency · F-04 Cost · F-05 Injection." },
  { n: 8, name: "Improver",    role: "Hyperparameter Variants",        color: "#8B5CF6", icon: "⚡", detail: "Generates 3 variant configs. Runs CostGuardrail + TokenGuardrail before executing." },
  { n: 9, name: "Deployer",    role: "Blue/Green ECS Fargate",         color: "#10B981", icon: "🚀", detail: "Promotes Green task on Unified Score ≥0.85. Auto-rollback if error rate >1% in 10-min canary." },
];

const SCORE_STATES = [
  { range: "≥ 0.85", label: "Auto-Deploy Eligible", color: "#10B981", bg: "rgba(16,185,129,0.12)" },
  { range: "0.70 – 0.84", label: "HITL Approval Required", color: "#F59E0B", bg: "rgba(245,158,11,0.12)" },
  { range: "< 0.70", label: "Improve Loop Triggered", color: "#EF4444", bg: "rgba(239,68,68,0.12)" },
];

export function WorkflowView() {
  const [activeAgent, setActiveAgent] = useState<number | null>(null);
  const [pulseIdx, setPulseIdx] = useState(0);

  /* cycle through agents to animate a "running" state */
  useEffect(() => {
    const id = setInterval(() => {
      setPulseIdx((i) => (i + 1) % 9);
    }, 900);
    return () => clearInterval(id);
  }, []);

  const selected = activeAgent != null ? AGENTS[activeAgent - 1] : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* ─── Page header ──────────────────────────────── */}
      <div style={{
        borderRadius: 16,
        background: "linear-gradient(135deg, #050816, #0A1226 60%, #0d1330)",
        border: "1px solid rgba(37,99,235,0.14)",
        padding: "28px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "relative", overflow: "hidden",
      }}>
        {/* animated top glow */}
        <div style={{
          position: "absolute", top: 0, left: "5%", right: "5%", height: 2,
          background: "linear-gradient(90deg, transparent, #2563EB, #7C3AED, #06B6D4, transparent)",
          animation: "glowSlide 4s linear infinite",
          backgroundSize: "200% 100%",
        }} />
        <style>{`
          @keyframes glowSlide {
            0%   { background-position: 200% 0 }
            100% { background-position: -200% 0 }
          }
          @keyframes agentPulse {
            0%   { box-shadow: 0 0 8px var(--agent-color, #10B981); outline-color: transparent; }
            40%  { box-shadow: 0 0 28px var(--agent-color, #10B981), 0 0 60px var(--agent-color, #10B981)44; outline-color: var(--agent-color, #10B981); }
            100% { box-shadow: 0 0 8px var(--agent-color, #10B981); outline-color: transparent; }
          }
          @keyframes dotBlink {
            0%, 100% { opacity: 1; transform: scale(1); }
            50%       { opacity: 0.15; transform: scale(0.7); }
          }
          @keyframes arrowTravel {
            0%   { stroke-dashoffset: 24; opacity: 0.3; }
            50%  { opacity: 1; }
            100% { stroke-dashoffset: 0; opacity: 0.3; }
          }
          @keyframes nodePop {
            0%   { transform: scale(1); }
            30%  { transform: scale(1.06); }
            60%  { transform: scale(0.97); }
            100% { transform: scale(1); }
          }
        `}</style>

        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.10em", marginBottom: 6 }}>
            AutoRAG Architecture
          </div>
          <h1 style={{
            margin: 0,
            fontFamily: "var(--font-space-grotesk, sans-serif)",
            fontSize: 28, fontWeight: 700, color: "#E7ECFA", lineHeight: 1.1,
          }}>
            9-Agent Autonomous Pipeline
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: "#64748B", maxWidth: 480, lineHeight: 1.6 }}>
            Every RAG pipeline runs through this deterministic LangGraph loop. Click any agent below to learn what it does.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
          <Link
            href="/dashboard"
            style={{
              fontSize: 12, fontWeight: 600, color: "#60A5FA", textDecoration: "none",
              padding: "7px 14px", borderRadius: 8,
              background: "rgba(37,99,235,0.10)", border: "1px solid rgba(37,99,235,0.18)",
            }}
          >
            ← Back to Dashboard
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{
              width: 7, height: 7, borderRadius: "50%", background: "#10B981",
              animation: "dotBlink 1.5s ease-in-out infinite",
              boxShadow: "0 0 8px rgba(16,185,129,0.8)",
            }} />
            <span style={{ fontSize: 11, color: "#10B981", fontWeight: 600 }}>Live Simulation Running</span>
          </div>
        </div>
      </div>

      {/* ─── Horizontal agent flow ─────────────────────── */}
      <div style={{
        borderRadius: 14,
        background: "#0A1224",
        border: "1px solid rgba(99,120,255,0.12)",
        padding: "20px 24px",
      }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.10em", marginBottom: 14 }}>
          Execution Flow — Click any agent for details
        </div>

        <div style={{ display: "flex", alignItems: "stretch", gap: 0, overflowX: "auto", paddingBottom: 4 }}>
          {AGENTS.map(({ n, name, role, color, icon }, idx) => {
            const isPulse = pulseIdx === idx;
            const isSelected = activeAgent === n;
            return (
              <div key={n} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                {/* Agent card */}
                <button
                  type="button"
                  onClick={() => setActiveAgent(isSelected ? null : n)}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
                    padding: "12px 10px", borderRadius: 12, cursor: "pointer", border: "none",
                    minWidth: 80,
                    background: isSelected
                      ? `${color}20`
                      : isPulse
                        ? `${color}12`
                        : "rgba(255,255,255,0.02)",
                    outline: `1.5px solid ${isSelected ? color + "60" : isPulse ? color + "35" : "rgba(255,255,255,0.05)"}`,
                    boxShadow: isPulse ? `0 0 20px ${color}35` : isSelected ? `0 0 26px ${color}45` : "none",
                    transition: "all 200ms ease",
                    position: "relative",
                    // @ts-expect-error CSS custom property
                    "--agent-color": color,
                    animation: isPulse ? "agentPulse 0.9s ease-in-out, nodePop 0.9s ease-in-out" : "none",
                  }}
                >
                  {/* Glow bar at top when active */}
                  {(isPulse || isSelected) && (
                    <div style={{
                      position: "absolute", top: 0, left: "15%", right: "15%", height: 2,
                      background: color,
                      boxShadow: `0 0 8px ${color}`,
                      borderRadius: 1,
                    }} />
                  )}
                  {/* Blink dot when pulsing */}
                  {isPulse && (
                    <div style={{
                      position: "absolute", top: 6, right: 6,
                      width: 5, height: 5, borderRadius: "50%", background: color,
                      animation: "dotBlink 0.45s ease-in-out infinite",
                      boxShadow: `0 0 5px ${color}`,
                    }} />
                  )}
                  <div style={{
                    width: 32, height: 32, borderRadius: 9,
                    background: `${color}18`, border: `1px solid ${color}28`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 15,
                  }}>{icon}</div>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: isSelected ? color : isPulse ? color : "#CBD5E1", textAlign: "center", lineHeight: 1.2 }}>
                    {name}
                  </div>
                  <div style={{ fontSize: 8.5, color: "#475569", textAlign: "center", lineHeight: 1.3, maxWidth: 76 }}>
                    {role.split(" · ")[0]}
                  </div>
                  <div style={{
                    fontSize: 7.5, fontWeight: 700, padding: "1px 5px", borderRadius: 4,
                    background: isPulse ? `${color}20` : "rgba(255,255,255,0.04)",
                    color: isPulse ? color : "#2E3A5C",
                    border: `1px solid ${isPulse ? color + "30" : "transparent"}`,
                  }}>
                    {String(n).padStart(2, "0")}
                  </div>
                </button>

                {/* Animated arrow */}
                {idx < 8 && (
                  <div style={{ padding: "0 4px", flexShrink: 0 }}>
                    <svg width="22" height="12" viewBox="0 0 22 12">
                      <defs>
                        <linearGradient id={`arrowGrad${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor={AGENTS[idx].color} stopOpacity="0.2" />
                          <stop offset="100%" stopColor={AGENTS[idx + 1]?.color ?? AGENTS[idx].color} stopOpacity="0.8" />
                        </linearGradient>
                      </defs>
                      {/* Static base line */}
                      <line x1="0" y1="6" x2="15" y2="6"
                        stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
                      {/* Animated traveling pulse */}
                      <line x1="0" y1="6" x2="15" y2="6"
                        stroke={`url(#arrowGrad${idx})`}
                        strokeWidth="2"
                        strokeDasharray="8 16"
                        style={{
                          animation: `arrowTravel ${0.9}s linear infinite`,
                          animationDelay: `${idx * 0.1}s`,
                        }}
                      />
                      <polygon points="15,3 22,6 15,9"
                        fill={pulseIdx >= idx ? `${AGENTS[idx].color}90` : "rgba(255,255,255,0.08)"} />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}

          {/* Loop-back badge */}
          <div style={{
            marginLeft: 12, padding: "8px 14px", borderRadius: 10, flexShrink: 0,
            background: "rgba(124,58,237,0.10)", border: "1px solid rgba(124,58,237,0.22)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
          }}>
            <span style={{ fontSize: 15 }}>↺</span>
            <span style={{ fontSize: 9, color: "#8B5CF6", fontWeight: 700 }}>Auto Loop</span>
            <span style={{ fontSize: 8, color: "#4A5C80", textAlign: "center", lineHeight: 1.3 }}>score &lt; 0.85</span>
          </div>
        </div>
      </div>

      {/* ─── Agent detail panel (appears on click) ────── */}
      {selected && (
        <div style={{
          borderRadius: 14,
          background: `${selected.color}0A`,
          border: `1px solid ${selected.color}25`,
          padding: "20px 24px",
          display: "flex", gap: 20, alignItems: "flex-start",
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, flexShrink: 0,
            background: `${selected.color}18`, border: `1px solid ${selected.color}30`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24,
          }}>{selected.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 9, fontWeight: 800, color: selected.color, background: `${selected.color}18`, padding: "2px 7px", borderRadius: 5 }}>
                AGENT {String(selected.n).padStart(2, "0")}
              </span>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#E2E8F0" }}>{selected.name}</h3>
            </div>
            <div style={{ fontSize: 12, color: selected.color, marginBottom: 6, fontWeight: 500 }}>{selected.role}</div>
            <div style={{ fontSize: 13, color: "#8FA3C0", lineHeight: 1.7 }}>{selected.detail}</div>
          </div>
          <button
            type="button"
            onClick={() => setActiveAgent(null)}
            style={{ fontSize: 18, color: "#475569", background: "none", border: "none", cursor: "pointer", padding: 4, lineHeight: 1 }}
          >
            ×
          </button>
        </div>
      )}

      {/* ─── Two-column: Deployment gates + Loop logic ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {/* Deployment gates */}
        <div style={{
          borderRadius: 14, background: "#0F1629",
          border: "1px solid rgba(255,255,255,0.06)",
          padding: "18px 20px",
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.10em", marginBottom: 14 }}>
            Deployment Gate — Unified Score
          </div>
          {SCORE_STATES.map(({ range, label, color, bg }) => (
            <div key={range} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 14px", borderRadius: 10, background: bg,
              border: `1px solid ${color}20`, marginBottom: 8,
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color }}>{range}</div>
                <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>{label}</div>
              </div>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: color, boxShadow: `0 0 8px ${color}` }} />
            </div>
          ))}
          <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 8, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ fontSize: 10, color: "#2E4060", lineHeight: 1.7 }}>
              <strong style={{ color: "#4A6090" }}>Formula:</strong><br />
              Score = 0.25×Recall + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost
            </div>
          </div>
        </div>

        {/* Loop logic */}
        <div style={{
          borderRadius: 14, background: "#0F1629",
          border: "1px solid rgba(255,255,255,0.06)",
          padding: "18px 20px",
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.10em", marginBottom: 14 }}>
            Autonomous Loop Logic
          </div>
          {[
            { label: "Max retries",     value: "3 iterations",       color: "#7C3AED" },
            { label: "LLM failover",    value: "Gemini → KiMi → Gemini 3.5", color: "#2563EB" },
            { label: "Hard block",      value: "Faithfulness < 0.50", color: "#EF4444" },
            { label: "Checkpoint",      value: "PostgresSaver after each node", color: "#06B6D4" },
            { label: "State authority", value: "GraphState (76 fields)", color: "#10B981" },
            { label: "Trace ID",        value: "x_trace_id propagated end-to-end", color: "#F59E0B" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              display: "flex", justifyContent: "space-between", alignItems: "baseline",
              padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}>
              <span style={{ fontSize: 11.5, color: "#64748B" }}>{label}</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, color, textAlign: "right", maxWidth: "55%" }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Failure taxonomy ─────────────────────────── */}
      <div style={{
        borderRadius: 14, background: "#0F1629",
        border: "1px solid rgba(255,255,255,0.06)",
        padding: "18px 20px",
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.10em", marginBottom: 12 }}>
          Diagnoser — Failure Taxonomy
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
          {[
            { code: "F-01", name: "Retrieval Failure", color: "#EF4444", icon: "🔴" },
            { code: "F-02", name: "Hallucination",     color: "#F97316", icon: "🟠" },
            { code: "F-03", name: "Latency Regression",color: "#F59E0B", icon: "🟡" },
            { code: "F-04", name: "Cost Explosion",    color: "#8B5CF6", icon: "🟣" },
            { code: "F-05", name: "Prompt Injection",  color: "#06B6D4", icon: "🔵" },
          ].map(({ code, name, color, icon }) => (
            <div key={code} style={{
              padding: "12px 14px", borderRadius: 10,
              background: `${color}0D`, border: `1px solid ${color}20`,
              display: "flex", flexDirection: "column", gap: 4,
            }}>
              <div style={{ fontSize: 16 }}>{icon}</div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color, letterSpacing: "0.04em" }}>{code}</div>
              <div style={{ fontSize: 11, color: "#CBD5E1", lineHeight: 1.3, fontWeight: 600 }}>{name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
