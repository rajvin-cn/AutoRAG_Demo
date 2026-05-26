/**
 * Scene 4 — Retrieval Engine  (SCENES[4], frames 7765–10649, local 0–2884)
 *
 * Narration-synced stage highlights:
 *   Stage 1  Query Rewrite      870–1320   "First, the Query Rewriter…"
 *   Stage 2  HyDE              1350–1710   "Next comes HyDE…"
 *   Stage 3  Vector Search     1740–2020   "dense semantic retrieval…"
 *   Stage 4  BM25 Hybrid       2020–2280   "BM25 keyword… Reciprocal Rank…"
 *   Stage 5  Cross-Encoder     2310–2560   "cross-encoder reranker…"
 *   Stage 6  Context Compress  2560–2840   "Context Compressor…"
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[4];
const TINT  = COLORS.success; // green

function clamp() {
  return { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
}
function fadeIn(frame: number, start: number, dur = 30) {
  return interpolate(frame, [start, start + dur], [0, 1], clamp());
}

const STAGES = [
  {
    num: "01", label: "Query Rewrite",
    detail: "3 semantic variants",
    color: "#06B6D4",
    desc: "Transforms vague input into precise semantic intent — vague becomes clear before retrieval begins.",
    example: '"what is the leave thing" → Employee annual leave entitlement & eligibility',
    hlStart: 870,  hlEnd: 1320,
  },
  {
    num: "02", label: "HyDE",
    detail: "Hypothetical Document Embedding",
    color: "#7C3AED",
    desc: "Generates a hypothetical ideal answer internally, then searches for real content matching its meaning.",
    example: "Ghost document → semantic anchor → nearest real documents retrieved",
    hlStart: 1350, hlEnd: 1710,
  },
  {
    num: "03", label: "Dense Vector Search",
    detail: "Qdrant HNSW  m=16  ef=128",
    color: "#10B981",
    desc: "Cosine similarity retrieval across 1536-d OpenAI embeddings — finds semantically related content fast.",
    example: "Embedding distance search across enterprise knowledge base",
    hlStart: 1740, hlEnd: 2020,
  },
  {
    num: "04", label: "BM25 Hybrid",
    detail: "BM25 + Dense → RRF Fusion",
    color: "#F59E0B",
    desc: "Keyword precision layer running in parallel — catches exact term matches dense search misses.",
    example: "Both streams fused via Reciprocal Rank Fusion",
    hlStart: 2020, hlEnd: 2280,
  },
  {
    num: "05", label: "Cross-Encoder Rerank",
    detail: "Cohere Rerank API",
    color: "#EC4899",
    desc: "Deep pairwise relevance scoring of top candidates — elevates the highest-precision chunks.",
    example: "Full query+chunk pair scored — not just embedding distance",
    hlStart: 2310, hlEnd: 2560,
  },
  {
    num: "06", label: "Context Compression",
    detail: "Token budget gate",
    color: "#F97316",
    desc: "Removes redundancy and optimises token efficiency — precise, explainable, traceable context.",
    example: "Fit retrieved context to LLM window — maximum information density",
    hlStart: 2560, hlEnd: 2840,
  },
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const glowP = 0.5 + 0.5 * Math.sin(frame * 0.08);

  // Which stage is currently highlighted by narration?
  const activeIdx = STAGES.findIndex(s => frame >= s.hlStart && frame < s.hlEnd);
  const activeStage = activeIdx >= 0 ? STAGES[activeIdx] : null;

  // Header fades in at start
  const headerO = fadeIn(frame, 0, 45);

  // Pipeline arrow progress (stages reveal sequentially)
  const allRevealed = fadeIn(frame, 60 + (STAGES.length - 1) * 60 + 45, 30);

  return (
    <SceneBase scene={SCENE} tint={TINT}>
      <Audio src={staticFile("audio/scene4-retrieval_padded.wav")} startFrom={0} volume={1} />

      <AbsoluteFill style={{
        display: "flex", flexDirection: "column",
        padding: "92px 80px 148px",
        gap: 24,
      }}>

        {/* ── Header ─────────────────────────────────────────────── */}
        <div style={{ opacity: headerO, textAlign: "center", flexShrink: 0 }}>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamilyMono,
            fontSize: 13, fontWeight: 700, letterSpacing: 5,
            color: TINT, marginBottom: 8,
          }}>
            6-STAGE RETRIEVAL INTELLIGENCE PIPELINE
          </div>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 64, fontWeight: 900, color: "#FFFFFF",
            letterSpacing: 1, lineHeight: 1.1,
            textShadow: `0 0 30px ${TINT}33`,
          }}>
            From Query to Precise Context
          </div>
        </div>

        {/* ── Active stage callout bar ────────────────────────────── */}
        <div style={{
          flexShrink: 0, height: 52,
          opacity: activeStage ? 1 : 0,
          transition: "opacity 0.3s",
          display: "flex", alignItems: "center",
          background: activeStage ? `${activeStage.color}15` : "transparent",
          border: `1px solid ${activeStage ? activeStage.color + "55" : "transparent"}`,
          borderRadius: 10,
          padding: "0 24px", gap: 16,
        }}>
          {activeStage && (
            <>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: activeStage.color,
                boxShadow: `0 0 8px ${activeStage.color}`,
                animation: "pulse 1s infinite",
                flexShrink: 0,
              }} />
              <span style={{
                fontFamily: TYPOGRAPHY.fontFamilyMono,
                fontSize: 13, fontWeight: 700, letterSpacing: 2,
                color: activeStage.color,
              }}>
                STAGE {activeStage.num} — {activeStage.label.toUpperCase()}
              </span>
              <span style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 18, color: "#C0CCD8",
                flex: 1,
              }}>
                {activeStage.example}
              </span>
              <span style={{
                fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 11,
                color: "#FFF", background: activeStage.color,
                borderRadius: 20, padding: "2px 12px", letterSpacing: 1,
                opacity: 0.7 + 0.3 * glowP,
              }}>● ACTIVE</span>
            </>
          )}
        </div>

        {/* ── Stage cards grid ───────────────────────────────────── */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "1fr 1fr",
          gap: 16,
          flex: 1,
          minHeight: 0,
        }}>
          {STAGES.map((stage, i) => {
            const enterFrame = 30 + i * 60;
            const cardO_enter = interpolate(frame, [enterFrame, enterFrame + 40], [0, 1], clamp());

            const isActive   = activeIdx === i;
            const isPast     = frame >= stage.hlEnd;
            const isFuture   = activeIdx >= 0 && i > activeIdx; // something is active and this is later
            const np         = 0.5 + 0.5 * Math.sin(frame * 0.12 + i * 0.8);

            // Dim non-active cards when something is active
            const dimO = activeStage
              ? isActive ? 1 : isPast ? 0.55 : 0.35
              : 1;

            const scale = isActive ? 1.02 : 1;

            return (
              <div key={stage.num} style={{
                opacity: cardO_enter * dimO,
                transform: `scale(${scale})`,
                transition: "transform 0.4s ease, opacity 0.4s ease",

                background: isActive
                  ? `radial-gradient(ellipse at 20% 30%, ${stage.color}28, rgba(4,8,18,0.97))`
                  : isPast
                  ? `linear-gradient(135deg, ${stage.color}12, rgba(8,12,24,0.90))`
                  : "rgba(10,15,28,0.88)",

                border: `1.5px solid ${isActive ? stage.color + "BB" : isPast ? stage.color + "55" : "rgba(255,255,255,0.12)"}`,
                borderLeft: `4px solid ${isActive ? stage.color : isPast ? stage.color + "88" : stage.color + "30"}`,
                borderRadius: 12,
                padding: "20px 24px",
                display: "flex", flexDirection: "column", gap: 8,
                boxShadow: isActive
                  ? `0 0 ${40 * np}px ${stage.color}22, inset 0 0 30px ${stage.color}08`
                  : "none",
                overflow: "hidden",
                position: "relative",
                minHeight: 0,
              }}>

                {/* Stage number + badge */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
                  <span style={{
                    fontFamily: TYPOGRAPHY.fontFamilyMono,
                    fontSize: 12, fontWeight: 800, letterSpacing: 2,
                    color: isActive ? stage.color : isPast ? `${stage.color}AA` : `${stage.color}66`,
                  }}>
                    STAGE {stage.num}
                  </span>
                  {isActive && (
                    <span style={{
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 10,
                      color: "#FFF", background: stage.color,
                      borderRadius: 20, padding: "2px 10px", letterSpacing: 1,
                      opacity: 0.6 + 0.4 * np,
                    }}>● NOW</span>
                  )}
                  {isPast && (
                    <span style={{
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 10,
                      color: stage.color, border: `1px solid ${stage.color}55`,
                      borderRadius: 20, padding: "2px 10px", letterSpacing: 1,
                    }}>✓</span>
                  )}
                </div>

                {/* Stage label */}
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamily,
                  fontSize: isActive ? 26 : 22,
                  fontWeight: 900,
                  color: isActive ? stage.color : isPast ? `${stage.color}DD` : `${stage.color}99`,
                  lineHeight: 1.1, flexShrink: 0,
                  textShadow: isActive ? `0 0 20px ${stage.color}55` : "none",
                }}>
                  {stage.label}
                </div>

                {/* Detail tag */}
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamilyMono,
                  fontSize: 13, fontWeight: 600,
                  color: isActive ? "#C8D4E0" : "#6B7A8E",
                  flexShrink: 0,
                }}>
                  {stage.detail}
                </div>

                {/* Description — always readable */}
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamily,
                  fontSize: 18,
                  color: isActive ? "#B8C6D4" : isPast ? "#7A8899" : "#4A5568",
                  lineHeight: 1.5, flex: 1,
                }}>
                  {stage.desc}
                </div>

                {/* Active glow left accent */}
                {isActive && (
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
                    background: stage.color,
                    borderRadius: "12px 0 0 12px",
                    boxShadow: `0 0 12px ${stage.color}`,
                    opacity: np,
                  }} />
                )}

                {/* Scanning line animation on active card */}
                {isActive && (
                  <div style={{
                    position: "absolute",
                    left: 0, right: 0,
                    top: `${((frame * 2) % 100)}%`,
                    height: 1,
                    background: `linear-gradient(90deg, transparent, ${stage.color}60, transparent)`,
                    pointerEvents: "none",
                  }} />
                )}
              </div>
            );
          })}
        </div>

        {/* ── Bottom stat pills ───────────────────────────────────── */}
        <div style={{
          flexShrink: 0,
          opacity: fadeIn(frame, 420, 40),
          display: "flex", gap: 16, justifyContent: "center",
        }}>
          {[
            { label: "Recall@5", value: "≥ 0.85", color: TINT },
            { label: "p95 Latency", value: "< 3s", color: "#06B6D4" },
            { label: "Embedding Dim", value: "1536-d", color: "#7C3AED" },
            { label: "Reranker", value: "Cohere API", color: "#EC4899" },
          ].map(p => (
            <div key={p.label} style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 18, fontWeight: 700,
              color: p.color,
              background: `${p.color}15`,
              border: `1px solid ${p.color}44`,
              borderRadius: 30, padding: "8px 20px",
              letterSpacing: 0.5,
            }}>
              {p.label}: <span style={{ color: "#FFF" }}>{p.value}</span>
            </div>
          ))}
        </div>

      </AbsoluteFill>
    </SceneBase>
  );
};
