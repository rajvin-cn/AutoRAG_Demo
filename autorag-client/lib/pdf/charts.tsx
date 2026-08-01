/**
 * Native vector charts for the PDF report -- built with @react-pdf/renderer's
 * <Svg>/<Path>/<Rect> primitives so the output is real vector graphics (never
 * a screenshot), per the user's explicit requirement in
 * .claude/docs/roadmap/VERSION_5_ROADMAP.md §26.1.
 */

import { Circle, G, Line, Path, Polygon, Rect, Svg, Text as SvgText } from "@react-pdf/renderer";

import { bandColors, PDF_COLORS } from "@/lib/pdf/theme";
import { scoreBand } from "@/lib/score";

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

/** Describes an SVG arc path from startAngle to endAngle (degrees, 0=top, clockwise). */
function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

/** Unified Score gauge -- a 270-degree arc (matches UnifiedScoreGauge.tsx's
 * on-screen dial), colored by the same deploy/hitl/retry bands as the rest
 * of the app (lib/score.ts), never an independently-invented palette. */
export function UnifiedScoreGaugeSvg({ score, size = 150 }: { score: number; size?: number }) {
  const cx = size / 2;
  const cy = size / 2 + 6;
  const r = size / 2 - 18;
  const startAngle = -135;
  const endAngle = 135;
  const sweep = endAngle - startAngle;
  const valueAngle = startAngle + sweep * Math.max(0, Math.min(1, score));
  const { fg } = bandColors(scoreBand(score));

  return (
    <Svg width={size} height={size}>
      <Path d={describeArc(cx, cy, r, startAngle, endAngle)} stroke={PDF_COLORS.border} strokeWidth={10} fill="none" />
      <Path d={describeArc(cx, cy, r, startAngle, valueAngle)} stroke={fg} strokeWidth={10} fill="none" />
      <SvgText x={cx} y={cy - 2} textAnchor="middle" style={{ fontSize: 22, fontWeight: 700 }} fill={PDF_COLORS.ink}>
        {score.toFixed(3)}
      </SvgText>
      <SvgText x={cx} y={cy + 14} textAnchor="middle" style={{ fontSize: 7.5 }} fill={PDF_COLORS.muted}>
        UNIFIED SCORE
      </SvgText>
    </Svg>
  );
}

export interface MetricBar {
  label: string;
  value: number | null;
  target: number;
  hardBlockBelow?: number;
}

/** Horizontal bar chart for RAGAS metrics -- one real vector <Rect> per bar,
 * scaled 0-1, with a dashed target-line marker so "how far from target" is
 * visible at a glance, matching the on-screen progress-bar + target pattern
 * in RAGASMetrics.tsx. */
export function MetricBarChart({ metrics, width = 480 }: { metrics: MetricBar[]; width?: number }) {
  const rowHeight = 26;
  const labelWidth = 140;
  const barAreaWidth = width - labelWidth - 50;
  const height = metrics.length * rowHeight + 10;

  return (
    <Svg width={width} height={height}>
      {metrics.map((m, i) => {
        const y = i * rowHeight + 6;
        const barY = y + 4;
        const barHeight = 10;
        if (m.value === null) {
          return (
            <G key={m.label}>
              <SvgText x={0} y={barY + 8} style={{ fontSize: 8 }} fill={PDF_COLORS.body}>
                {m.label}
              </SvgText>
              <SvgText x={labelWidth} y={barY + 8} style={{ fontSize: 8 }} fill={PDF_COLORS.muted}>
                Not available
              </SvgText>
            </G>
          );
        }
        const value = Math.max(0, Math.min(1, m.value));
        const blocked = m.hardBlockBelow !== undefined && m.value < m.hardBlockBelow;
        const belowTarget = m.value < m.target;
        const color = blocked ? PDF_COLORS.retry : belowTarget ? PDF_COLORS.hitl : PDF_COLORS.deploy;
        const targetX = labelWidth + m.target * barAreaWidth;

        return (
          <G key={m.label}>
            <SvgText x={0} y={barY + 8} style={{ fontSize: 8 }} fill={PDF_COLORS.body}>
              {m.label}
            </SvgText>
            <Rect x={labelWidth} y={barY} width={barAreaWidth} height={barHeight} fill={PDF_COLORS.surface} />
            <Rect x={labelWidth} y={barY} width={barAreaWidth * value} height={barHeight} fill={color} />
            <Line x1={targetX} y1={barY - 2} x2={targetX} y2={barY + barHeight + 2} stroke={PDF_COLORS.ink} strokeWidth={1} strokeDasharray="2,2" />
            <SvgText x={labelWidth + barAreaWidth + 6} y={barY + 8} style={{ fontSize: 8, fontWeight: 700 }} fill={color}>
              {m.value.toFixed(2)}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

/** RAGAS radar chart -- same metrics as MetricBarChart, plotted as a polygon
 * over concentric rings (0.25/0.5/0.75/1.0), matching the "shape of quality"
 * view enterprise reports typically pair with a bar breakdown. Metrics with a
 * null value are plotted at 0 with a distinct dashed spoke label, never
 * silently dropped (would distort the polygon's apparent shape). */
export function RagasRadarChart({ metrics, size = 220 }: { metrics: MetricBar[]; size?: number }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 34;
  const n = metrics.length;
  const angleStep = 360 / n;

  const point = (i: number, value: number) => {
    const angle = ((i * angleStep - 90) * Math.PI) / 180;
    const dist = r * Math.max(0, Math.min(1, value));
    return { x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle) };
  };

  const polygonPoints = metrics.map((m, i) => point(i, m.value ?? 0)).map((p) => `${p.x},${p.y}`).join(" ");
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <Svg width={size} height={size}>
      {rings.map((ring) => (
        <Polygon
          key={ring}
          points={metrics.map((_, i) => {
            const p = point(i, ring);
            return `${p.x},${p.y}`;
          }).join(" ")}
          stroke={PDF_COLORS.border}
          strokeWidth={0.75}
          fill="none"
        />
      ))}
      {metrics.map((_, i) => {
        const edge = point(i, 1);
        return <Line key={i} x1={cx} y1={cy} x2={edge.x} y2={edge.y} stroke={PDF_COLORS.border} strokeWidth={0.75} />;
      })}
      <Polygon points={polygonPoints} stroke={PDF_COLORS.accent} strokeWidth={1.5} fill={PDF_COLORS.accent} fillOpacity={0.18} />
      {metrics.map((m, i) => {
        const p = point(i, m.value ?? 0);
        return <Circle key={m.label} cx={p.x} cy={p.y} r={2} fill={m.value === null ? PDF_COLORS.muted : PDF_COLORS.accent} />;
      })}
      {metrics.map((m, i) => {
        const labelPoint = point(i, 1.22);
        return (
          <SvgText
            key={m.label}
            x={labelPoint.x}
            y={labelPoint.y}
            textAnchor="middle"
            style={{ fontSize: 6.5 }}
            fill={PDF_COLORS.muted}
          >
            {m.label}
          </SvgText>
        );
      })}
    </Svg>
  );
}

export interface LatencyBar {
  label: string;
  latencyMs: number;
}

/** Per-node latency breakdown -- real GraphState.execution_trace entries
 * (ScoreResult.node_trace), not the separate Retrieval Explorer's 4-stage
 * (rewrite/embedding/hybrid/rerank) breakdown, which only exists for ad-hoc
 * /api/v1/retrieve queries and isn't recorded against an evaluation run. */
export function LatencyBreakdownChart({ bars, width = 480 }: { bars: LatencyBar[]; width?: number }) {
  const rowHeight = 24;
  const labelWidth = 130;
  const barAreaWidth = width - labelWidth - 60;
  const height = bars.length * rowHeight + 10;
  const max = Math.max(1, ...bars.map((b) => b.latencyMs));

  return (
    <Svg width={width} height={height}>
      {bars.map((b, i) => {
        const y = i * rowHeight + 6;
        const barY = y + 4;
        const barHeight = 10;
        const w = (b.latencyMs / max) * barAreaWidth;
        const slow = b.latencyMs > 1000;
        return (
          <G key={b.label}>
            <SvgText x={0} y={barY + 8} style={{ fontSize: 8 }} fill={PDF_COLORS.body}>
              {b.label}
            </SvgText>
            <Rect x={labelWidth} y={barY} width={barAreaWidth} height={barHeight} fill={PDF_COLORS.surface} />
            <Rect x={labelWidth} y={barY} width={w} height={barHeight} fill={slow ? PDF_COLORS.hitl : PDF_COLORS.accent} />
            <SvgText x={labelWidth + barAreaWidth + 6} y={barY + 8} style={{ fontSize: 8, fontWeight: 700 }} fill={PDF_COLORS.ink}>
              {b.latencyMs}ms
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}
