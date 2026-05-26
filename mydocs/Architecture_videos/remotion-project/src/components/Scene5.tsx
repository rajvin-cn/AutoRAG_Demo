/**
 * Scene 5 — Evaluation System  (SCENES[5], local frames 0–2697)
 *
 * Narration-synced highlights:
 *   Layer 1  Unified Score       484–860    "Layer one is the Unified Score…"
 *   Layer 2  RAGAS Diagnostics  860–1487   "Layer two evaluates RAG using distinct signals…"
 *   Layer 3  Adversarial Q&A   1487–2037   "Layer three introduces adversarial testing…"
 *   BLOCKED card               1927–2120   "deployment is blocked immediately. No override exists."
 *   Hard gate warning          2067–2697   "Additional hard gates…"
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[5];

function clamp() {
  return { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
}
function fi(frame: number, start: number, dur = 30) {
  return interpolate(frame, [start, start + dur], [0, 1], clamp());
}

const LAYERS = [
  {
    num: "Layer 1",
    name: "Unified Score",
    formula: "0.25 × Recall  +  0.35 × Quality  +  0.25 × Faithfulness\n− 0.10 × Latency  −  0.05 × Cost",
    gate: "≥ 0.85 → Deploy Eligible",
    color: "#06B6D4",
    hlStart: 484, hlEnd: 860,
  },
  {
    num: "Layer 2",
    name: "RAGAS Diagnostics",
    formula: "Context Precision  ·  Context Recall\nFaithfulness  ·  Answer Relevancy",
    gate: "Component-level diagnostic insight",
    color: "#10B981",
    hlStart: 860, hlEnd: 1487,
  },
  {
    num: "Layer 3",
    name: "Adversarial Q&A",
    formula: "10 unanswerable questions injected every cycle\nFabricated answer = immediate hard block",
    gate: "100% pass rate required",
    color: "#EF4444",
    hlStart: 1487, hlEnd: 2037,
  },
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const glowP  = 0.5 + 0.5 * Math.sin(frame * 0.09);

  const activeIdx = LAYERS.findIndex(l => frame >= l.hlStart && frame < l.hlEnd);
  const activeLayer = activeIdx >= 0 ? LAYERS[activeIdx] : null;

  // Animated score bar fills when Layer 1 is active
  const scoreW = interpolate(frame, [240, 420], [0, 85], clamp());

  // DEPLOYMENT BLOCKED card timing
  const blockedO = interpolate(frame, [1927, 1967, 2080, 2120], [0, 1, 1, 0], clamp());
  const showBlocked = blockedO > 0.01;

  // Faithfulness warning
  const warnO = fi(frame, 2067, 40);

  return (
    <SceneBase scene={SCENE} tint={COLORS.accent}>
      <Audio src={staticFile("audio/scene5-evaluation_padded.wav")} startFrom={0} volume={1} />

      <AbsoluteFill style={{
        display: "flex", flexDirection: "column",
        padding: "92px 80px 148px",
        gap: 20,
      }}>

        {/* ── Header ── */}
        <div style={{
          opacity: fi(frame, 0, 40),
          textAlign: "center", flexShrink: 0,
        }}>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamilyMono,
            fontSize: 13, fontWeight: 700, letterSpacing: 5,
            color: COLORS.accent, marginBottom: 8,
          }}>
            AGENT 05 · EVALUATOR
          </div>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 60, fontWeight: 900, color: "#FFFFFF",
            letterSpacing: 1,
            textShadow: `0 0 30px ${COLORS.accent}33`,
          }}>
            3-Layer Evaluation Stack
          </div>
        </div>

        {/* ── Active layer callout bar ── */}
        <div style={{
          flexShrink: 0, height: 48,
          opacity: activeLayer ? 1 : 0,
          display: "flex", alignItems: "center",
          background: activeLayer ? `${activeLayer.color}12` : "transparent",
          border: `1px solid ${activeLayer ? activeLayer.color + "44" : "transparent"}`,
          borderRadius: 10, padding: "0 24px", gap: 14,
        }}>
          {activeLayer && (
            <>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: activeLayer.color,
                boxShadow: `0 0 8px ${activeLayer.color}`,
                flexShrink: 0,
                opacity: 0.6 + 0.4 * glowP,
              }} />
              <span style={{
                fontFamily: TYPOGRAPHY.fontFamilyMono,
                fontSize: 13, fontWeight: 800, letterSpacing: 2,
                color: activeLayer.color,
              }}>
                {activeLayer.num.toUpperCase()} — {activeLayer.name.toUpperCase()}
              </span>
              <span style={{
                fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 11,
                color: "#FFF", background: activeLayer.color,
                borderRadius: 20, padding: "2px 12px", letterSpacing: 1,
                opacity: 0.65 + 0.35 * glowP, marginLeft: "auto",
              }}>● EVALUATING</span>
            </>
          )}
        </div>

        {/* ── Score bar (visible always, animates on Layer 1) ── */}
        <div style={{
          opacity: fi(frame, 60, 40),
          flexShrink: 0,
          background: "rgba(10,15,28,0.85)",
          border: `1px solid ${activeLayer?.color === "#06B6D4" ? "#06B6D4AA" : "rgba(255,255,255,0.12)"}`,
          borderRadius: 10,
          padding: "16px 28px",
          display: "flex", alignItems: "center", gap: 20,
          boxShadow: activeLayer?.color === "#06B6D4" ? `0 0 20px #06B6D433` : "none",
          transition: "box-shadow 0.4s, border-color 0.4s",
        }}>
          <span style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 18, color: "#9CA3AF", flexShrink: 0,
          }}>Unified Score</span>
          <div style={{ flex: 1, height: 10, background: "rgba(255,255,255,0.08)", borderRadius: 5 }}>
            <div style={{
              height: "100%", width: `${scoreW}%`,
              background: `linear-gradient(90deg, #7C3AED, #06B6D4, #10B981)`,
              borderRadius: 5,
              boxShadow: "0 0 12px #10B98166",
            }} />
          </div>
          <span style={{
            fontFamily: TYPOGRAPHY.fontFamilyMono,
            fontSize: 16, fontWeight: 800, color: "#10B981", flexShrink: 0,
          }}>0.85 gate</span>
        </div>

        {/* ── 3 Layer cards ── */}
        <div style={{
          display: "flex", gap: 16, flex: 1, minHeight: 0,
        }}>
          {LAYERS.map((layer, i) => {
            const isActive = activeIdx === i;
            const isPast   = frame >= layer.hlEnd;
            const np       = 0.5 + 0.5 * Math.sin(frame * 0.1 + i * 1.1);
            const dimO     = activeLayer ? (isActive ? 1 : isPast ? 0.55 : 0.35) : 1;

            return (
              <div key={layer.num} style={{
                flex: 1,
                opacity: fi(frame, 30 + i * 60, 40) * dimO,
                transform: `scale(${isActive ? 1.02 : 1})`,
                transition: "transform 0.4s ease, opacity 0.4s ease",

                background: isActive
                  ? `radial-gradient(ellipse at 20% 20%, ${layer.color}28, rgba(4,8,18,0.97))`
                  : isPast
                  ? `linear-gradient(135deg, ${layer.color}12, rgba(8,12,24,0.90))`
                  : "rgba(10,15,28,0.88)",

                border: `1.5px solid ${isActive ? layer.color + "CC" : isPast ? layer.color + "55" : "rgba(255,255,255,0.12)"}`,
                borderTop: `4px solid ${isActive ? layer.color : isPast ? layer.color + "88" : layer.color + "33"}`,
                borderRadius: 12,
                padding: "24px 28px",
                display: "flex", flexDirection: "column", gap: 12,
                boxShadow: isActive ? `0 0 ${50 * np}px ${layer.color}22` : "none",
                position: "relative", overflow: "hidden", minHeight: 0,
              }}>

                {/* Active scanning line */}
                {isActive && (
                  <div style={{
                    position: "absolute", left: 0, right: 0,
                    top: `${((frame * 1.5) % 100)}%`,
                    height: 1.5,
                    background: `linear-gradient(90deg, transparent, ${layer.color}55, transparent)`,
                    pointerEvents: "none",
                  }} />
                )}

                {/* Left accent */}
                {isActive && (
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
                    background: layer.color, opacity: np,
                    borderRadius: "12px 0 0 12px",
                    boxShadow: `0 0 14px ${layer.color}`,
                  }} />
                )}

                {/* Layer num + badge */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
                  <span style={{
                    fontFamily: TYPOGRAPHY.fontFamilyMono,
                    fontSize: 13, fontWeight: 800, letterSpacing: 2,
                    color: isActive ? layer.color : isPast ? `${layer.color}AA` : `${layer.color}55`,
                  }}>{layer.num.toUpperCase()}</span>
                  {isActive && (
                    <span style={{
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 10,
                      color: "#FFF", background: layer.color,
                      borderRadius: 20, padding: "2px 10px", letterSpacing: 1,
                      opacity: 0.65 + 0.35 * np,
                    }}>● NOW</span>
                  )}
                  {isPast && (
                    <span style={{
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 10,
                      color: layer.color, border: `1px solid ${layer.color}55`,
                      borderRadius: 20, padding: "2px 10px",
                    }}>✓</span>
                  )}
                </div>

                {/* Name */}
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamily,
                  fontSize: isActive ? 30 : 26, fontWeight: 900,
                  color: isActive ? layer.color : isPast ? `${layer.color}DD` : `${layer.color}88`,
                  lineHeight: 1.1, flexShrink: 0,
                  textShadow: isActive ? `0 0 20px ${layer.color}44` : "none",
                }}>{layer.name}</div>

                {/* Formula */}
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamilyMono,
                  fontSize: isActive ? 18 : 16,
                  color: isActive ? "#C0CCD8" : "#5A6678",
                  lineHeight: 1.7, whiteSpace: "pre-line", flex: 1,
                }}>{layer.formula}</div>

                {/* Gate pill */}
                <div style={{
                  background: `${layer.color}${isActive ? "25" : "10"}`,
                  border: `1px solid ${layer.color}${isActive ? "77" : "33"}`,
                  borderRadius: 8, padding: "8px 16px",
                  fontFamily: TYPOGRAPHY.fontFamily,
                  fontSize: 16, fontWeight: 700,
                  color: isActive ? layer.color : `${layer.color}88`,
                  flexShrink: 0,
                }}>{layer.gate}</div>
              </div>
            );
          })}
        </div>

        {/* ── DEPLOYMENT BLOCKED — appears at frame 1300, below the cards, no overlap ── */}
        {showBlocked && (
          <div style={{
            flexShrink: 0,
            opacity: blockedO,
            display: "flex", alignItems: "center", gap: 24,
            background: `${COLORS.error}18`,
            border: `2px solid ${COLORS.error}`,
            borderRadius: 12,
            padding: "20px 32px",
            boxShadow: `0 0 60px ${COLORS.error}33`,
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: COLORS.error, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 24,
              boxShadow: `0 0 20px ${COLORS.error}`,
              opacity: 0.7 + 0.3 * glowP,
            }}>⛔</div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: TYPOGRAPHY.fontFamilyMono,
                fontSize: 28, fontWeight: 900, letterSpacing: 3,
                color: COLORS.error,
                textShadow: `0 0 20px ${COLORS.error}`,
              }}>DEPLOYMENT BLOCKED</div>
              <div style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 18, color: "#C0CCD8", marginTop: 4,
              }}>
                Hallucinated response detected · Faithfulness &lt; 0.5 ·{" "}
                <span style={{ color: COLORS.error, fontWeight: 700 }}>No override exists.</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Faithfulness hard gate warning ── */}
        <div style={{
          flexShrink: 0, opacity: warnO,
          background: `${COLORS.error}10`,
          border: `1px solid ${COLORS.error}44`,
          borderLeft: `4px solid ${COLORS.error}`,
          borderRadius: 8, padding: "12px 24px",
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 18, color: "#C0CCD8",
        }}>
          ⚠ <strong style={{ color: COLORS.error }}>Faithfulness &lt; 0.5 = hard block, non-bypassable.</strong>{" "}
          Regardless of total Unified Score.
        </div>

      </AbsoluteFill>
    </SceneBase>
  );
};
