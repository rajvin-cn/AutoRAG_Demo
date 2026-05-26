import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";

/** Cinematic radial gradient background. */
export const CinematicBackground: React.FC<{
  tint?: string;
  intensity?: number;
}> = ({ tint = COLORS.primary, intensity = 0.35 }) => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 40%, ${tint}${alpha(
          intensity
        )} 0%, ${COLORS.bg} 65%, ${COLORS.bg} 100%)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 80px), repeating-linear-gradient(90deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 80px)",
        }}
      />
    </AbsoluteFill>
  );
};

const alpha = (a: number): string => {
  const hex = Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, "0");
  return hex;
};

/** Subtle fade-in wrapper driven by current frame. */
export const FadeIn: React.FC<{
  from: number;
  duration?: number;
  children: React.ReactNode;
  translateY?: number;
}> = ({ from, duration = 24, children, translateY = 24 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [from, from + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [from, from + duration], [translateY, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ opacity: o, transform: `translateY(${y}px)` }}>
      {children}
    </div>
  );
};

/** Brand chip  "AUTORAG ARCHITECT" lockup, orange (Rule 25). */
export const BrandLockup: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: SPACING.sm,
      fontFamily: TYPOGRAPHY.fontFamily,
      fontSize: size,
      fontWeight: 800,
      letterSpacing: 2.5,
      color: COLORS.accent,
      textTransform: "uppercase",
    }}
  >
    <span
      style={{
        width: 10,
        height: 10,
        background: COLORS.accent,
        boxShadow: `0 0 14px ${COLORS.accent}`,
        borderRadius: 2,
      }}
    />
    AutoRAG Architect
  </div>
);

/** Cinematic title block used by most scenes. */
export const SceneTitle: React.FC<{
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}> = ({ eyebrow, title, subtitle, align = "center" }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: align === "center" ? "center" : "flex-start",
      gap: SPACING.lg,
      textAlign: align,
      maxWidth: 1400,
    }}
  >
    {eyebrow && (
      <div
        style={{
          ...TYPOGRAPHY.label,
          color: COLORS.primaryGlow,
        }}
      >
        {eyebrow}
      </div>
    )}
    <h1
      style={{
        ...TYPOGRAPHY.display,
        color: COLORS.text,
        margin: 0,
        fontFamily: TYPOGRAPHY.fontFamily,
        textShadow: `0 0 80px ${COLORS.primary}66`,
      }}
    >
      {title}
    </h1>
    {subtitle && (
      <p
        style={{
          ...TYPOGRAPHY.body,
          color: COLORS.textMuted,
          margin: 0,
          maxWidth: 1100,
          fontFamily: TYPOGRAPHY.fontFamily,
        }}
      >
        {subtitle}
      </p>
    )}
  </div>
);

/** Lower-third narration caption  frame-driven, no CSS animations. */
export const NarrationCaption: React.FC<{ text?: string }> = ({ text }) => {
  if (!text || text.startsWith("[")) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 50,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "rgba(5,7,13,0.72)",
          border: `1px solid ${COLORS.panelBorder}`,
          borderLeft: `4px solid ${COLORS.accent}`,
          padding: `${SPACING.md}px ${SPACING.xl}px`,
          borderRadius: 8,
          maxWidth: 1500,
          color: COLORS.text,
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 26,
          lineHeight: 1.35,
          fontWeight: 500,
          textAlign: "center",
          backdropFilter: "blur(8px)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Centered content frame used by every scene. */
export const SceneShell: React.FC<{
  children: React.ReactNode;
  tint?: string;
}> = ({ children, tint }) => (
  <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.fontFamily }}>
    <CinematicBackground tint={tint} />
    <AbsoluteFill
      style={{
        padding: 80,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <BrandLockup />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
        }}
      >
        {children}
      </div>
      <div
        style={{
          ...TYPOGRAPHY.label,
          color: COLORS.textDim,
          opacity: 0.7,
        }}
      >
        v2.4  9-Agent Loop  Closed-loop RAG
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Pill of stats / agent steps. */
export const StatPill: React.FC<{
  label: string;
  value: string;
  color?: string;
}> = ({ label, value, color = COLORS.primaryGlow }) => (
  <div
    style={{
      background: COLORS.panel,
      border: `1px solid ${COLORS.panelBorder}`,
      borderRadius: 12,
      padding: `${SPACING.md}px ${SPACING.xl}px`,
      display: "flex",
      flexDirection: "column",
      gap: SPACING.xs,
      minWidth: 220,
    }}
  >
    <div style={{ ...TYPOGRAPHY.label, color: COLORS.textMuted }}>{label}</div>
    <div
      style={{
        fontSize: 40,
        fontWeight: 700,
        color,
        letterSpacing: -0.5,
      }}
    >
      {value}
    </div>
  </div>
);
