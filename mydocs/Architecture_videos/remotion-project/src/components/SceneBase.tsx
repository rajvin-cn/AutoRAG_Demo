/**
 * SceneBase  pure code-driven scene wrapper. No PNG backgrounds.
 *
 * Every scene gets:
 *  - Deep cinematic gradient background
 *  - Slow-drifting grid (depth)
 *  - Soft radial aura in scene tint
 *  - Optional particle field
 *  - Top header bar with scene name + timecode
 *  - Lower-third caption tied to active narration cue
 *  - Fade in/out at scene boundaries
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { type Scene } from "../hooks/useVoiceoverCue";
import { AnimatedGrid, ParticleField, RadialAura } from "./graphics";
import { PresenterBadge } from "./PresenterBadge";

/** One-line key message shown in the footer of each scene */
const KEY_MESSAGES: Record<string, string> = {
  scene0:  "Autonomous Enterprise AI · Architecture Deep Dive",
  scene1:  "Static AI degrades silently — AutoRAG Architect self-heals in production",
  scene2:  "9-agent closed loop: Build → Evaluate → Diagnose → Improve → Deploy",
  scene3:  "PII-safe ingestion with semantic chunking — every document, every format",
  scene4:  "6-stage retrieval: HyDE + Dense + BM25 + Cross-Encoder → Recall@5 ≥ 0.85",
  scene5:  "Unified Score gate: Faithfulness < 0.5 is a hard block — no exceptions",
  scene6:  "Observer → Diagnoser → Improver → Deployer: the autonomous improvement loop",
  scene7:  "8-stage CI/CD · Blue/Green ECS deploy · Auto-rollback in 10 minutes",
  scene8:  "Presidio PII masking · Adversarial Q&A · Zero-tolerance hallucination policy",
  scene9:  "CloudWatch + X-Ray + Sentry — full observability across every agent hop",
  scene10: "VS Code extension + Dashboard — retrieval intelligence at your fingertips",
  scene11: "Enterprise-ready: Multi-tenant · Audit-logged · Governance-gated · Scalable",
  scene12: "Next session: Product features, enterprise capabilities, operational dashboards",
};

interface SceneBaseProps {
  scene: Scene;
  /** Scene tint colour used by grid, aura, and gradients */
  tint?: string;
  /** Show floating particles (default true) */
  particles?: boolean;
  /** Background visual layer (rendered between grid and content) */
  decoration?: React.ReactNode;
  /** @deprecated kept for API compat  captions are removed globally */
  noCaption?: boolean;
  children?: React.ReactNode;
}

export const SceneBase: React.FC<SceneBaseProps> = ({
  scene,
  tint = COLORS.primary,
  particles = true,
  decoration,
  children,
}) => {
  const frame = useCurrentFrame();
  const totalLocal = scene.endFrame - scene.startFrame;

  // Scene fade in (first 30 frames) & out (last 30 frames)
  const opacity = interpolate(
    frame,
    [0, 30, totalLocal - 30, totalLocal],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Header slide-down
  const headerY = interpolate(frame, [0, 24], [-60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity, fontFamily: TYPOGRAPHY.fontFamily }}>
      {/* Cinematic gradient base */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${COLORS.bg} 0%, #0A0F1E 50%, ${COLORS.bg} 100%)`,
        }}
      />

      {/* Code-driven background stack */}
      <AnimatedGrid color={tint} opacity={0.07} />
      <RadialAura color={tint} />
      {particles && <ParticleField color={tint} count={40} seed={scene.id} />}

      {/* Scene-specific decorative layer (orbits, pipelines, galaxies, etc.) */}
      {decoration && <AbsoluteFill>{decoration}</AbsoluteFill>}

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      {/* Top header bar */}
      {(() => {
        const glowPulse = 0.5 + 0.5 * Math.sin(frame * 0.14);
        return (
          <div style={{
            position: "absolute",
            top: 0, left: 0, right: 0,
            height: 88,
            transform: `translateY(${headerY}px)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `0 ${SPACING.xxxl}px`,
            background: "rgba(5,7,13,0.95)",
            borderBottom: `2px solid ${tint}88`,
            backdropFilter: "blur(16px)",
            zIndex: 10,
            boxShadow: `0 4px 40px ${tint}28`,
          }}>
            {/* Brand — left */}
            <div style={{
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 3,
              color: "#FFFFFF",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: 12,
              textShadow: `0 0 ${16 * glowPulse}px ${COLORS.accent}, 0 0 2px #000`,
            }}>
              <span style={{
                width: 10, height: 10,
                background: COLORS.accent,
                boxShadow: `0 0 ${14 * glowPulse}px ${COLORS.accent}`,
                borderRadius: 2,
                display: "inline-block",
              }} />
              <span style={{ color: COLORS.accent }}>AutoRAG</span>
              <span style={{ color: "#FFFFFF" }}>Architect</span>
            </div>

            {/* Scene name — centre */}
            <div style={{
              fontSize: 24,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: 2,
              textTransform: "uppercase",
              textShadow: `0 0 ${20 * glowPulse}px ${tint}, 0 0 3px #000`,
            }}>
              {scene.name}
            </div>

            {/* Timecode — right */}
            <div style={{
              fontFamily: TYPOGRAPHY.fontFamilyMono,
              fontSize: 16,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: 1,
              textShadow: "0 0 4px #000",
            }}>
              {scene.timecode}
            </div>
          </div>
        );
      })()}

      {/* Scene-specific content */}
      <AbsoluteFill style={{ zIndex: 5 }}>{children}</AbsoluteFill>

      {/* Presenter badge  top-right, every scene */}
      <PresenterBadge />

      {/* Review badge removed — was for dev only */}

      {/* Key message footer strip */}
      {(() => {
        const glowPulse = 0.5 + 0.5 * Math.sin(frame * 0.12);
        const dotPulse  = 0.4 + 0.6 * Math.sin(frame * 0.18);
        return (
          <div style={{
            position: "absolute",
            bottom: 0, left: 0, right: 0,
            height: 72,
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(5,7,13,0.96)",
            borderTop: `2px solid ${tint}88`,
            backdropFilter: "blur(10px)",
            gap: SPACING.lg,
            boxShadow: `0 -4px 40px ${tint}28`,
          }}>
            {/* Left dot */}
            <div style={{
              width: 12, height: 12, borderRadius: "50%",
              background: tint,
              boxShadow: `0 0 ${18 * dotPulse}px ${tint}`,
              flexShrink: 0,
            }} />
            {/* Key message text — always white, glow in tint */}
            <div style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 22,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: 1.2,
              textAlign: "center",
              textShadow: `0 0 ${22 * glowPulse}px ${tint}, 0 0 4px #000`,
            }}>
              {KEY_MESSAGES[scene.id] ?? scene.name}
            </div>
            {/* Right dot */}
            <div style={{
              width: 12, height: 12, borderRadius: "50%",
              background: tint,
              boxShadow: `0 0 ${18 * dotPulse}px ${tint}`,
              flexShrink: 0,
            }} />
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
