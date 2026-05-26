/**
 * PresenterBadge  top-right pill on every scene.
 * Shows presenter photo + name + LIVE blinking indicator.
 * The green dot pulses and "LIVE" text hard-blinks at ~1.5 s cycle
 * to suggest the presenter is actively speaking.
 */
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, TYPOGRAPHY } from "../design-system";

export const PresenterBadge: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade in over first 30 frames
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Hard blink  ~1.5 s cycle at 30 fps (90 frames): ON for 1 s, dim for 0.5 s
  const blinkPhase = (frame % 90) / 90;
  const liveOn = blinkPhase < 0.66;

  // Smooth glow pulse on the dot  slower wave
  const dotGlow = 0.5 + 0.5 * Math.sin((frame / 45) * Math.PI);

  const accent = COLORS.accent; // orange brand

  return (
    <div
      style={{
        position: "absolute",
        top: 14,
        right: 32,
        zIndex: 20,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "6px 14px 6px 6px",
        background:
          "linear-gradient(135deg, rgba(15,23,42,0.70), rgba(5,7,13,0.50))",
        backdropFilter: "blur(14px)",
        border: `1px solid ${accent}44`,
        borderRadius: 999,
        opacity,
      }}
    >
      {/* Presenter avatar */}
      <img
        src={staticFile("presenter.jpg")}
        alt="Mahesh Kumar"
        style={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          objectFit: "cover",
          border: `2px solid ${accent}cc`,
          boxShadow: `0 0 12px ${accent}55`,
        }}
      />

      {/* Name */}
      <div
        style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 13,
          fontWeight: 700,
          color: COLORS.text,
          letterSpacing: 1.5,
          textTransform: "uppercase",
        }}
      >
        Mahesh Kumar
      </div>

      {/* Divider + LIVE indicator */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          paddingLeft: 10,
          borderLeft: `1px solid ${accent}33`,
        }}
      >
        {/* Pulsing dot */}
        <div
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: COLORS.success,
            boxShadow: `0 0 ${6 + dotGlow * 14}px ${COLORS.success}, 0 0 ${12 + dotGlow * 20}px ${COLORS.success}88`,
            opacity: liveOn ? 1 : 0.22,
            transition: "opacity 0.05s",
          }}
        />
        {/* LIVE text */}
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 11,
            fontWeight: 900,
            color: COLORS.success,
            letterSpacing: 3,
            textTransform: "uppercase",
            textShadow: `0 0 8px ${COLORS.success}`,
            opacity: liveOn ? 1 : 0.18,
          }}
        >
          LIVE
        </div>
      </div>
    </div>
  );
};
