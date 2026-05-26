/**
 * Scene 1  The Enterprise AI Problem (frames 14403150, 57 s)
 * Cinematic cold open: urgency, pain points, the missing system.
 * SCENES[1]  duration 1710 frames
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { FadeIn } from "./ui";
import { SceneBase } from "./SceneBase";
import { GlitchOverlay } from "./graphics";

const SCENE = SCENES[1]; // scene1  1440-3150
const DURATION = SCENE.endFrame - SCENE.startFrame; // 1710

const PROBLEMS = [
  { text: "Hallucinated facts",   color: COLORS.error   },
  { text: "Outdated information", color: COLORS.warning },
  { text: "Silent degradation",   color: COLORS.error   },
  { text: "Undetected failures",  color: COLORS.warning },
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();

  // Hero block visible entire scene, tiny fade-out at very end
  const heroOpacity = interpolate(frame, [0, 45, DURATION - 60, DURATION - 15], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Problem pills stagger in (frames 240600)
  const pillEntries = PROBLEMS.map((_, i) => ({
    opacity: interpolate(frame, [240 + i * 90, 285 + i * 90], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }),
    y: interpolate(frame, [240 + i * 90, 285 + i * 90], [24, 0], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }),
    scale: interpolate(frame, [240 + i * 90, 285 + i * 90], [0.92, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }),
  }));

  // Consequence paragraph (frame 720)
  const consequenceOpacity = interpolate(frame, [720, 780], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Resolution beat  appears at frame 1080 (~36s), stays till end
  const resolutionOpacity = interpolate(frame, [1080, 1170], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <SceneBase
      scene={SCENE}
      tint={COLORS.error}
      decoration={
        <>
          <GlitchOverlay startFrame={300}  endFrame={360}  />
          <GlitchOverlay startFrame={840}  endFrame={900}  />
          <GlitchOverlay startFrame={1380} endFrame={1440} />
        </>
      }
    >
      <Audio src={staticFile("audio/scene1-vision_padded.wav")} startFrom={0} volume={1} />

      <AbsoluteFill style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: SPACING.lg,
        padding: `92px ${SPACING.xxxl}px 80px`,
      }}>
        {/* ?? Hero statement ?? */}
        <div style={{ opacity: heroOpacity, textAlign: "center" }}>
          <FadeIn from={0} duration={60}>
            <h1 style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 88,
              fontWeight: 900,
              letterSpacing: 2,
              color: COLORS.text,
              margin: 0,
              lineHeight: 1.1,
              textShadow: `0 0 120px ${COLORS.error}55`,
            }}>
              Enterprise AI
            </h1>
          </FadeIn>
          <FadeIn from={30} duration={60}>
            <h2 style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 34,
              fontWeight: 500,
              color: COLORS.textMuted,
              margin: 0,
              marginTop: SPACING.md,
              letterSpacing: 1,
              lineHeight: 1.4,
            }}>
              is unreliable in ways that are <em style={{ color: COLORS.error, fontStyle: "normal", fontWeight: 700 }}>difficult to detect.</em>
            </h2>
          </FadeIn>
        </div>

        {/* ?? Problem pills (22 grid) ?? */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: SPACING.md,
          width: "100%",
          maxWidth: 1000,
        }}>
          {PROBLEMS.map((p, i) => (
            <div key={p.text} style={{
              opacity: pillEntries[i].opacity,
              transform: `translateY(${pillEntries[i].y}px) scale(${pillEntries[i].scale})`,
              background: `${p.color}12`,
              border: `1px solid ${p.color}44`,
              borderLeft: `5px solid ${p.color}`,
              borderRadius: 12,
              padding: `${SPACING.lg}px ${SPACING.xl}px`,
              display: "flex",
              alignItems: "center",
              gap: SPACING.md,
            }}>
              <span style={{
                fontFamily: TYPOGRAPHY.fontFamilyMono,
                fontSize: 18, fontWeight: 900,
                color: p.color,
                background: `${p.color}20`,
                border: `1px solid ${p.color}66`,
                borderRadius: 6,
                padding: "4px 8px",
                letterSpacing: 1,
              }}>
                {p.color === COLORS.error ? "WARN" : "INFO"}
              </span>
              <span style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 26,
                fontWeight: 700,
                color: p.color,
              }}>
                {p.text}
              </span>
            </div>
          ))}
        </div>

        {/* ?? Consequence statement ?? */}
        <div style={{ opacity: consequenceOpacity, width: "100%", maxWidth: 1100 }}>
          <p style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 26,
            color: COLORS.textMuted,
            textAlign: "left",
            margin: 0,
            borderLeft: `4px solid ${COLORS.error}`,
            paddingLeft: SPACING.xl,
            lineHeight: 1.75,
          }}>
            The danger is not simply that AI gets things wrong.{" "}
            <span style={{ color: COLORS.error, fontWeight: 700 }}>
              The danger is that enterprises often do not realise it
            </span>{" "}
            until after a customer is affected, a report is submitted,
            or a regulator starts asking questions.
          </p>
        </div>

        {/* ?? Resolution beat ?? */}
        <div style={{ opacity: resolutionOpacity, textAlign: "center", maxWidth: 1100 }}>
          <div style={{
            fontFamily: TYPOGRAPHY.fontFamilyMono,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 3,
            color: COLORS.primaryGlow,
            marginBottom: SPACING.md,
          }}>
            WHAT IS MISSING
          </div>
          <h2 style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 30,
            fontWeight: 700,
            color: COLORS.accent,
            margin: 0,
            textShadow: `0 0 80px ${COLORS.accent}55`,
            lineHeight: 1.45,
          }}>
            An intelligent system capable of continuously evaluating itself,
            improving itself, and governing itself safely in production.
          </h2>
        </div>
      </AbsoluteFill>
    </SceneBase>
  );
};
