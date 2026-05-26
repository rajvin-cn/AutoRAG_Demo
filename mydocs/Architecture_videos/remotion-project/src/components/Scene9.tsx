/**
 * Scene 9 — Enterprise AI Operations Center
 * Frames 20251–21651 (local 0–1400, ≈46.7s @ 30fps)
 *
 * Word-rate: 15.23 fps/word | 1s lead pad = 30f
 *   Part 1 (0–167):    c1 — Hero operations center
 *   Part 2a (167–420): c2a — 4-layer observability grid
 *   Part 2b (420–685): c2b — CloudWatch logs + X-Ray trace
 *   Part 3 (685–1096): c3  — Drift monitor + MLflow + Sentry
 *   Part 4 (1096–1400): c4 — Final "TOTAL AI VISIBILITY" hero
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[9];
const CYAN = "#00E5FF";
const FADE = 30;

// ─── Timing constants ─────────────────────────────────────────────────────────
const P1_END  = 167;   // c1 ends
const P2A_END = 420;   // c2 first half ends
const P2B_END = 685;   // c2 second half ends
const P3_END  = 1096;  // c3 ends
// P4 runs 1096–1400

function actO(frame: number, start: number, end: number) {
  return interpolate(frame, [start, start + FADE, end - FADE, end], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
}

// ─── Sparkline helper ─────────────────────────────────────────────────────────
const Sparkline: React.FC<{ frame: number; color: string; width?: number; height?: number; drift?: boolean }> = ({
  frame, color, width = 200, height = 50, drift = false,
}) => {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    let v = 0.5 + 0.22 * Math.sin(t * 7 + frame * 0.05) + 0.1 * Math.sin(t * 13 + frame * 0.08);
    if (drift && i > 17) v -= (i - 17) * 0.04; // drift downward at end
    v = Math.max(0.08, Math.min(0.92, v));
    return `${t * width},${height - v * height * 0.85 - 3}`;
  });
  const last = pts[pts.length - 1].split(",");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx={parseFloat(last[0])} cy={parseFloat(last[1])} r="4" fill={color} opacity={0.5 + 0.5 * Math.sin(frame * 0.18)} />
    </svg>
  );
};

// ─── Scrolling log line ───────────────────────────────────────────────────────
const LOG_LINES = [
  { level: "INFO",  color: COLORS.success,     text: '{"agent":"observer","latency_ms":122,"status":"healthy","trace_id":"x9f2a"}' },
  { level: "INFO",  color: COLORS.success,     text: '{"agent":"retriever","recall_at_5":0.91,"chunks_returned":15,"score":0.88}' },
  { level: "WARN",  color: COLORS.warning,     text: '{"agent":"evaluator","unified_score":0.78,"gate":"HITL_REQUIRED","flag":true}' },
  { level: "INFO",  color: COLORS.primaryGlow, text: '{"agent":"deployer","action":"canary_start","traffic_pct":10,"env":"green"}' },
  { level: "INFO",  color: COLORS.success,     text: '{"agent":"diagnoser","root_cause":"retrieval_miss","confidence":0.94}' },
  { level: "ERROR", color: COLORS.error,       text: '{"agent":"generator","faithfulness":0.42,"block":"HARD_BLOCK","pii":"scrubbed"}' },
  { level: "INFO",  color: COLORS.success,     text: '{"agent":"improver","variant":"chunk_1024_topk15","score_delta":+0.13}' },
  { level: "INFO",  color: COLORS.cyan,        text: '{"pipeline":"autorag_p9_v4","status":"promoted","unified_score":0.91}' },
];

// ─── X-Ray trace nodes ────────────────────────────────────────────────────────
const TRACE_NODES = [
  { label: "User Query",    latency: "—",     color: COLORS.primaryGlow },
  { label: "Router Agent",  latency: "12ms",  color: COLORS.primary     },
  { label: "Retriever",     latency: "89ms",  color: CYAN               },
  { label: "Reranker",      latency: "34ms",  color: COLORS.warning     },
  { label: "Generator",     latency: "210ms", color: COLORS.accent      },
  { label: "Evaluator",     latency: "28ms",  color: COLORS.success     },
];

// ─── MLflow experiments ───────────────────────────────────────────────────────
const EXPERIMENTS = [
  { id: "EXP-004", score: 0.91, recall: 0.93, faith: 0.89, latency: "1.8s", winner: true  },
  { id: "EXP-003", score: 0.83, recall: 0.85, faith: 0.81, latency: "2.1s", winner: false },
  { id: "EXP-002", score: 0.76, recall: 0.79, faith: 0.72, latency: "2.4s", winner: false },
];

// ─── Main scene ───────────────────────────────────────────────────────────────
export const Scene9: React.FC = () => {
  const frame = useCurrentFrame();

  // Drift alarm triggers at frame 780 (within c3)
  const driftAlarm = frame >= 780;
  const alarmPulse = driftAlarm ? (0.5 + 0.5 * Math.sin(frame * 0.3)) : 0;

  // PII scrub reveal at frame 960
  const piiScrubbed = frame >= 960;

  // X-Ray pulse position (0–5 nodes)
  const pulseNode = interpolate(frame, [P2A_END + 30, P2B_END - 30], [0, 5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Log scroll offset
  const logScroll = (frame * 0.6) % (LOG_LINES.length * 38);

  // Part 4 final pulse
  const finalPulse = 0.5 + 0.5 * Math.sin(frame * 0.12);
  const finalO = interpolate(frame, [P3_END, P3_END + FADE], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <SceneBase scene={SCENE} tint={CYAN}>
      <Audio src={staticFile("audio/scene9-observability_padded.wav")} startFrom={0} volume={1} />

      <AbsoluteFill style={{
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: `92px ${SPACING.xxxl}px 80px`,
      }}>

        {/* ══════════════════════════════════════════════════════════════════
            PART 1 — Hero Operations Center
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, 0, P1_END),
          display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.xl, textAlign: "center" }}>

          {/* Stat badges */}
          <div style={{ display: "flex", gap: SPACING.lg }}>
            {[
              { val: "2.4M",   label: "Queries / Day",   color: CYAN            },
              { val: "148",    label: "Active Agents",    color: COLORS.primary  },
              { val: "99.99%", label: "Availability",     color: COLORS.success  },
              { val: "12",     label: "Regions Online",   color: COLORS.accent   },
            ].map((s, i) => {
              const o = interpolate(frame, [20 + i * 18, 50 + i * 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const glow = 0.5 + 0.5 * Math.sin(frame * 0.14 + i);
              return (
                <div key={s.label} style={{
                  opacity: o,
                  background: `${s.color}14`, border: `2px solid ${s.color}`,
                  borderRadius: 12, padding: `${SPACING.md}px ${SPACING.xl}px`,
                  boxShadow: `0 0 ${18 * glow}px ${s.color}55`,
                }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 42, fontWeight: 900, color: s.color }}>{s.val}</div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 20, color: COLORS.textMuted, letterSpacing: 1 }}>{s.label}</div>
                </div>
              );
            })}
          </div>

          <div>
            <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: CYAN, marginBottom: SPACING.md }}>
              Enterprise AI Operations Center
            </div>
            <h1 style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 72, fontWeight: 900,
              color: "#FFFFFF", margin: 0, letterSpacing: -1,
              textShadow: `0 0 60px ${CYAN}88` }}>
              COMPLETE VISIBILITY
            </h1>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, color: COLORS.textMuted, marginTop: SPACING.md }}>
              Every metric · Every trace · Every decision — in real time
            </div>
          </div>

          {/* Ping grid — global regions */}
          <svg width="900" height="80" viewBox="0 0 900 80">
            {[100, 220, 370, 530, 670, 800].map((x, i) => {
              const ping = 0.3 + 0.7 * Math.sin(frame * 0.12 + i * 1.1);
              return (
                <g key={i}>
                  <circle cx={x} cy={40} r={18 * ping} fill={CYAN} opacity={0.12} />
                  <circle cx={x} cy={40} r={7} fill={CYAN} opacity={0.7 + 0.3 * Math.sin(frame * 0.18 + i)} />
                  <line x1={x} y1={40} x2={i < 5 ? [220, 370, 530, 670, 800][i] : x} y2={40}
                    stroke={`${CYAN}44`} strokeWidth="1" strokeDasharray="4,3" />
                </g>
              );
            })}
          </svg>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            PART 2A — 4-Layer Observability Grid
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, P1_END, P2A_END),
          width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.lg }}>

          <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: CYAN, textAlign: "center" }}>
            Full-Stack Observability — 4 Layers
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: SPACING.lg, width: "100%" }}>
            {/* Layer 1 — Infrastructure */}
            {(() => {
              const o = interpolate(frame, [P1_END + 20, P1_END + 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div style={{ opacity: o, background: COLORS.panel, border: `1px solid ${COLORS.warning}44`,
                  borderTop: `3px solid ${COLORS.warning}`, borderRadius: 12, padding: SPACING.lg }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.warning, letterSpacing: 2, marginBottom: SPACING.md }}>
                    LAYER 1 · INFRASTRUCTURE
                  </div>
                  <div style={{ display: "flex", gap: SPACING.xl, alignItems: "flex-end" }}>
                    {[
                      { label: "CPU", pct: 34 + 8 * Math.sin(frame * 0.08) },
                      { label: "MEM", pct: 58 + 5 * Math.sin(frame * 0.11) },
                      { label: "NET", pct: 22 + 12 * Math.sin(frame * 0.06) },
                      { label: "ECS", pct: 71 + 4 * Math.sin(frame * 0.09) },
                    ].map((b) => (
                      <div key={b.label} style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ height: 80, background: `${COLORS.panelBorder}`, borderRadius: 4, display: "flex", alignItems: "flex-end", overflow: "hidden" }}>
                          <div style={{ width: "100%", height: `${b.pct}%`, background: COLORS.warning,
                            boxShadow: `0 0 8px ${COLORS.warning}66`, borderRadius: 4 }} />
                        </div>
                        <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, color: COLORS.warning, marginTop: 4 }}>{b.label}</div>
                        <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: "#FFFFFF", fontWeight: 700 }}>{Math.round(b.pct)}%</div>
                      </div>
                    ))}
                    <div style={{ flex: 2 }}>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 19, color: COLORS.textMuted, marginBottom: 4 }}>ECS Fargate Health</div>
                      <Sparkline frame={frame} color={COLORS.warning} width={140} height={44} />
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Layer 2 — Orchestration */}
            {(() => {
              const o = interpolate(frame, [P1_END + 45, P1_END + 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const activeNode = Math.floor((frame * 0.08) % 5);
              const nodes = ["QRW", "BLD", "EVAL", "OBS", "DPLY"];
              return (
                <div style={{ opacity: o, background: COLORS.panel, border: `1px solid ${COLORS.primary}44`,
                  borderTop: `3px solid ${COLORS.primary}`, borderRadius: 12, padding: SPACING.lg }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.primary, letterSpacing: 2, marginBottom: SPACING.md }}>
                    LAYER 2 · ORCHESTRATION
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: SPACING.sm }}>
                    {nodes.map((n, i) => {
                      const isA = activeNode === i;
                      const glow = isA ? (0.5 + 0.5 * Math.sin(frame * 0.25)) : 0.3;
                      return (
                        <React.Fragment key={n}>
                          <div style={{
                            width: 56, height: 56, borderRadius: "50%",
                            background: isA ? `${COLORS.primaryGlow}33` : `${COLORS.primary}18`,
                            border: `2px solid ${isA ? COLORS.primaryGlow : COLORS.primary}`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 900,
                            color: isA ? COLORS.primaryGlow : COLORS.primary,
                            boxShadow: isA ? `0 0 ${20 * glow}px ${COLORS.primaryGlow}88` : "none",
                            flexShrink: 0,
                          }}>{n}</div>
                          {i < nodes.length - 1 && (
                            <div style={{ flex: 1, height: 2, background: `${COLORS.primary}44`, position: "relative", overflow: "hidden" }}>
                              {activeNode === i && (
                                <div style={{
                                  position: "absolute", top: -2, left: `${((frame * 3) % 100)}%`,
                                  width: 20, height: 6, background: COLORS.primaryGlow,
                                  borderRadius: 3, opacity: 0.9,
                                }} />
                              )}
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.textMuted, marginTop: SPACING.md }}>
                    X-Trace-ID: <span style={{ color: COLORS.primaryGlow }}>x9f2a-8c31-4d07</span> · propagated API→LangGraph→Audit
                  </div>
                </div>
              );
            })()}

            {/* Layer 3 — Evaluation */}
            {(() => {
              const o = interpolate(frame, [P1_END + 70, P1_END + 105], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div style={{ opacity: o, background: COLORS.panel, border: `1px solid ${COLORS.success}44`,
                  borderTop: `3px solid ${COLORS.success}`, borderRadius: 12, padding: SPACING.lg }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.success, letterSpacing: 2, marginBottom: SPACING.md }}>
                    LAYER 3 · EVALUATION
                  </div>
                  <div style={{ display: "flex", gap: SPACING.xl }}>
                    {[
                      { label: "Unified Score", val: 0.91, color: COLORS.success },
                      { label: "Faithfulness",  val: 0.88, color: COLORS.primaryGlow },
                      { label: "Recall@5",       val: 0.93, color: CYAN },
                    ].map((m) => (
                      <div key={m.label} style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, color: COLORS.textMuted }}>{m.label}</div>
                        <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 32, fontWeight: 800, color: m.color,
                          textShadow: `0 0 12px ${m.color}88` }}>
                          {(m.val + 0.01 * Math.sin(frame * 0.07)).toFixed(2)}
                        </div>
                        <Sparkline frame={frame} color={m.color} width={100} height={36} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Layer 4 — Production Behaviour */}
            {(() => {
              const o = interpolate(frame, [P1_END + 95, P1_END + 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div style={{ opacity: o, background: COLORS.panel, border: `1px solid ${CYAN}44`,
                  borderTop: `3px solid ${CYAN}`, borderRadius: 12, padding: SPACING.lg }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: CYAN, letterSpacing: 2, marginBottom: SPACING.md }}>
                    LAYER 4 · PRODUCTION BEHAVIOUR
                  </div>
                  <div style={{ display: "flex", gap: SPACING.lg, alignItems: "center" }}>
                    <div style={{ flex: 1 }}>
                      {[
                        { region: "US-EAST-1",    lat: 121, active: true  },
                        { region: "EU-WEST-2",     lat: 134, active: true  },
                        { region: "AP-SOUTH-1",    lat: 188, active: false },
                      ].map((r) => (
                        <div key={r.region} style={{ display: "flex", alignItems: "center", gap: SPACING.md, marginBottom: SPACING.sm }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: r.active ? CYAN : COLORS.textDim,
                            boxShadow: r.active ? `0 0 8px ${CYAN}` : "none" }} />
                          <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.textMuted, flex: 1 }}>{r.region}</div>
                          <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, color: r.active ? CYAN : COLORS.textDim, fontWeight: 700 }}>{r.lat}ms</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 38, fontWeight: 900, color: CYAN }}>
                        {Math.round(2400 + 200 * Math.sin(frame * 0.04))}
                      </div>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 19, color: COLORS.textMuted }}>Active Sessions</div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            PART 2B — CloudWatch Logs + X-Ray Trace
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, P2A_END, P2B_END),
          width: "100%", display: "flex", gap: SPACING.xl, alignItems: "stretch" }}>

          {/* LEFT — CloudWatch streaming logs */}
          <div style={{ flex: 1, background: "#0A0F1A", border: `1px solid ${COLORS.warning}44`,
            borderTop: `3px solid ${COLORS.warning}`, borderRadius: 12, padding: SPACING.lg,
            overflow: "hidden", height: 460 }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, color: COLORS.warning,
              letterSpacing: 2, marginBottom: SPACING.md }}>
              ◉ AWS CLOUDWATCH — STRUCTURED LOGS
            </div>
            <div style={{ position: "relative", overflow: "hidden", height: 400 }}>
              <div style={{ position: "absolute", top: -logScroll, width: "100%" }}>
                {[...LOG_LINES, ...LOG_LINES].map((log, i) => (
                  <div key={i} style={{ display: "flex", gap: SPACING.sm, marginBottom: 10, alignItems: "flex-start" }}>
                    <div style={{
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, fontWeight: 700,
                      color: log.color, width: 46, flexShrink: 0,
                      background: `${log.color}18`, borderRadius: 4,
                      padding: "1px 4px", textAlign: "center",
                    }}>{log.level}</div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17,
                      color: COLORS.textMuted, lineHeight: 1.5, wordBreak: "break-all" }}>
                      {log.text}
                    </div>
                  </div>
                ))}
              </div>
              {/* Fade top/bottom */}
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 40,
                background: "linear-gradient(#0A0F1A, transparent)" }} />
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 40,
                background: "linear-gradient(transparent, #0A0F1A)" }} />
            </div>
          </div>

          {/* RIGHT — X-Ray distributed trace */}
          <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.primaryGlow}44`,
            borderTop: `3px solid ${COLORS.primaryGlow}`, borderRadius: 12, padding: SPACING.lg }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, color: COLORS.primaryGlow,
              letterSpacing: 2, marginBottom: SPACING.sm }}>
              ◈ AWS X-RAY — AGENT EXECUTION TRACE
            </div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, color: COLORS.textDim, marginBottom: SPACING.lg }}>
              Trace ID: x9f2a-8c31-4d07-b2e1 · Total: 373ms
            </div>

            {/* Trace nodes vertical chain */}
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {TRACE_NODES.map((node, i) => {
                const isActive = Math.floor(pulseNode) === i;
                const isDone = pulseNode > i;
                const glow = isActive ? (0.5 + 0.5 * Math.sin(frame * 0.25)) : 0;
                const col = isDone ? COLORS.success : isActive ? node.color : COLORS.textDim;
                return (
                  <div key={node.label}>
                    <div style={{ display: "flex", alignItems: "center", gap: SPACING.lg, padding: `${SPACING.sm}px 0` }}>
                      {/* Node circle */}
                      <div style={{
                        width: 52, height: 52, borderRadius: "50%", flexShrink: 0,
                        background: isDone ? `${COLORS.success}22` : isActive ? `${node.color}22` : `${COLORS.panelBorder}`,
                        border: `2px solid ${col}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 700, color: col,
                        boxShadow: isActive ? `0 0 ${20 * glow}px ${node.color}88` : "none",
                      }}>
                        {isDone ? "✓" : i + 1}
                      </div>
                      {/* Label + latency */}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, fontWeight: 700, color: isDone ? "#FFFFFF" : isActive ? node.color : COLORS.textDim }}>
                          {node.label}
                        </div>
                        <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: col }}>
                          {isDone || isActive ? node.latency : "—"}
                        </div>
                      </div>
                      {/* Latency bar */}
                      {(isDone || isActive) && node.latency !== "—" && (
                        <div style={{ width: 120, height: 8, background: COLORS.panelBorder, borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ height: "100%", background: col, borderRadius: 4,
                            width: `${Math.min(100, parseInt(node.latency) / 2.5)}%` }} />
                        </div>
                      )}
                    </div>
                    {/* Connector line */}
                    {i < TRACE_NODES.length - 1 && (
                      <div style={{ marginLeft: 25, width: 2, height: 12,
                        background: isDone ? COLORS.success : `${COLORS.panelBorder}` }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            PART 3 — Drift Monitor + MLflow + Sentry
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, P2B_END, P3_END),
          width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.lg }}>

          <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.error, textAlign: "center" }}>
            Drift Alarms · Experiment Tracking · Production Exceptions
          </div>

          <div style={{ display: "flex", gap: SPACING.lg, width: "100%", alignItems: "stretch" }}>

            {/* DRIFT MONITOR */}
            <div style={{ flex: 1, background: COLORS.panel,
              border: `2px solid ${driftAlarm ? COLORS.error : COLORS.success}`,
              borderTop: `3px solid ${driftAlarm ? COLORS.error : COLORS.success}`,
              borderRadius: 12, padding: SPACING.lg,
              boxShadow: driftAlarm ? `0 0 ${30 * alarmPulse}px ${COLORS.error}44` : "none" }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: driftAlarm ? COLORS.error : COLORS.success,
                letterSpacing: 2, marginBottom: SPACING.md }}>
                {driftAlarm ? "⚠ QUALITY DRIFT DETECTED" : "◉ DRIFT MONITOR"}
              </div>
              {/* Score graph with drift */}
              <svg width="100%" height="120" viewBox="0 0 400 120">
                {/* Threshold line */}
                <line x1="0" y1="35" x2="400" y2="35" stroke={COLORS.error} strokeWidth="1.5" strokeDasharray="6,3" />
                <text x="405" y="39" fill={COLORS.error} fontSize="11" fontFamily="monospace">0.85</text>
                {/* Score curve — drifts down */}
                <polyline
                  points="0,32 50,30 100,35 150,32 200,36 250,50 300,72 350,90 400,98"
                  fill="none" stroke={driftAlarm ? COLORS.error : COLORS.success} strokeWidth="3" />
                <circle cx={400} cy={98} r={7} fill={COLORS.error} opacity={alarmPulse} />
                {driftAlarm && (
                  <>
                    <circle cx={250} cy={50} r={14} fill="none" stroke={COLORS.error} strokeWidth="1.5" opacity={alarmPulse} />
                    <text x="255" y="45" fill={COLORS.error} fontSize="10" fontFamily="monospace">drift</text>
                  </>
                )}
              </svg>
              {driftAlarm && (
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, fontWeight: 700,
                  color: COLORS.error, letterSpacing: 2, marginTop: SPACING.sm,
                  opacity: alarmPulse }}>
                  ⟲ OBSERVER ACTIVATED — ALERT GENERATED
                </div>
              )}
            </div>

            {/* MLFLOW */}
            <div style={{ flex: 1.4, background: COLORS.panel, border: `1px solid ${COLORS.success}44`,
              borderTop: `3px solid ${COLORS.success}`, borderRadius: 12, padding: SPACING.lg }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.success,
                letterSpacing: 2, marginBottom: SPACING.md }}>
                🔬 MLFLOW · EXPERIMENT TRACKER
              </div>
              {/* Header */}
              <div style={{ display: "grid", gridTemplateColumns: "90px 1fr 70px 70px 70px 60px",
                gap: SPACING.sm, marginBottom: SPACING.sm, padding: `0 ${SPACING.sm}px` }}>
                {["ID", "Score Bar", "Score", "Recall", "Faith", "Latency"].map((h) => (
                  <div key={h} style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, color: COLORS.textDim }}>{h}</div>
                ))}
              </div>
              {EXPERIMENTS.map((exp, i) => {
                const rowO = interpolate(frame, [P2B_END + 30 + i * 50, P2B_END + 70 + i * 50], [0, 1], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                });
                const barW = interpolate(frame, [P2B_END + 70 + i * 50, P2B_END + 130 + i * 50], [0, exp.score], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                });
                const col = exp.winner ? "#FFD700" : exp.score >= 0.85 ? COLORS.success : COLORS.warning;
                const glow = exp.winner ? (0.5 + 0.5 * Math.sin(frame * 0.16)) : 1;
                return (
                  <div key={exp.id} style={{
                    opacity: rowO, display: "grid",
                    gridTemplateColumns: "90px 1fr 70px 70px 70px 60px",
                    gap: SPACING.sm, padding: `${SPACING.sm}px`,
                    background: exp.winner ? `${col}14` : "transparent",
                    border: exp.winner ? `1px solid ${col}55` : "none",
                    borderRadius: 8, marginBottom: SPACING.xs,
                    alignItems: "center",
                    boxShadow: exp.winner ? `0 0 ${20 * glow}px ${col}33` : "none",
                  }}>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, fontWeight: 700, color: col }}>
                      {exp.winner ? "🏆" : ""} {exp.id}
                    </div>
                    <div style={{ height: 16, background: COLORS.panelBorder, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${barW * 100}%`, height: "100%", background: col, borderRadius: 3 }} />
                    </div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 700, color: col }}>{exp.score.toFixed(2)}</div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, color: COLORS.textMuted }}>{exp.recall.toFixed(2)}</div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, color: COLORS.textMuted }}>{exp.faith.toFixed(2)}</div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, color: COLORS.textMuted }}>{exp.latency}</div>
                  </div>
                );
              })}
            </div>

            {/* SENTRY */}
            <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.error}44`,
              borderTop: `3px solid ${COLORS.error}`, borderRadius: 12, padding: SPACING.lg }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.error,
                letterSpacing: 2, marginBottom: SPACING.md }}>
                ⬡ SENTRY · PRODUCTION EXCEPTIONS
              </div>
              {[
                { title: "RAGPipelineTimeout",    count: 3,  level: "ERROR" },
                { title: "EvaluationScoreGap",    count: 1,  level: "WARN"  },
                { title: "QdrantConnectionRetry", count: 12, level: "INFO"  },
              ].map((err, i) => {
                const errO = interpolate(frame, [P2B_END + 20 + i * 40, P2B_END + 55 + i * 40], [0, 1], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                });
                const col = err.level === "ERROR" ? COLORS.error : err.level === "WARN" ? COLORS.warning : COLORS.success;
                return (
                  <div key={err.title} style={{ opacity: errO, background: `${col}12`,
                    border: `1px solid ${col}33`, borderLeft: `3px solid ${col}`,
                    borderRadius: 8, padding: `${SPACING.sm}px ${SPACING.md}px`, marginBottom: SPACING.sm }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, fontWeight: 700, color: col }}>{err.title}</div>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, color: COLORS.textDim }}>×{err.count}</div>
                    </div>
                  </div>
                );
              })}

              {/* PII scrub reveal */}
              <div style={{
                marginTop: SPACING.md,
                background: `${COLORS.panelBorder}`,
                borderRadius: 8, padding: SPACING.md,
                border: `1px solid ${piiScrubbed ? COLORS.success : COLORS.error}44`,
              }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, color: COLORS.textDim, marginBottom: 6 }}>
                  Exception context:
                </div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19 }}>
                  <span style={{ color: COLORS.textMuted }}>user: </span>
                  {piiScrubbed ? (
                    <span style={{ color: COLORS.success, background: `${COLORS.success}18`,
                      padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                      [REDACTED]
                    </span>
                  ) : (
                    <span style={{ color: COLORS.error,
                      filter: "blur(3px)" }}>
                      john.doe@email.com
                    </span>
                  )}
                </div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, color: piiScrubbed ? COLORS.success : COLORS.textDim,
                  marginTop: 6, letterSpacing: 1 }}>
                  {piiScrubbed ? "✓ PII SCRUBBED · SECURE LOGGING ENABLED" : "⚠ PII DETECTED — SCRUBBING..."}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            PART 4 — Final Hero Reveal
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: finalO,
          display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.xl, textAlign: "center" }}>

          {/* Mini system grid */}
          <div style={{ display: "flex", gap: SPACING.lg }}>
            {[
              { label: "CloudWatch", color: COLORS.warning },
              { label: "X-Ray",      color: COLORS.primaryGlow },
              { label: "MLflow",     color: COLORS.success },
              { label: "Sentry",     color: COLORS.error },
              { label: "Drift AI",   color: CYAN },
            ].map((s, i) => {
              const glow = 0.4 + 0.6 * Math.sin(frame * 0.14 + i * 0.8);
              return (
                <div key={s.label} style={{
                  background: `${s.color}18`, border: `2px solid ${s.color}`,
                  borderRadius: 10, padding: `${SPACING.sm}px ${SPACING.xl}px`,
                  fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 700, color: s.color,
                  letterSpacing: 2, boxShadow: `0 0 ${20 * glow}px ${s.color}55`,
                }}>◉ {s.label}</div>
              );
            })}
          </div>

          <div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: CYAN,
              letterSpacing: 3, marginBottom: SPACING.lg,
              textShadow: `0 0 ${20 * finalPulse}px ${CYAN}` }}>
              NOTHING OPERATES INVISIBLY
            </div>
            <h1 style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 86, fontWeight: 900,
              color: "#FFFFFF", margin: 0, letterSpacing: -2,
              textShadow: `0 0 ${60 * finalPulse}px ${CYAN}88` }}>
              TOTAL AI VISIBILITY
            </h1>
          </div>

          <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, fontWeight: 600,
            color: COLORS.textMuted, letterSpacing: 1 }}>
            Enterprise Observability &nbsp;·&nbsp; Autonomous Monitoring &nbsp;·&nbsp; Operational Intelligence
          </div>

          {/* Synchronized pulse ring */}
          <div style={{
            width: 200, height: 200, borderRadius: "50%",
            border: `2px solid ${CYAN}`,
            boxShadow: `0 0 ${60 * finalPulse}px ${CYAN}55, inset 0 0 ${40 * finalPulse}px ${CYAN}22`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 19, color: CYAN,
              textAlign: "center", letterSpacing: 2 }}>
              ALL SYSTEMS<br />ONLINE
            </div>
          </div>
        </div>

      </AbsoluteFill>
    </SceneBase>
  );
};
