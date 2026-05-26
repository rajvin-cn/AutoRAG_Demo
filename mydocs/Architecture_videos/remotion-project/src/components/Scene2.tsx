/**
 * Scene 2 — 9-Agent Platform Reveal  (SCENES[2])
 * Audio: scene2-platform_padded.wav  73.03s = 2191 frames (1s lead pad = 30f)
 *
 * Parts:
 *   P1  30–300    Intro hero
 *   P2  300–600   LangGraph conductor
 *   P3  600–960   Orchestration core capabilities
 *   AGENTS 806–2040  3×3 grid — active agent highlighted, no orbit ring
 *   P6  2040–2191  Finale
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[2];
const TINT = "#06B6D4";

const ALL_AGENTS = [
  { num: "01", name: "Ingestion",         tagline: "Parse · PII-mask · Chunk · Index",          tags: ["PDF · DOCX · HTML · Tables", "Presidio PII Masking", "Semantic Chunking"],             color: "#06B6D4", start: 1138, end: 1316 },
  { num: "02", name: "Query Rewriter",    tagline: "Expand & disambiguate queries",               tags: ["3 semantic variants", "Semantic expansion", "Maximises recall"],                       color: "#10B981", start: 1316, end: 1516 },
  { num: "03", name: "Builder",           tagline: "Embed & index into Qdrant",                   tags: ["OpenAI text-embedding-3-large", "1536-d · HNSW m=16", "Per-pipeline collection"],      color: "#7C3AED", start: 1516, end: 1650 },
  { num: "04", name: "Compressor",        tagline: "Fit retrieved context to token budget",       tags: ["Token budget enforcement", "High-value chunk selection", "LLM window fit"],             color: "#F59E0B", start: 1650, end: 1810 },
  { num: "05", name: "Evaluator",         tagline: "Score quality & trustworthiness",             tags: ["Unified Score ≥ 0.85", "RAGAS + Adversarial Q&A", "Faithfulness hard block"],          color: "#EC4899", start: 1810, end: 1934 },
  { num: "06", name: "Observer",          tagline: "Monitor production behaviour 24/7",           tags: ["CloudWatch · X-Ray · Sentry", "Drift + latency detection", "Autonomous alerts"],       color: "#EF4444", start: 1934, end: 2040 },
  { num: "07", name: "Diagnoser",         tagline: "Classify root cause (5 failure types)",      tags: ["Retrieval Miss · Hallucination", "Context Overflow · Latency", "Incompleteness"],       color: "#8B5CF6", start: -1,   end: -1   },
  { num: "08", name: "Improver",          tagline: "Generate better pipeline variants",           tags: ["Chunk size · Overlap · Top-K", "Reranker toggle", "12 variants in parallel"],          color: "#F97316", start: -1,   end: -1   },
  { num: "09", name: "Deployer",          tagline: "Blue/Green ECS Fargate deploy",               tags: ["Immutable SHA tags", "10-min canary window", "Auto-rollback on drift"],                 color: "#3B82F6", start: -1,   end: -1   },
];

function clamp() { return { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const }; }
function fi(f: number, s: number, d = 20) { return interpolate(f, [s, s + d], [0, 1], clamp()); }
function actO(f: number, s: number, e: number, fade = 25) {
  return interpolate(f, [s, s + fade, e - fade, e], [0, 1, 1, 0], clamp());
}

const AREA: React.CSSProperties = {
  position: "absolute",
  top: 92, left: 80, right: 80, bottom: 148,
  display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center",
  gap: 32, overflow: "hidden",
};

function Chip({ color, text }: { color: string; text: string }) {
  return (
    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 800, letterSpacing: 6, color, textAlign: "center", flexShrink: 0 }}>{text}</div>
  );
}

export const Scene2: React.FC = () => {
  const frame      = useCurrentFrame();
  const glowPulse  = 0.5 + 0.5 * Math.sin(frame * 0.10);

  const activeIdx  = -1 as number;
  const activeAgent = null as (typeof ALL_AGENTS[number]) | null;

  const p1O = actO(frame, 30, 300);
  const p2O = actO(frame, 300, 600);
  const p3O = actO(frame, 600, 960);
  const gridO = interpolate(frame, [960, 1000], [0, 1], clamp());
  const p6O = actO(frame, 2040, 2191, 35);

  return (
    <SceneBase scene={SCENE} tint={TINT} particles>
      <Audio src={staticFile("audio/scene2-platform_padded.wav")} startFrom={0} volume={1} />

      {/* ── P1 — Intro hero ─────────────────────────────────────────── */}
      <div style={{ ...AREA, opacity: p1O }}>
        <Chip color={TINT} text="BUILT ON LANGGRAPH ORCHESTRATION" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 72, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.15, letterSpacing: 2, textShadow: `0 0 40px ${TINT}44` }}>
          9-AGENT AUTONOMOUS<br />
          <span style={{ color: TINT }}>ENTERPRISE AI PLATFORM</span>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["Continuous Learning", "Self-Improving", "Zero Manual Intervention"].map(tag => (
            <div key={tag} style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, color: "#D1D5DB", background: `${TINT}18`, border: `1px solid ${TINT}44`, borderRadius: 50, padding: "12px 32px", letterSpacing: 1 }}>{tag}</div>
          ))}
        </div>
      </div>

      {/* ── P2 — LangGraph conductor ─────────────────────────────────── */}
      <div style={{ ...AREA, opacity: p2O }}>
        <Chip color={TINT} text="LANGGRAPH — THE INTELLIGENT CONDUCTOR" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.1, textShadow: `0 0 40px ${TINT}44` }}>
          Coordinating Specialised<br /><span style={{ color: TINT }}>AI Agents in Real Time</span>
        </div>
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 28, color: "#9CA3AF", textAlign: "center", maxWidth: 900, lineHeight: 1.7 }}>
          Routing tasks · Managing state · Driving the autonomous improvement loop
        </div>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
          {["Route Tasks", "Manage Checkpoints", "Coordinate Workflows", "Control the Loop"].map((cap, i) => (
            <div key={cap} style={{ opacity: fi(frame, 330 + i * 40), fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, fontWeight: 700, color: TINT, background: `${TINT}11`, border: `1px solid ${TINT}55`, borderRadius: 12, padding: "14px 32px", letterSpacing: 1 }}>{cap}</div>
          ))}
        </div>
      </div>

      {/* ── P3 — Orchestration core (no circle) ──────────────────────── */}
      <div style={{ ...AREA, opacity: p3O }}>
        <Chip color={TINT} text="ORCHESTRATION CORE" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.1 }}>
          The Decision Engine<br /><span style={{ color: TINT }}>at the Centre of the Platform</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%", maxWidth: 900 }}>
          {[
            { label: "Route Tasks",          desc: "Directs work to the right agent every time",     color: TINT            },
            { label: "Coordinate Workflows", desc: "Manages multi-agent collaboration end-to-end",   color: "#7C3AED"       },
            { label: "Manage Checkpoints",   desc: "PostgresSaver — resume from any failure point",  color: "#10B981"       },
            { label: "Control the Loop",     desc: "Autonomous improvement cycle — 24 / 7",          color: "#F59E0B"       },
          ].map((cap, i) => {
            const np = 0.5 + 0.5 * Math.sin(frame * 0.12 + i * 0.9);
            return (
              <div key={cap.label} style={{ opacity: fi(frame, 640 + i * 50), display: "flex", alignItems: "center", gap: 24, background: `${cap.color}0E`, border: `1.5px solid ${cap.color}44`, borderLeft: `5px solid ${cap.color}`, borderRadius: 14, padding: "22px 32px", boxShadow: `0 0 ${10 * np}px ${cap.color}18` }}>
                <span style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, fontWeight: 800, color: cap.color, minWidth: 240 }}>{cap.label}</span>
                <span style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF" }}>{cap.desc}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── AGENT GRID (frames 780–2040) — no orbit ring ─────────────── */}
      {frame >= 960 && frame < 2040 && (
        <div style={{
          position: "absolute",
          top: 92, left: 80, right: 80, bottom: 148,
          opacity: gridO,
          display: "flex", flexDirection: "column",
          gap: 20,
        }}>
          {/* Header row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 800, letterSpacing: 5, color: TINT }}>
              9-AGENT PLATFORM · LANGGRAPH ORCHESTRATED
            </div>
            {activeAgent && (
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: activeAgent.color, boxShadow: `0 0 8px ${activeAgent.color}`, opacity: 0.6 + 0.4 * glowPulse }} />
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 700, color: activeAgent.color, letterSpacing: 2 }}>
                  AGENT {activeAgent.num} / 09 · ACTIVE
                </div>
              </div>
            )}
          </div>

          {/* 3×3 grid — all highlighted */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(3, 1fr)", gap: 16, flex: 1, minHeight: 0 }}>
            {ALL_AGENTS.map((a, i) => {
              const np    = 0.5 + 0.5 * Math.sin(frame * 0.14 + i * 0.9);
              const cardO = fi(frame, 960 + i * 12, 25);
              return (
                <div key={a.num} style={{
                  opacity: cardO,
                  background: `radial-gradient(ellipse at 20% 20%, ${a.color}22, rgba(4,8,18,0.97))`,
                  border: `2px solid ${a.color}88`,
                  borderTop: `4px solid ${a.color}`,
                  borderRadius: 14,
                  padding: "18px 22px",
                  display: "flex", flexDirection: "column", gap: 8,
                  boxShadow: `0 0 ${20 * np}px ${a.color}22`,
                  overflow: "hidden", minHeight: 0,
                }}>
                  {/* Num */}
                  <span style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 13, fontWeight: 800, letterSpacing: 2, color: a.color, flexShrink: 0 }}>
                    AGENT {a.num}
                  </span>

                  {/* Name */}
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, fontWeight: 900, color: a.color, lineHeight: 1.1, flexShrink: 0 }}>
                    {a.name}
                  </div>

                  {/* Tagline — always visible */}
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 17, color: "#B0BDD0", lineHeight: 1.5, flexShrink: 0 }}>
                    {a.tagline}
                  </div>

                  {/* Tags — always visible */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 5, flex: 1 }}>
                    {a.tags.map(tag => (
                      <div key={tag} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 5, height: 5, borderRadius: "50%", background: a.color, flexShrink: 0 }} />
                        <span style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 13, color: "#9CA3AF" }}>{tag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── P6 — Finale (2040–2191) ──────────────────────────────────── */}
      <div style={{ ...AREA, opacity: p6O }}>
        <Chip color={TINT} text="9-AGENT AUTONOMOUS ENTERPRISE AI" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.15, textShadow: `0 0 40px ${TINT}44` }}>
          Nine autonomous agents.<br />
          <span style={{ color: TINT }}>One continuously evolving intelligence system.</span>
        </div>
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 28, color: "#9CA3AF", letterSpacing: 3, textAlign: "center" }}>
          Operating 24 hours a day · 7 days a week
        </div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", opacity: fi(frame, 2080, 30) }}>
          {ALL_AGENTS.map(a => (
            <div key={a.num} style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 700, color: a.color, background: `${a.color}18`, border: `1px solid ${a.color}44`, borderRadius: 24, padding: "8px 20px" }}>
              {a.num} · {a.name}
            </div>
          ))}
        </div>
        <div style={{ opacity: fi(frame, 2120, 25), padding: "18px 60px", background: `${TINT}11`, border: `1px solid ${TINT}55`, borderRadius: 50, fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, fontWeight: 700, color: "#D1D5DB", letterSpacing: 2, textAlign: "center" }}>
          This is not a chatbot.{" "}
          <span style={{ color: TINT }}>This is an autonomous AI engineering platform.</span>
        </div>
      </div>

    </SceneBase>
  );
};
