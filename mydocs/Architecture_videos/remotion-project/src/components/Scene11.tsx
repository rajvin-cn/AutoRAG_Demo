/**
 * Scene 11 — Final Vision  (SCENES[11], local 0–1510)
 *
 * Part boundaries:
 *   P1  30–390    Complete system — 9-agent loop cards
 *   P2  390–900   Split screen — Static AI vs AutoRAG Architect
 *   P3  900–1170  Evolution loop — 6-phase horizontal pipeline
 *   P4  1170–1410 Philosophy words — LEARNS / ADAPTS / GOVERNS / IMPROVES
 *   P5  1410–1510 Final hero — READY NOW
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[11];
const TINT  = "#7C3AED";
const FADE  = 28;

function clamp() { return { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const }; }
function fi(f: number, s: number, d = 30) { return interpolate(f, [s, s + d], [0, 1], clamp()); }
function actOp(f: number, s: number, e: number) {
  return interpolate(f, [s, s + FADE, e - FADE, e], [0, 1, 1, 0], clamp());
}

const AREA: React.CSSProperties = {
  position: "absolute",
  top: 92, left: 80, right: 80, bottom: 148,
  display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center",
  gap: 32, overflow: "hidden",
};

function Chip({ color, text }: { color: string; text: string }) {
  return (
    <div style={{
      fontFamily: TYPOGRAPHY.fontFamilyMono,
      fontSize: 16, fontWeight: 800, letterSpacing: 6,
      color, textAlign: "center", flexShrink: 0,
    }}>{text}</div>
  );
}

const AGENTS = [
  { abbr: "ING",  name: "Ingestion",      color: "#06B6D4"          },
  { abbr: "RW",   name: "Query Rewriter",  color: "#8B5CF6"          },
  { abbr: "BLD",  name: "Builder",         color: "#3B82F6"          },
  { abbr: "CMP",  name: "Compressor",      color: "#F59E0B"          },
  { abbr: "EVAL", name: "Evaluator",       color: COLORS.accent      },
  { abbr: "OBS",  name: "Observer",        color: "#00E5FF"          },
  { abbr: "DX",   name: "Diagnoser",       color: COLORS.warning     },
  { abbr: "IMP",  name: "Improver",        color: COLORS.success     },
  { abbr: "DPL",  name: "Deployer",        color: COLORS.primaryGlow },
];

const LOOP_PHASES = [
  { label: "OBSERVE",  color: "#00E5FF"      },
  { label: "DIAGNOSE", color: COLORS.warning  },
  { label: "IMPROVE",  color: COLORS.success  },
  { label: "VALIDATE", color: COLORS.accent   },
  { label: "DEPLOY",   color: "#3B82F6"       },
  { label: "MONITOR",  color: TINT            },
];

export const Scene11: React.FC = () => {
  const frame     = useCurrentFrame();
  const flash     = 0.5 + 0.5 * Math.sin(frame * 0.18);
  const glowPulse = 0.5 + 0.5 * Math.sin(frame * 0.1);

  // P2 — left dims, right grows
  const leftDim  = interpolate(frame, [450, 820], [1, 0.28], clamp());
  const alertFlash = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.25));

  // P5 fade to black
  const blackout = interpolate(frame, [1460, 1510], [0, 1], clamp());
  const cursorVisible = frame > 1480 ? Math.floor(frame / 15) % 2 === 0 : false;

  return (
    <SceneBase scene={SCENE} tint={TINT} particles>
      <Audio src={staticFile("audio/scene11-final_padded.wav")} startFrom={0} volume={1} />

      {/* ── P1 — Complete 9-Agent System ─────────────────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, 30, 390) }}>
        <Chip color={TINT} text="COMPLETE SYSTEM — 9-AGENT AUTONOMOUS LOOP" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.1, textShadow: `0 0 40px ${TINT}44` }}>
          Every Agent. One Loop.<br /><span style={{ color: TINT }}>Zero Manual Intervention.</span>
        </div>
        <div style={{ display: "flex", gap: 14, width: "100%", justifyContent: "center" }}>
          {AGENTS.map((a, i) => {
            const o  = fi(frame, 30 + i * 30, 28);
            const np = 0.6 + 0.4 * Math.sin(frame * 0.12 + i * 0.9);
            return (
              <div key={a.abbr} style={{ opacity: o, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, minWidth: 120, background: `${a.color}12`, border: `1.5px solid ${a.color}44`, borderTop: `4px solid ${a.color}`, borderRadius: 14, padding: "22px 12px", boxShadow: `0 0 ${22 * np}px ${a.color}22` }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: `${a.color}22`, border: `2px solid ${a.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 14, fontWeight: 900, color: a.color, boxShadow: `0 0 ${14 * np}px ${a.color}66` }}>{a.abbr}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 20, fontWeight: 700, color: "#FFFFFF", textAlign: "center", lineHeight: 1.2 }}>{a.name}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── P2 — Static AI vs AutoRAG split screen ───────────────────── */}
      <div style={{ ...AREA, flexDirection: "row", gap: 0, opacity: actOp(frame, 390, 900) }}>

        {/* LEFT — Static AI */}
        <div style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, padding: "0 48px 0 0", borderRight: `2px solid ${COLORS.error}44`, opacity: leftDim }}>
          <div style={{ background: `${COLORS.error}18`, border: `2px solid ${COLORS.error}66`, borderRadius: 14, padding: "18px 36px", textAlign: "center" }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 800, letterSpacing: 4, color: COLORS.error }}>⚠ STATIC AI SYSTEM</div>
          </div>
          {[
            { label: "Quality Score",  value: "0.61",  trend: "↓", bad: true  },
            { label: "Latency p95",    value: "5.2s",  trend: "↑", bad: true  },
            { label: "Hallucinations", value: "14%",   trend: "↑", bad: true  },
            { label: "Alerts Fired",   value: "47",    trend: "↑", bad: true  },
          ].map((m, i) => (
            <div key={m.label} style={{ background: "#1A0A0A", border: `1.5px solid ${COLORS.error}33`, borderLeft: `4px solid ${COLORS.error}`, borderRadius: 14, padding: "24px 36px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 28, color: "#9CA3AF" }}>{m.label}</div>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 40, fontWeight: 900, color: COLORS.error, opacity: i === 0 ? alertFlash : 1 }}>{m.trend} {m.value}</div>
            </div>
          ))}
          <div style={{ background: `${COLORS.error}18`, border: `2px solid ${COLORS.error}`, borderRadius: 12, padding: "20px 36px", textAlign: "center", opacity: alertFlash }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 24, fontWeight: 700, color: COLORS.error, letterSpacing: 2 }}>PIPELINE DEGRADED — NO RECOVERY</div>
          </div>
        </div>

        {/* RIGHT — AutoRAG */}
        <div style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, padding: "0 0 0 48px" }}>
          <div style={{ background: `${COLORS.success}18`, border: `2px solid ${COLORS.success}66`, borderRadius: 14, padding: "18px 36px", textAlign: "center", boxShadow: `0 0 24px ${COLORS.success}33` }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 800, letterSpacing: 4, color: COLORS.success }}>✓ AUTONOMOUS ENTERPRISE AI</div>
          </div>
          {[
            { label: "Unified Score", value: "0.91",   trend: "↑", color: COLORS.success     },
            { label: "Latency p95",   value: "1.4s",   trend: "↓", color: COLORS.success     },
            { label: "Self-Healing",  value: "ACTIVE", trend: "✓", color: COLORS.accent      },
            { label: "Deploy Status", value: "LIVE",   trend: "✓", color: COLORS.primaryGlow },
          ].map((m, i) => {
            const np = 0.6 + 0.4 * Math.sin(frame * 0.15 + i * 0.8);
            return (
              <div key={m.label} style={{ background: `${m.color}0E`, border: `1.5px solid ${m.color}44`, borderLeft: `4px solid ${m.color}`, borderRadius: 14, padding: "24px 36px", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: `0 0 ${14 * np}px ${m.color}22` }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 28, color: "#D1D5DB" }}>{m.label}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 40, fontWeight: 900, color: m.color, textShadow: `0 0 ${10 * np}px ${m.color}` }}>{m.trend} {m.value}</div>
              </div>
            );
          })}
          <div style={{ background: `linear-gradient(135deg, ${TINT}22, ${COLORS.success}22)`, border: `2px solid ${TINT}`, borderRadius: 12, padding: "20px 36px", textAlign: "center", boxShadow: `0 0 ${20 * glowPulse}px ${TINT}44` }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, fontWeight: 700, color: "#FFFFFF", letterSpacing: 1 }}>CONTINUOUSLY LEARNING · SELF-IMPROVING · SELF-GOVERNING</div>
          </div>
        </div>
      </div>

      {/* ── P3 — Evolution loop ───────────────────────────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, 900, 1170) }}>
        <Chip color={TINT} text="THE AUTONOMOUS EVOLUTION LOOP" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center", textShadow: `0 0 40px ${TINT}44` }}>
          The System Never Stops<br /><span style={{ color: TINT }}>Improving</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "center" }}>
          {LOOP_PHASES.map((p, i) => {
            const o  = fi(frame, 900 + i * 28, 28);
            const activeI = Math.floor(((frame - 900) * 0.025) % LOOP_PHASES.length);
            const isActive = activeI === i;
            const np = 0.6 + 0.4 * Math.sin(frame * 0.18 + i * 1.1);
            return (
              <React.Fragment key={p.label}>
                <div style={{ opacity: o, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "28px 22px", background: isActive ? `${p.color}22` : `${p.color}0A`, border: `2px solid ${isActive ? p.color + "CC" : p.color + "44"}`, borderTop: `4px solid ${p.color}`, borderRadius: 16, minWidth: 170, boxShadow: isActive ? `0 0 ${40 * np}px ${p.color}44` : "none", transform: `scale(${isActive ? 1.08 : 1})`, transition: "transform 0.3s ease" }}>
                  <div style={{ width: 80, height: 80, borderRadius: "50%", background: `${p.color}22`, border: `2.5px solid ${p.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 900, color: p.color, boxShadow: isActive ? `0 0 22px ${p.color}88` : "none" }}>{i + 1}</div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 800, color: isActive ? p.color : "#FFFFFF", letterSpacing: 2 }}>{p.label}</div>
                </div>
                {i < LOOP_PHASES.length - 1 && (
                  <div style={{ opacity: o, fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 32, color: "#3A4458", flexShrink: 0, padding: "0 4px" }}>›</div>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 24, opacity: fi(frame, 980, 30) }}>
          {[
            { text: "Self-improving intelligence",    color: TINT            },
            { text: "Continuous evaluation",          color: "#06B6D4"       },
            { text: "Zero manual intervention",       color: COLORS.success  },
          ].map(b => (
            <div key={b.text} style={{ background: `${b.color}12`, border: `1px solid ${b.color}44`, borderRadius: 30, padding: "12px 28px", fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, color: b.color }}>
              {b.text}
            </div>
          ))}
        </div>
      </div>

      {/* ── P4 — Philosophy words ─────────────────────────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, 1170, 1410) }}>
        <Chip color={TINT} text="AUTONOMOUS ENTERPRISE INTELLIGENCE" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 34, color: "#9CA3AF", textAlign: "center", letterSpacing: 2 }}>
          Not simply AI that works. But AI that continuously:
        </div>
        <div style={{ display: "flex", gap: 48, alignItems: "center", justifyContent: "center" }}>
          {[
            { word: "LEARNS",   color: TINT             },
            { word: "ADAPTS",   color: "#3B82F6"        },
            { word: "GOVERNS",  color: COLORS.success   },
            { word: "IMPROVES", color: COLORS.warning   },
          ].map((pw, i) => {
            const s  = 1170 + 30 + i * 60;
            const o  = fi(frame, s, 30);
            const sc = interpolate(frame, [s, s + 30], [0.7, 1], clamp());
            const np = 0.5 + 0.5 * Math.sin(frame * 0.12 + i * 0.9);
            return (
              <div key={pw.word} style={{ opacity: o, transform: `scale(${sc})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: pw.color, boxShadow: `0 0 ${22 * np}px ${pw.color}` }} />
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 72, fontWeight: 900, color: pw.color, letterSpacing: 4, textShadow: `0 0 ${40 * np}px ${pw.color}` }}>
                  {pw.word}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 30, color: "#6B7280", letterSpacing: 2, opacity: fi(frame, 1340, 30) }}>
          — over time. Autonomously.
        </div>
      </div>

      {/* ── P5 — Final hero ───────────────────────────────────────────── */}
      <div style={{ ...AREA, opacity: interpolate(frame, [1410, 1410 + FADE], [0, 1], clamp()) }}>
        {/* Expanding rings */}
        <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} width={1920} height={1080}>
          {[0, 1, 2, 3].map(ring => {
            const rp = ((frame - 1410 + ring * 25) % 100) / 100;
            return <circle key={ring} cx={960} cy={540} r={rp * 600} fill="none" stroke={TINT} strokeWidth={2} opacity={(1 - rp) * 0.4} />;
          })}
        </svg>

        {/* Glow orb */}
        <div style={{ width: 140, height: 140, borderRadius: "50%", background: `radial-gradient(circle, ${TINT} 0%, ${TINT}55 60%, transparent 100%)`, boxShadow: `0 0 ${60 * glowPulse}px ${TINT}, 0 0 ${120 * glowPulse}px ${TINT}44`, flexShrink: 0 }} />

        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 88, fontWeight: 900, letterSpacing: 8, color: "#FFFFFF", textAlign: "center", textShadow: `0 0 ${50 * glowPulse}px ${TINT}` }}>
          <span style={{ color: "#F97316" }}>AUTO</span>
          <span style={{ color: TINT }}>RAG</span>
          {" "}
          <span style={{ color: "#FFFFFF" }}>ARCHITECT</span>
        </div>

        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 32, fontWeight: 600, color: "#D1D5DB", letterSpacing: 4, textAlign: "center" }}>
          Autonomous Enterprise Intelligence
        </div>

        <div style={{ opacity: fi(frame, 1470, 25), padding: "22px 80px", background: `${TINT}22`, border: `2px solid ${TINT}`, borderRadius: 50, fontFamily: TYPOGRAPHY.fontFamily, fontSize: 36, fontWeight: 900, color: TINT, letterSpacing: 8, boxShadow: `0 0 ${30 * glowPulse}px ${TINT}44`, display: "flex", alignItems: "center", gap: 20 }}>
          <span style={{ display: "inline-block", transform: `rotate(${frame * 4}deg)`, lineHeight: 1 }}>⟳</span>
          <span>GETTING READY</span>
        </div>

        {frame > 1460 && (
          <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: COLORS.success, letterSpacing: 3, opacity: fi(frame, 1460, 20) }}>
            {"> SYSTEM STATUS: EVOLVING"}
            <span style={{ opacity: cursorVisible ? 1 : 0 }}>█</span>
          </div>
        )}
      </div>

      {/* Fade to black */}
      <AbsoluteFill style={{ background: "#000000", opacity: blackout, pointerEvents: "none" }} />
    </SceneBase>
  );
};
