/**
 * Scene 0  Introduction (0:000:48, frames 01440)
 * Title hero + agenda overview. Presenter credit bottom-right.
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { FadeIn } from "./ui";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[0]; // scene0

const AGENDA = [
  "End-to-end system architecture",
  "Multi-agent LangGraph orchestration",
  "RAG pipelines  ingestion, retrieval, generation",
  "Evaluation systems  Unified Score  RAGAS  Adversarial",
  "Governance layers and audit mechanisms",
  "Deployment workflows  8-stage CI/CD  Blue/Green",
  "Enterprise-scale operational capabilities",
];

export const Scene0: React.FC = () => {
  const frame = useCurrentFrame();

  // Title glow pulse
  const titleGlow = interpolate(frame % 120, [0, 60, 120], [0.6, 1, 0.6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Agenda items stagger in after frame 300
  const agendaItems = AGENDA.map((_, i) => ({
    opacity: interpolate(frame, [300 + i * 60, 345 + i * 60], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }),
    x: interpolate(frame, [300 + i * 60, 345 + i * 60], [24, 0], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }),
  }));

  // "Let's begin" line  fades in at frame 1260 (fits within 1440-frame scene)
  const beginO = interpolate(frame, [1260, 1320], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Presenter credit slides in from bottom-right
  const presenterO = interpolate(frame, [60, 120], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const presenterY = interpolate(frame, [60, 120], [16, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <SceneBase scene={SCENE} tint={COLORS.accent} noCaption>
      {/* Scene 0 voiceover  ElevenLabs intro sample */}
      <Audio src={staticFile("audio/scene0-intro_padded.wav")} startFrom={0} volume={1} />

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: `92px ${SPACING.xxxl}px 148px`,
          gap: SPACING.lg,
        }}
      >
        {/* ?? Hero title block ?? */}
        <FadeIn from={0} duration={45}>
          <div style={{ textAlign: "center" }}>
            {/* Line 1  product name */}
            <h1 style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 72,
              fontWeight: 900,
              letterSpacing: 4,
              color: COLORS.accent,
              margin: 0,
              textTransform: "uppercase",
              textShadow: `0 0 ${60 + titleGlow * 60}px ${COLORS.accent}${Math.round(titleGlow * 0.6 * 255).toString(16).padStart(2, "0")}`,
              lineHeight: 1.1,
            }}>
              AutoRAG Architect
            </h1>

            {/* Line 2  session title, equally prominent */}
            <h2 style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 48,
              fontWeight: 800,
              letterSpacing: 6,
              color: COLORS.text,
              margin: 0,
              marginTop: SPACING.sm,
              textTransform: "uppercase",
              textShadow: `0 0 40px ${COLORS.primaryGlow}44`,
              lineHeight: 1.1,
            }}>
              Architecture Deep Dive
            </h2>

            {/* Accent underline */}
            <div style={{
              width: "100%",
              height: 2,
              background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`,
              marginTop: SPACING.lg,
            }} />

            {/* Context line */}
            <FadeIn from={120} duration={45}>
              <p style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 22,
                color: COLORS.textMuted,
                maxWidth: 900,
                textAlign: "center",
                lineHeight: 1.7,
                margin: `${SPACING.lg}px auto 0`,
              }}>
                Following our PRD presentation, this session explains{" "}
                <span style={{ color: COLORS.text, fontWeight: 600 }}>
                  how the platform is designed and engineered
                </span>{" "}
                from a technical perspective.
              </p>
            </FadeIn>
          </div>
        </FadeIn>

        {/* ?? Agenda items ?? */}
        <div style={{
          width: "100%",
          maxWidth: 1100,
          display: "flex",
          flexDirection: "column",
          gap: SPACING.sm,
        }}>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamilyMono,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 3,
            color: COLORS.textDim,
            marginBottom: SPACING.xs,
            opacity: interpolate(frame, [270, 310], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            COVERAGE IN THIS SESSION
          </div>

          {AGENDA.map((item, i) => (
            <div key={item} style={{
              opacity: agendaItems[i].opacity,
              transform: `translateX(${agendaItems[i].x}px)`,
              display: "flex",
              alignItems: "center",
              gap: SPACING.md,
              background: COLORS.panel,
              border: `1px solid ${COLORS.panelBorder}`,
              borderLeft: `3px solid ${COLORS.accent}`,
              borderRadius: 8,
              padding: `${SPACING.sm}px ${SPACING.lg}px`,
            }}>
              <div style={{
                fontFamily: TYPOGRAPHY.fontFamilyMono,
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.accent,
                minWidth: 24,
              }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <div style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 20,
                color: COLORS.text,
                fontWeight: 500,
              }}>
                {item}
              </div>
            </div>
          ))}
        </div>

        {/* ?? "Let's begin" ?? */}
        <div style={{
          opacity: beginO,
          display: "flex",
          alignItems: "center",
          gap: SPACING.md,
        }}>
          <div style={{ height: 1, width: 60, background: `${COLORS.accent}55` }} />
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamilyMono,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: 3,
            color: COLORS.accent,
          }}>
            LET'S BEGIN
          </div>
          <div style={{ height: 1, width: 60, background: `${COLORS.accent}55` }} />
        </div>
      </AbsoluteFill>

      {/* ?? Presenter credit  bottom right ?? */}
      <div style={{
        position: "absolute",
        bottom: 160,
        right: SPACING.xxxl,
        opacity: presenterO,
        transform: `translateY(${presenterY}px)`,
        textAlign: "right",
        zIndex: 25,
      }}>
        <div style={{
          fontFamily: TYPOGRAPHY.fontFamilyMono,
          fontSize: 14,
          fontWeight: 700,
          letterSpacing: 2,
          color: COLORS.textDim,
          marginBottom: 4,
        }}>
          PRESENTED BY
        </div>
        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 22,
          fontWeight: 700,
          color: COLORS.text,
        }}>
          Mahesh Kumar
        </div>
        <div style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 16,
          color: COLORS.textMuted,
          marginTop: 2,
        }}>
          Project Lead  AutoRAG Architect
        </div>
      </div>

    </SceneBase>
  );
};
