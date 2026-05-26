/**
 * Scene 12 — Next Presentation Teaser / Closing Invitation
 * Audio: scene12-outro_padded.wav  26.59s = 798 frames (1s lead pad = 30f)
 *
 * Cue 1: [0–300]   "In the next presentation, we will focus on product features..."
 * Cue 2: [300–570]  "We will demonstrate key workflows, enterprise capabilities..."
 * Cue 3: [570–750]  "The session will showcase scalable, trusted, production-ready..."
 * Post:  [750–827]  Fade to black / hold
 *
 * Parts:
 *  P1 (30–300):  4 floating UI preview panels assemble
 *  P2 (300–570): Feature spotlight cycles across 4 panels
 *  P3 (570–750): 3 massive words — SCALABLE / TRUSTED / PRODUCTION READY
 *  P4 (750–827): End card — AutoRAG logo + tagline + fade to black
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[12];
const TINT = "#06B6D4"; // cyan — hopeful/futuristic

const P1_END = 300;
const P2_END = 570;
const P3_END = 750;
// P4: 750–827

const FADE = 28;

function actO(frame: number, start: number, end: number, fade = FADE): number {
  return interpolate(
    frame,
    [start, start + fade, end - fade, end],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
}

// 4 preview panels
const PANELS = [
  {
    id: "configurator",
    title: "Pipeline Configurator",
    icon: "⚙",
    color: "#7C3AED",
    tagline: "6-step wizard → YAML",
    bullets: ["LLM selection", "Chunking strategy", "Retrieval config", "Auto-generate"],
    slideFrom: "left" as const,
  },
  {
    id: "governance",
    title: "Governance Dashboard",
    icon: "🛡",
    color: "#F59E0B",
    tagline: "Approval · Audit · Control",
    bullets: ["HITL approvals", "Immutable audit log", "RBAC controls", "Policy engine"],
    slideFrom: "top" as const,
  },
  {
    id: "evaluation",
    title: "Evaluation Console",
    icon: "📊",
    color: "#10B981",
    tagline: "Unified Score · RAGAS · Adversarial",
    bullets: ["Recall@5 ≥ 0.85", "Faithfulness gate", "10-Q adversarial", "Score history"],
    slideFrom: "bottom" as const,
  },
  {
    id: "operations",
    title: "Operations Center",
    icon: "📡",
    color: "#06B6D4",
    tagline: "CloudWatch · X-Ray · Sentry",
    bullets: ["Live telemetry", "Drift detection", "Agent tracing", "Alert routing"],
    slideFrom: "right" as const,
  },
];

// P3 words
const SCALE_WORDS = [
  { word: "SCALABLE", color: "#06B6D4", start: 580 },
  { word: "TRUSTED", color: "#7C3AED", start: 630 },
  { word: "PRODUCTION READY", color: "#10B981", start: 680 },
];

export const Scene12: React.FC = () => {
  const frame = useCurrentFrame();
  const glowPulse = 0.5 + 0.5 * Math.sin(frame * 0.1);

  const p1O = actO(frame, 30, P1_END);
  const p2O = actO(frame, P1_END, P2_END);
  const p3O = actO(frame, P2_END, P3_END);
  const p4O = actO(frame, P3_END, 827, 35);

  // P2 spotlight cycle — which panel is highlighted
  const spotlightPanel = Math.floor(
    interpolate(frame, [P1_END, P2_END - 10], [0, 4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  // Final blackout
  const blackout = interpolate(frame, [800, 827], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cursorVisible = frame > 810 ? Math.floor(frame / 15) % 2 === 0 : false;

  return (
    <SceneBase scene={SCENE} tint={TINT} particles>
      <Audio src={staticFile("audio/scene12-outro_padded.wav")} startFrom={0} volume={1} />

      {/* ── P1: 4 FLOATING PREVIEW PANELS ASSEMBLE ──────────────────── */}
      <AbsoluteFill
        style={{
          opacity: p1O,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 110,
          paddingBottom: 90,
          gap: SPACING.lg,
        }}
      >
        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: 5,
          color: TINT,
          textTransform: "uppercase",
          textShadow: `0 0 ${18 * glowPulse}px ${TINT}`,
          marginBottom: SPACING.md,
        }}>
          NEXT PRESENTATION PREVIEW
        </div>

        {/* 2×2 panel grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: SPACING.xl,
          width: 1200,
        }}>
          {PANELS.map((panel, i) => {
            const slideStart = 40 + i * 45;
            const slideEnd = slideStart + 50;

            const slideProgress = interpolate(frame, [slideStart, slideEnd], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            let tx = 0, ty = 0;
            if (panel.slideFrom === "left") tx = (1 - slideProgress) * -120;
            if (panel.slideFrom === "right") tx = (1 - slideProgress) * 120;
            if (panel.slideFrom === "top") ty = (1 - slideProgress) * -80;
            if (panel.slideFrom === "bottom") ty = (1 - slideProgress) * 80;

            const pulse = 0.6 + 0.4 * Math.sin(frame * 0.12 + i * 0.9);

            return (
              <div
                key={panel.id}
                style={{
                  opacity: slideProgress,
                  transform: `translate(${tx}px, ${ty}px)`,
                  background: `radial-gradient(ellipse at 20% 20%, ${panel.color}18, rgba(5,7,13,0.92))`,
                  border: `1.5px solid ${panel.color}66`,
                  borderRadius: 20,
                  padding: `${SPACING.xl}px ${SPACING.xl}px`,
                  boxShadow: `0 0 ${20 * pulse}px ${panel.color}22`,
                  display: "flex",
                  flexDirection: "column",
                  gap: SPACING.md,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: SPACING.md }}>
                  <div style={{
                    fontSize: 32,
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: `${panel.color}22`,
                    border: `1px solid ${panel.color}55`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: `0 0 ${12 * pulse}px ${panel.color}33`,
                  }}>
                    {panel.icon}
                  </div>
                  <div>
                    <div style={{
                      fontFamily: TYPOGRAPHY.fontFamily,
                      fontSize: 22,
                      fontWeight: 800,
                      color: "#FFFFFF",
                    }}>
                      {panel.title}
                    </div>
                    <div style={{
                      fontFamily: TYPOGRAPHY.fontFamily,
                      fontSize: 16,
                      color: panel.color,
                      letterSpacing: 1,
                    }}>
                      {panel.tagline}
                    </div>
                  </div>
                </div>
                {/* Decorative bar */}
                <div style={{
                  height: 2,
                  background: `linear-gradient(90deg, ${panel.color}, transparent)`,
                  borderRadius: 1,
                }} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* ── P2: FEATURE SPOTLIGHT CYCLING ───────────────────────────── */}
      <AbsoluteFill
        style={{
          opacity: p2O,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 110,
          paddingBottom: 90,
          gap: SPACING.lg,
        }}
      >
        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: 5,
          color: TINT,
          textTransform: "uppercase",
          textShadow: `0 0 ${16 * glowPulse}px ${TINT}`,
          marginBottom: SPACING.md,
        }}>
          PLATFORM CAPABILITIES
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: SPACING.xl,
          width: 1200,
        }}>
          {PANELS.map((panel, i) => {
            const isActive = spotlightPanel === i;
            const pulse = 0.5 + 0.5 * Math.sin(frame * 0.14 + i * 0.8);

            return (
              <div
                key={panel.id}
                style={{
                  background: isActive
                    ? `radial-gradient(ellipse at 20% 20%, ${panel.color}28, rgba(5,7,13,0.92))`
                    : "rgba(5,7,13,0.7)",
                  border: `${isActive ? 2 : 1}px solid ${panel.color}${isActive ? "CC" : "33"}`,
                  borderRadius: 20,
                  padding: `${SPACING.xl}px`,
                  boxShadow: isActive ? `0 0 ${32 * pulse}px ${panel.color}44` : "none",
                  transform: isActive ? "scale(1.03)" : "scale(1)",
                  transition: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: SPACING.md,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: SPACING.md }}>
                  <div style={{
                    fontSize: 28,
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: `${panel.color}${isActive ? "33" : "11"}`,
                    border: `1px solid ${panel.color}${isActive ? "88" : "33"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
                    {panel.icon}
                  </div>
                  <div>
                    <div style={{
                      fontFamily: TYPOGRAPHY.fontFamily,
                      fontSize: 20,
                      fontWeight: 800,
                      color: isActive ? "#FFFFFF" : "#9CA3AF",
                    }}>
                      {panel.title}
                    </div>
                    <div style={{
                      fontFamily: TYPOGRAPHY.fontFamily,
                      fontSize: 15,
                      color: isActive ? panel.color : "#4B5563",
                    }}>
                      {panel.tagline}
                    </div>
                  </div>
                </div>

                {/* Bullet points — only visible on active panel */}
                {isActive && (
                  <div style={{ display: "flex", flexDirection: "column", gap: SPACING.sm }}>
                    <div style={{
                      height: 1,
                      background: `linear-gradient(90deg, ${panel.color}66, transparent)`,
                    }} />
                    {panel.bullets.map((b, bi) => {
                      const bO = interpolate(
                        frame,
                        [P1_END + spotlightPanel * 68 + bi * 12, P1_END + spotlightPanel * 68 + bi * 12 + 18],
                        [0, 1],
                        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                      );
                      return (
                        <div key={b} style={{ opacity: bO, display: "flex", alignItems: "center", gap: SPACING.sm }}>
                          <div style={{
                            width: 6, height: 6, borderRadius: "50%",
                            background: panel.color,
                            flexShrink: 0,
                          }} />
                          <div style={{
                            fontFamily: TYPOGRAPHY.fontFamily,
                            fontSize: 20,
                            color: "#D1D5DB",
                          }}>{b}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* ── P3: SCALABLE / TRUSTED / PRODUCTION READY ───────────────── */}
      <AbsoluteFill
        style={{
          opacity: p3O,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 100,
          paddingBottom: 80,
          gap: SPACING.xxxl,
        }}
      >
        {/* Particle background — words emerge from scatter */}
        <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          width={1920} height={1080}>
          {Array.from({ length: 40 }, (_, i) => {
            const px = ((i * 173.3) % 1920);
            const py = ((i * 97.1 + frame * 0.3) % 1080);
            const size = 1.5 + (i % 3) * 1;
            return (
              <circle key={i} cx={px} cy={py} r={size}
                fill={TINT}
                opacity={0.12 + 0.08 * Math.sin(frame * 0.05 + i * 0.4)}
              />
            );
          })}
        </svg>

        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: 4,
          color: "#9CA3AF",
          textTransform: "uppercase",
        }}>
          The platform enables
        </div>

        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: SPACING.xl,
        }}>
          {SCALE_WORDS.map((sw) => {
            const wordO = interpolate(frame, [sw.start, sw.start + 25], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const wordScale = interpolate(frame, [sw.start, sw.start + 25], [0.8, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const wPulse = 0.45 + 0.55 * Math.sin(frame * 0.13 + sw.start * 0.01);
            return (
              <div key={sw.word} style={{
                opacity: wordO,
                transform: `scale(${wordScale})`,
              }}>
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamily,
                  fontSize: 64,
                  fontWeight: 900,
                  color: sw.color,
                  letterSpacing: 8,
                  textTransform: "uppercase",
                  textShadow: `0 0 ${40 * wPulse}px ${sw.color}, 0 0 5px #000`,
                  textAlign: "center",
                }}>
                  {sw.word}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: 3,
          color: "#6B7280",
          textTransform: "uppercase",
        }}>
          enterprise AI deployment
        </div>
      </AbsoluteFill>

      {/* ── P4: FINAL END CARD ───────────────────────────────────────── */}
      <AbsoluteFill
        style={{
          opacity: p4O,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 100,
          paddingBottom: 80,
          gap: SPACING.xl,
        }}
      >
        {/* Subtle pulse rings */}
        <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} width={1920} height={1080}>
          {[0, 1, 2].map((ring) => {
            const rp = ((frame - P3_END + ring * 30) % 90) / 90;
            return (
              <circle key={ring} cx={960} cy={540} r={rp * 500}
                fill="none" stroke={TINT} strokeWidth={1.5}
                opacity={(1 - rp) * 0.35}
              />
            );
          })}
        </svg>

        {/* AutoRAG logo glow */}
        <div style={{
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${TINT} 0%, ${TINT}44 60%, transparent 100%)`,
          boxShadow: `0 0 ${50 * glowPulse}px ${TINT}, 0 0 ${100 * glowPulse}px ${TINT}33`,
          marginBottom: SPACING.lg,
        }} />

        {/* AUTORAG ARCHITECT */}
        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 64,
          fontWeight: 900,
          letterSpacing: 6,
          textTransform: "uppercase",
          textShadow: `0 0 ${36 * glowPulse}px ${TINT}, 0 0 5px #000`,
          textAlign: "center",
        }}>
          <span style={{ color: "#F97316" }}>AUTO</span>
          <span style={{ color: "#7C3AED" }}>RAG</span>
          {" "}
          <span style={{ color: "#FFFFFF" }}>ARCHITECT</span>
        </div>

        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 24,
          fontWeight: 600,
          color: "#D1D5DB",
          letterSpacing: 4,
          textTransform: "uppercase",
        }}>
          Enterprise AI. Operationalised.
        </div>

        {/* Divider */}
        <div style={{
          width: 400,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${TINT}88, transparent)`,
          margin: `${SPACING.lg}px 0`,
        }} />

        {/* Next Presentation callout */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: SPACING.sm,
          padding: `${SPACING.lg}px ${SPACING.xxxl}px`,
          background: `${TINT}11`,
          border: `1px solid ${TINT}44`,
          borderRadius: 16,
          boxShadow: `0 0 ${20 * glowPulse}px ${TINT}22`,
        }}>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: 4,
            color: TINT,
            textTransform: "uppercase",
          }}>
            Next Presentation
          </div>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 22,
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: 1,
          }}>
            Product Features & Platform Experience
          </div>
        </div>

        {/* Status cursor */}
        {frame > 790 && (
          <div style={{
            position: "absolute",
            bottom: 96,
            fontFamily: TYPOGRAPHY.fontFamilyMono,
            fontSize: 17,
            color: TINT,
            letterSpacing: 3,
            opacity: interpolate(frame, [790, 805], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}>
            {"> STATUS: READY FOR DEMONSTRATION"}
            <span style={{ opacity: cursorVisible ? 1 : 0 }}>█</span>
          </div>
        )}
      </AbsoluteFill>

      {/* Fade to black */}
      <AbsoluteFill style={{
        background: "#000000",
        opacity: blackout,
        pointerEvents: "none",
      }} />
    </SceneBase>
  );
};
