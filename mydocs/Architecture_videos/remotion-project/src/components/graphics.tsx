/**
 * Pure-code visual primitives for AutoRAG Architect scenes.
 * No PNGs. Everything is SVG / DOM driven by useCurrentFrame.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { COLORS } from "../design-system";

// -------------------------------------------------------------------------
// AnimatedGrid  slow-drifting orthogonal grid (cinematic depth)
// -------------------------------------------------------------------------
export const AnimatedGrid: React.FC<{ color?: string; opacity?: number }> = ({
  color = COLORS.primary,
  opacity = 0.08,
}) => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.3) % 80;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `
          linear-gradient(0deg, ${color}${alpha(opacity)} 1px, transparent 1px),
          linear-gradient(90deg, ${color}${alpha(opacity)} 1px, transparent 1px)
        `,
        backgroundSize: "80px 80px",
        backgroundPosition: `${offset}px ${offset}px`,
      }}
    />
  );
};

// -------------------------------------------------------------------------
// RadialAura  soft animated glow from screen center
// -------------------------------------------------------------------------
export const RadialAura: React.FC<{ color?: string }> = ({
  color = COLORS.primary,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin((frame / 90) * Math.PI);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 45%, ${color}${alpha(
          0.25 + pulse * 0.15
        )} 0%, transparent 60%)`,
      }}
    />
  );
};

// -------------------------------------------------------------------------
// ParticleField  floating dots, deterministic seeded
// -------------------------------------------------------------------------
export const ParticleField: React.FC<{
  count?: number;
  color?: string;
  seed?: string;
  speed?: number;
}> = ({ count = 60, color = COLORS.primaryGlow, seed = "p", speed = 0.4 }) => {
  const frame = useCurrentFrame();
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: random(`${seed}x${i}`) * 1920,
        y: random(`${seed}y${i}`) * 1080,
        r: 1 + random(`${seed}r${i}`) * 2,
        phase: random(`${seed}p${i}`) * Math.PI * 2,
      })),
    [count, seed]
  );
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {particles.map((p, i) => {
          const t = frame * speed * 0.02 + p.phase;
          const y = (p.y + Math.sin(t) * 20 + 1080) % 1080;
          const alpha = 0.3 + 0.4 * Math.sin(t * 1.3);
          return (
            <circle
              key={i}
              cx={p.x}
              cy={y}
              r={p.r}
              fill={color}
              opacity={alpha}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// -------------------------------------------------------------------------
// OrbitingNodes  N nodes orbiting a center point, optional connecting lines
// -------------------------------------------------------------------------
interface OrbitingNodesProps {
  count: number;
  radius?: number;
  cx?: number;
  cy?: number;
  nodeRadius?: number;
  color?: string;
  centerColor?: string;
  rotateSpeed?: number; // degrees per frame
  showCenter?: boolean;
  showLines?: boolean;
  labels?: string[];
}

export const OrbitingNodes: React.FC<OrbitingNodesProps> = ({
  count,
  radius = 220,
  cx = 960,
  cy = 540,
  nodeRadius = 18,
  color = COLORS.primaryGlow,
  centerColor = COLORS.accent,
  rotateSpeed = 0.08,
  showCenter = true,
  showLines = true,
  labels,
}) => {
  const frame = useCurrentFrame();
  const baseAngle = frame * rotateSpeed;

  const nodes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (360 / count) * i;
        return { idx: i, baseDeg: a };
      }),
    [count]
  );

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
    >
      {/* Connecting lines */}
      {showLines &&
        nodes.map((n) => {
          const deg = n.baseDeg + baseAngle;
          const rad = (deg * Math.PI) / 180;
          const x = cx + Math.cos(rad) * radius;
          const y = cy + Math.sin(rad) * radius;
          const fade = 0.25 + 0.2 * Math.sin((frame + n.idx * 15) * 0.1);
          return (
            <line
              key={`l${n.idx}`}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke={color}
              strokeWidth={1}
              opacity={fade}
              strokeDasharray="4 6"
            />
          );
        })}

      {/* Center node */}
      {showCenter && (
        <>
          <circle cx={cx} cy={cy} r={36} fill={`${centerColor}22`} />
          <circle
            cx={cx}
            cy={cy}
            r={22}
            fill={centerColor}
            opacity={0.9}
            style={{ filter: `drop-shadow(0 0 14px ${centerColor})` }}
          />
        </>
      )}

      {/* Orbiting nodes */}
      {nodes.map((n) => {
        const deg = n.baseDeg + baseAngle;
        const rad = (deg * Math.PI) / 180;
        const x = cx + Math.cos(rad) * radius;
        const y = cy + Math.sin(rad) * radius;
        const pulse = 0.7 + 0.3 * Math.sin((frame + n.idx * 12) * 0.12);
        return (
          <g key={`n${n.idx}`}>
            <circle
              cx={x}
              cy={y}
              r={nodeRadius + 8}
              fill={`${color}22`}
            />
            <circle
              cx={x}
              cy={y}
              r={nodeRadius}
              fill={color}
              opacity={pulse}
              style={{ filter: `drop-shadow(0 0 8px ${color})` }}
            />
            {labels && labels[n.idx] && (
              <text
                x={x}
                y={y + nodeRadius + 18}
                textAnchor="middle"
                fontSize={11}
                fontFamily="Inter, sans-serif"
                fontWeight={600}
                fill={COLORS.text}
                opacity={0.85}
              >
                {labels[n.idx]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// -------------------------------------------------------------------------
// FlowingPipeline  animated dots traveling through N stage boxes
// -------------------------------------------------------------------------
export const FlowingPipeline: React.FC<{
  cy?: number;
  startX?: number;
  endX?: number;
  color?: string;
  dotCount?: number;
  speed?: number;
}> = ({
  cy = 540,
  startX = 200,
  endX = 1720,
  color = COLORS.primaryGlow,
  dotCount = 8,
  speed = 0.5,
}) => {
  const frame = useCurrentFrame();
  const width = endX - startX;
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", pointerEvents: "none" }}
    >
      <line
        x1={startX}
        y1={cy}
        x2={endX}
        y2={cy}
        stroke={color}
        strokeWidth={1.5}
        strokeDasharray="6 6"
        opacity={0.3}
      />
      {Array.from({ length: dotCount }, (_, i) => {
        const phase = (frame * speed + (i * width) / dotCount) % width;
        const x = startX + phase;
        return (
          <circle
            key={i}
            cx={x}
            cy={cy}
            r={4}
            fill={color}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        );
      })}
    </svg>
  );
};

// -------------------------------------------------------------------------
// GlitchOverlay  momentary red noise/glitch (for scene 1 errors)
// -------------------------------------------------------------------------
export const GlitchOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
  color?: string;
}> = ({ startFrame, endFrame, color = COLORS.error }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;
  const intensity = interpolate(
    frame,
    [startFrame, (startFrame + endFrame) / 2, endFrame],
    [0, 0.7, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const bars = Array.from({ length: 12 }, (_, i) => {
    const y = (random(`g${i}${frame}`) * 1080) | 0;
    const h = 4 + random(`gh${i}${frame}`) * 12;
    return { y, h };
  });
  return (
    <AbsoluteFill style={{ opacity: intensity, mixBlendMode: "screen" }}>
      <svg width={1920} height={1080}>
        {bars.map((b, i) => (
          <rect
            key={i}
            x={0}
            y={b.y}
            width={1920}
            height={b.h}
            fill={color}
            opacity={0.4}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// -------------------------------------------------------------------------
// LoopArrows  single arrow traveling around a circle, blinking glow
// -------------------------------------------------------------------------
export const LoopArrows: React.FC<{
  cx?: number;
  cy?: number;
  radius?: number;
  color?: string;
  speed?: number;
}> = ({ cx = 960, cy = 540, radius = 280, color = COLORS.success, speed = 0.5 }) => {
  const frame = useCurrentFrame();

  // Arrow tip travels counter-clockwise around circle (start at top = -90°)
  const angleDeg = (frame * speed) % 360 - 90;
  const angleRad = (angleDeg * Math.PI) / 180;

  // Arrowhead tip position
  const tipX = cx + Math.cos(angleRad) * radius;
  const tipY = cy + Math.sin(angleRad) * radius;

  // Tail: 28px behind the tip along the tangent (direction of travel)
  const tailRad = angleRad - 0.08;
  const tailX = cx + Math.cos(tailRad) * radius;
  const tailY = cy + Math.sin(tailRad) * radius;

  // Blink / glow pulse
  const blink = 0.55 + 0.45 * Math.sin(frame * 0.18);
  const glowPx = 6 + blink * 10;

  // Trail: fading arc segments behind the arrow
  const trailCount = 6;

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", overflow: "visible", pointerEvents: "none" }}
    >
      <defs>
        <marker id="sarrow" markerWidth={9} markerHeight={9} refX={7} refY={4.5} orient="auto">
          <polygon points="0 0, 9 4.5, 0 9" fill={color} opacity={0.95} />
        </marker>
      </defs>

      {/* Orbit ring — subtle dashed */}
      <circle
        cx={cx} cy={cy} r={radius}
        fill="none"
        stroke={color}
        strokeOpacity={0.15}
        strokeWidth={1.5}
        strokeDasharray="6 12"
      />

      {/* Fading trail segments */}
      {Array.from({ length: trailCount }, (_, t) => {
        const trailOffset = (t + 1) * 0.06;
        const a1 = angleRad - trailOffset - 0.04;
        const a2 = angleRad - trailOffset;
        const x1 = cx + Math.cos(a1) * radius;
        const y1 = cy + Math.sin(a1) * radius;
        const x2 = cx + Math.cos(a2) * radius;
        const y2 = cy + Math.sin(a2) * radius;
        const trailOpacity = ((trailCount - t) / trailCount) * 0.4 * blink;
        return (
          <line key={t}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={color} strokeWidth={2 + (trailCount - t) * 0.3}
            opacity={trailOpacity} strokeLinecap="round"
          />
        );
      })}

      {/* Main arrow */}
      <line
        x1={tailX} y1={tailY}
        x2={tipX}  y2={tipY}
        stroke={color}
        strokeWidth={3.5}
        opacity={0.7 + blink * 0.3}
        strokeLinecap="round"
        markerEnd="url(#sarrow)"
        style={{ filter: `drop-shadow(0 0 ${glowPx}px ${color})` }}
      />

      {/* Bright glow dot at tip */}
      <circle cx={tipX} cy={tipY} r={6}
        fill={color} opacity={0.5 + blink * 0.5}
        style={{ filter: `drop-shadow(0 0 ${glowPx}px ${color})` }}
      />
    </svg>
  );
};

// -------------------------------------------------------------------------
// VectorGalaxy  clustered 3D-ish point cloud (scene 4 vector search)
// -------------------------------------------------------------------------
export const VectorGalaxy: React.FC<{
  cx?: number;
  cy?: number;
  count?: number;
  color?: string;
  highlight?: string;
}> = ({
  cx = 960,
  cy = 540,
  count = 220,
  color = COLORS.primaryGlow,
  highlight = COLORS.accent,
}) => {
  const frame = useCurrentFrame();
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = random(`a${i}`) * Math.PI * 2;
        const dist = Math.pow(random(`d${i}`), 0.7) * 360;
        const z = random(`z${i}`);
        const isHit = random(`h${i}`) > 0.92;
        return { angle, dist, z, isHit };
      }),
    [count]
  );
  const rot = frame * 0.002;
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", pointerEvents: "none" }}
    >
      {stars.map((s, i) => {
        const a = s.angle + rot;
        const x = cx + Math.cos(a) * s.dist;
        const y = cy + Math.sin(a) * s.dist * 0.6;
        const r = 1 + s.z * 2.5;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill={s.isHit ? highlight : color}
            opacity={s.isHit ? 0.95 : 0.25 + s.z * 0.4}
            style={
              s.isHit ? { filter: `drop-shadow(0 0 6px ${highlight})` } : undefined
            }
          />
        );
      })}
    </svg>
  );
};

// -------------------------------------------------------------------------
// Sparkline  animated mini line-chart drawing in
// -------------------------------------------------------------------------
export const Sparkline: React.FC<{
  values: number[];
  width: number;
  height: number;
  color?: string;
  drawIn?: { start: number; end: number };
}> = ({ values, width, height, color = COLORS.primaryGlow, drawIn }) => {
  const frame = useCurrentFrame();
  const progress = drawIn
    ? interpolate(frame, [drawIn.start, drawIn.end], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const n = Math.max(2, Math.floor(values.length * progress));
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = Math.max(0.0001, max - min);
  const path = values
    .slice(0, n)
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const fillPath = `${path} L ${(((n - 1) / (values.length - 1)) * width).toFixed(1)} ${height} L 0 ${height} Z`;
  return (
    <svg width={width} height={height}>
      <path d={fillPath} fill={`${color}22`} />
      <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
};

// -------------------------------------------------------------------------
// ClosedLoopDiagram  animated 5-stage circular loop for Scene 6.
// Observer ? Diagnoser ? Improver ? Evaluator ? Deployer
// with a traveling dot and per-stage glow highlight.
// -------------------------------------------------------------------------
export const ClosedLoopDiagram: React.FC<{
  radius?: number;
  activeStage?: number; // 0-4, highlights that node
}> = ({ radius = 260, activeStage = -1 }) => {
  const frame = useCurrentFrame();

  const STAGES = [
    { label: "Observer",  color: "#00E5FF", angle: 270 },
    { label: "Diagnoser", color: "#F59E0B", angle: 342 },
    { label: "Improver",  color: "#10B981", angle: 54  },
    { label: "Evaluator", color: "#A78BFA", angle: 126 },
    { label: "Deployer",  color: "#F97316", angle: 198 },
  ];

  // Dot travels full circle every 150 frames
  const dotProgress = (frame % 150) / 150;
  const dotAngleDeg = dotProgress * 360 - 90;
  const dotRad = (dotAngleDeg * Math.PI) / 180;
  const dotX = Math.cos(dotRad) * radius;
  const dotY = Math.sin(dotRad) * radius;

  const size = radius * 2 + 200;
  const offset = radius + 100;

  return (
    <svg
      style={{ overflow: "visible", display: "block" }}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
    >
      {/* Base ring */}
      <circle cx={offset} cy={offset} r={radius} fill="none" stroke="#1F2937" strokeWidth={2} />

      {/* Traveling dot */}
      <circle cx={offset + dotX} cy={offset + dotY} r={7} fill="#00E5FF" opacity={0.9} />
      <circle cx={offset + dotX} cy={offset + dotY} r={16} fill="none" stroke="#00E5FF" strokeWidth={1} opacity={0.3} />

      {/* Stage nodes */}
      {STAGES.map((s, i) => {
        const rad = (s.angle * Math.PI) / 180;
        const x = offset + Math.cos(rad) * radius;
        const y = offset + Math.sin(rad) * radius;
        const isActive = activeStage === i;
        const pulse = Math.sin(frame * 0.08 + i) * 0.15 + 0.85;

        // Label offset  push outward from centre
        const lx = offset + Math.cos(rad) * (radius + 44);
        const ly = offset + Math.sin(rad) * (radius + 44);

        return (
          <g key={s.label}>
            {/* Glow ring */}
            <circle cx={x} cy={y} r={isActive ? 28 : 18}
              fill={s.color} opacity={isActive ? 0.22 * pulse : 0.08} />
            {/* Node */}
            <circle cx={x} cy={y} r={13}
              fill={s.color} opacity={isActive ? 0.95 : 0.5} />
            {/* Label */}
            <text x={lx} y={ly}
              textAnchor="middle" dominantBaseline="middle"
              fill={s.color}
              fontSize={13} fontWeight={700}
              fontFamily="Inter, sans-serif"
              opacity={isActive ? 1 : 0.75}
            >{s.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

// utility ----------------------------------------------------------------
function alpha(a: number): string {
  const hex = Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, "0");
  return hex;
}
