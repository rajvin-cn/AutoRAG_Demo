/**
 * Scene 3 — Ingestion Architecture (1:20–2:10, frames 2400–3900)
 *
 * Agent 1: Parse → PII Mask → Chunk → S3 + Qdrant.
 * Shows the ingestion pipeline steps with staggered reveal.
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { FadeIn } from "./ui";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[3]; // scene3

const STEPS = [
  { abbr: "DOC", label: "Document Upload", desc: "PDF / DOCX / TXT / HTML", color: COLORS.primaryGlow },
  { abbr: "OCR", label: "OCR + Parsing", desc: "Unstructured.io extraction", color: COLORS.primary },
  { abbr: "PII", label: "PII Masking", desc: "Microsoft Presidio — mandatory", color: COLORS.error },
  { abbr: "CHK", label: "Smart Chunking", desc: "Semantic · Hierarchical · Late", color: COLORS.warning },
  { abbr: "EMB", label: "Embedding", desc: "OpenAI text-embedding-3-large (1536d)", color: COLORS.success },
  { abbr: "DB", label: "S3 + Qdrant", desc: "Dual-write — raw + vectors", color: COLORS.accent },
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneBase scene={SCENE} tint={COLORS.warning}>
      {/* Scene 3 voiceover */}
      <Audio src={staticFile("audio/scene3-ingestion_padded.wav")} startFrom={0} volume={1} />

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: `92px ${SPACING.xxxl}px 148px`,
          gap: SPACING.md,
        }}
      >
        <FadeIn from={0} duration={45}>
          <div style={{ textAlign: "center" }}>
            <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.warning, marginBottom: SPACING.md }}>
              Agent 01
            </div>
            <h1 style={{ ...TYPOGRAPHY.heading, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.text, margin: 0 }}>
              Ingestion Architecture
            </h1>
            <p style={{ ...TYPOGRAPHY.body, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.textMuted, marginTop: SPACING.md }}>
              Multi-format ingestion · Classification · Smart Chunking · Privacy Enforcement
            </p>
          </div>
        </FadeIn>

        {/* Pipeline flow — 3×2 grid for breathing room */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: SPACING.lg,
          width: "100%",
          maxWidth: 1760,
        }}>
          {STEPS.map((step, i) => {
            const enterFrame = 60 + i * 60;
            const o = interpolate(frame, [enterFrame, enterFrame + 35], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            const y = interpolate(frame, [enterFrame, enterFrame + 35], [20, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            return (
              <div
                key={step.label}
                style={{
                  opacity: o,
                  transform: `translateY(${y}px)`,
                  background: COLORS.panel,
                  border: `1px solid ${step.color}44`,
                  borderTop: `3px solid ${step.color}`,
                  borderRadius: 12,
                  padding: SPACING.xl,
                  textAlign: "center",
                  boxShadow: `0 0 36px ${step.color}22`,
                }}
              >
                <div style={{
                  width: 64, height: 64, borderRadius: "50%",
                  background: `${step.color}20`,
                  border: `2px solid ${step.color}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: TYPOGRAPHY.fontFamilyMono,
                  fontSize: 16, fontWeight: 900, color: step.color,
                  margin: "0 auto", marginBottom: SPACING.md,
                  boxShadow: `0 0 18px ${step.color}44`,
                  letterSpacing: 1,
                }}>{step.abbr}</div>
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamily,
                  fontSize: 24,
                  fontWeight: 700,
                  color: step.color,
                  marginBottom: SPACING.sm,
                  letterSpacing: 0.5,
                }}>{step.label}</div>
                <div style={{
                  fontFamily: TYPOGRAPHY.fontFamily,
                  fontSize: 22,
                  color: COLORS.textMuted,
                  lineHeight: 1.5,
                }}>{step.desc}</div>
              </div>
            );
          })}
        </div>

        {/* Key constraint callout */}
        <FadeIn from={480} duration={45}>
          <div style={{
            background: `${COLORS.error}14`,
            border: `1px solid ${COLORS.error}44`,
            borderLeft: `4px solid ${COLORS.error}`,
            borderRadius: 8,
            padding: `${SPACING.md}px ${SPACING.xl}px`,
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 26,
            color: COLORS.text,
          }}>
            <span style={{ color: COLORS.error, fontWeight: 900 }}>[PII]</span>{" "}<strong style={{ color: COLORS.error }}>Presidio PII masking is mandatory</strong> before any Qdrant write or LLM call — non-bypassable.
          </div>
        </FadeIn>
      </AbsoluteFill>
    </SceneBase>
  );
};

