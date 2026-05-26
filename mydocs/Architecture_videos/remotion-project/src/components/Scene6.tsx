/**
 * Scene 6 — Autonomous Self-Improvement Loop (SCENES[6], local 0–3717)
 * Act boundaries (14.8 f/word): 0 | 547 | 813 | 1168 | 1597 | 2041 | 2514 | 2958 | 3284 | 3717
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[6];
const TINT  = COLORS.success;
const FADE  = 20;
const ACTS  = [0, 547, 813, 1168, 1597, 2041, 2514, 2958, 3284, 3717] as const;

function clamp() { return { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const }; }
function fi(f: number, s: number, d = 30) { return interpolate(f, [s, s + d], [0, 1], clamp()); }
function actOp(f: number, i: number) {
  const s = ACTS[i], e = ACTS[i + 1];
  return interpolate(f, [s, s + FADE, e - FADE, e], [0, 1, 1, 0], clamp());
}

const AREA: React.CSSProperties = {
  position: "absolute",
  top: 92, left: 80, right: 80, bottom: 148,
  display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center",
  gap: 36, overflow: "hidden",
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

export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const ops   = ACTS.slice(0, -1).map((_, i) => actOp(frame, i));
  const flash = 0.5 + 0.5 * Math.sin(frame * 0.45);

  const driftScore = interpolate(frame, [813, 1100], [0.88, 0.74], clamp());
  const showAfter  = fi(frame, 1780, 60) > 0.5;
  const bluePct    = Math.round(interpolate(frame, [2988, 3220], [100, 0], clamp()));
  const greenPct   = 100 - bluePct;

  return (
    <SceneBase scene={SCENE} tint={TINT}>
      <Audio src={staticFile("audio/scene6-loop_padded.wav")} startFrom={0} volume={1} />

      {/* ACT 0 */}
      <div style={{ ...AREA, opacity: ops[0] }}>
        <Chip color={TINT} text="AGENT 06 · SELF-IMPROVEMENT LOOP" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 72, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.1, textShadow: `0 0 40px ${TINT}44` }}>
          Autonomous<br /><span style={{ color: TINT }}>Self-Improvement Loop</span>
        </div>
        <div style={{ display: "flex", gap: 32, width: "100%" }}>
          {[
            { label: "Static AI",         points: ["Deployed once and forgotten", "Degrades silently over time", "Manual fixes take days"],         color: COLORS.error },
            { label: "AutoRAG Architect", points: ["Monitors production 24/7",    "Diagnoses failures automatically", "Self-heals in production"], color: TINT         },
          ].map(item => (
            <div key={item.label} style={{ flex: 1, background: "rgba(8,12,24,0.92)", border: `2px solid ${item.color}55`, borderTop: `5px solid ${item.color}`, borderRadius: 18, padding: "40px 44px" }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 36, fontWeight: 800, color: item.color, marginBottom: 28 }}>{item.label}</div>
              {item.points.map(p => (
                <div key={p} style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: item.color, flexShrink: 0 }} />
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 28, color: "#C0CCD8", lineHeight: 1.4 }}>{p}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ACT 1 — Observer */}
      <div style={{ ...AREA, opacity: ops[1] }}>
        <Chip color="#00E5FF" text="OBSERVER — LIVE PRODUCTION MONITORING" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>Live Telemetry Streams</div>
        <div style={{ display: "flex", gap: 28, width: "100%" }}>
          {[
            { label: "Latency p95",   value: "2.41s",  trend: "↑", color: COLORS.warning     },
            { label: "Unified Score", value: "0.74",   trend: "↓", color: COLORS.error       },
            { label: "Recall@5",      value: "0.68",   trend: "↓", color: COLORS.error       },
            { label: "Cost/Query",    value: "$0.018", trend: "→", color: COLORS.primaryGlow },
          ].map((t, i) => {
            const np = 0.7 + 0.3 * Math.sin(frame * 0.15 + i * 1.2);
            return (
              <div key={t.label} style={{ flex: 1, background: "rgba(8,12,24,0.92)", border: `2px solid ${t.color}55`, borderTop: `5px solid ${t.color}`, borderRadius: 16, padding: "32px 24px", textAlign: "center", boxShadow: `0 0 ${26 * np}px ${t.color}33` }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF", marginBottom: 14 }}>{t.label}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 64, fontWeight: 900, color: t.color, lineHeight: 1 }}>{t.value}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 40, color: t.color, marginTop: 10, opacity: np }}>{t.trend}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ACT 2 — Drift */}
      <div style={{ ...AREA, opacity: ops[2] }}>
        <Chip color={COLORS.error} text="DRIFT DETECTED — THRESHOLD BREACHED" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: COLORS.error, textAlign: "center", textShadow: `0 0 30px ${COLORS.error}66` }}>Autonomous Cycle Triggered</div>
        <div style={{ display: "flex", gap: 48, alignItems: "center", width: "100%" }}>
          <div style={{ width: 340, flexShrink: 0, background: "rgba(8,12,24,0.92)", border: `3px solid ${COLORS.error}`, borderRadius: 20, padding: "44px 36px", textAlign: "center", boxShadow: `0 0 ${50 * flash}px ${COLORS.error}44` }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, color: "#9CA3AF", marginBottom: 18 }}>Unified Score</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 108, fontWeight: 900, color: COLORS.error, lineHeight: 1 }}>{driftScore.toFixed(2)}</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: COLORS.error, marginTop: 16, opacity: flash }}>⚠ BELOW GATE 0.85</div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
            {[
              { label: "Drift Started", value: "14 min ago",    color: COLORS.error   },
              { label: "Gate",          value: "≥ 0.85",        color: TINT           },
              { label: "Action",        value: "Auto-diagnose", color: COLORS.warning },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(8,12,24,0.92)", border: `1.5px solid ${s.color}44`, borderLeft: `5px solid ${s.color}`, borderRadius: 12, padding: "22px 32px" }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 28, color: "#9CA3AF" }}>{s.label}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 34, fontWeight: 800, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: `${COLORS.error}15`, border: `2px solid ${COLORS.error}`, borderRadius: 14, padding: "22px 56px", opacity: flash, width: "100%", textAlign: "center" }}>
          <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 28, fontWeight: 700, color: COLORS.error, letterSpacing: 3 }}>⟲  AUTONOMOUS IMPROVEMENT CYCLE INITIATED</div>
        </div>
      </div>

      {/* ACT 3 — Diagnoser */}
      <div style={{ ...AREA, opacity: ops[3] }}>
        <Chip color={COLORS.warning} text="DIAGNOSER — ROOT CAUSE CLASSIFICATION" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>5-Category Failure Analysis</div>
        <div style={{ display: "flex", gap: 20, width: "100%" }}>
          {[
            { abbr: "RET", label: "Retrieval Miss",  desc: "Top-K missed relevant chunks",  color: COLORS.error,       hit: true  },
            { abbr: "HAL", label: "Hallucination",   desc: "LLM fabricated beyond context", color: COLORS.warning,     hit: false },
            { abbr: "OVF", label: "Ctx Overflow",    desc: "Token budget exceeded",         color: COLORS.primaryGlow, hit: false },
            { abbr: "LAT", label: "Latency Spike",   desc: "p95 response > 3s SLA",        color: COLORS.accent,      hit: false },
            { abbr: "INC", label: "Incomplete",      desc: "Missing key sub-questions",     color: TINT,               hit: false },
          ].map((f, i) => {
            const o    = fi(frame, 1168 + i * 65, 35);
            const glow = f.hit ? flash : 0.6;
            return (
              <div key={f.abbr} style={{ flex: 1, opacity: o, background: f.hit ? `${f.color}22` : "rgba(8,12,24,0.92)", border: `${f.hit ? 3 : 1.5}px solid ${f.color}${f.hit ? "CC" : "44"}`, borderTop: `5px solid ${f.color}`, borderRadius: 16, padding: "30px 16px", textAlign: "center", boxShadow: f.hit ? `0 0 ${50 * glow}px ${f.color}55` : "none" }}>
                <div style={{ width: 72, height: 72, borderRadius: "50%", background: `${f.color}22`, border: `2px solid ${f.color}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 900, color: f.color, boxShadow: f.hit ? `0 0 20px ${f.color}88` : "none" }}>{f.abbr}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, fontWeight: 700, color: f.hit ? f.color : "#FFFFFF", marginBottom: 12 }}>{f.label}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, color: "#9CA3AF", lineHeight: 1.6 }}>{f.desc}</div>
                {f.hit && <div style={{ marginTop: 16, fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 14, color: f.color, letterSpacing: 2, opacity: glow }}>★ ROOT CAUSE</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* ACT 4 — Improver */}
      <div style={{ ...AREA, opacity: ops[4] }}>
        <Chip color={TINT} text="IMPROVER — GENERATING PIPELINE VARIANTS" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>Hyperparameter Tuning</div>
        <div style={{ display: "flex", gap: 32, width: "100%", alignItems: "stretch" }}>
          <div style={{ flex: 3, background: "rgba(8,12,24,0.92)", border: `2px solid ${TINT}44`, borderTop: `5px solid ${TINT}`, borderRadius: 16, padding: "36px 40px" }}>
            {[
              { param: "Chunk Size",    before: "512",  after: "1024", unit: "tokens" },
              { param: "Chunk Overlap", before: "64",   after: "128",  unit: "tokens" },
              { param: "Top-K",         before: "5",    after: "15",   unit: "docs"   },
              { param: "Reranker",      before: "OFF",  after: "ON",   unit: ""       },
            ].map((c, i) => {
              const rowO = fi(frame, 1597 + i * 60, 35);
              return (
                <div key={c.param} style={{ opacity: rowO, display: "flex", alignItems: "center", gap: 28, marginBottom: 28 }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, color: "#9CA3AF", width: 220, flexShrink: 0 }}>{c.param}</div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 32, fontWeight: 700, color: showAfter ? "#3A4458" : COLORS.error, textDecoration: showAfter ? "line-through" : "none", minWidth: 110 }}>{c.before}{c.unit && ` ${c.unit}`}</div>
                  <div style={{ color: "#3A4458", fontSize: 30 }}>→</div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 36, fontWeight: 900, color: TINT, opacity: showAfter ? 1 : 0.15 }}>{c.after}{c.unit && ` ${c.unit}`}</div>
                </div>
              );
            })}
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
            {[
              { label: "Variants",  value: "12",     color: TINT               },
              { label: "Parallel",  value: "12",     color: COLORS.primaryGlow },
              { label: "ETA",       value: "~4 min", color: COLORS.warning     },
            ].map(s => (
              <div key={s.label} style={{ flex: 1, background: "rgba(8,12,24,0.92)", border: `1.5px solid ${s.color}44`, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 58, fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF", marginTop: 10 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ACT 5 — Evaluator */}
      <div style={{ ...AREA, opacity: ops[5] }}>
        <Chip color={COLORS.primaryGlow} text="EVALUATOR — VARIANT SCORING · BEST PIPELINE WINS" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>Pipeline Leaderboard</div>
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "180px 1fr 150px 150px 150px", gap: 16, padding: "0 28px" }}>
            {["Pipeline", "Score Bar", "Unified", "Recall@5", "Faithful"].map(h => (
              <div key={h} style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, color: "#5A6678", letterSpacing: 1 }}>{h}</div>
            ))}
          </div>
          {[
            { id: "V-004", score: 0.91, recall: 0.93, faith: 0.89, winner: true  },
            { id: "V-003", score: 0.83, recall: 0.85, faith: 0.80, winner: false },
            { id: "V-002", score: 0.76, recall: 0.79, faith: 0.72, winner: false },
            { id: "V-001", score: 0.71, recall: 0.68, faith: 0.65, winner: false },
          ].map((p, i) => {
            const rowO = fi(frame, 2041 + i * 55, 35);
            const barW = interpolate(frame, [2041 + i * 55 + 40, 2041 + i * 55 + 120], [0, p.score], clamp());
            const np   = 0.6 + 0.4 * Math.sin(frame * 0.18);
            const col  = p.winner ? "#FFD700" : p.score >= 0.85 ? TINT : p.score >= 0.70 ? COLORS.warning : COLORS.error;
            return (
              <div key={p.id} style={{ opacity: rowO, display: "grid", gridTemplateColumns: "180px 1fr 150px 150px 150px", gap: 16, padding: "22px 28px", background: p.winner ? `${col}18` : "rgba(8,12,24,0.92)", border: `${p.winner ? 2 : 1.5}px solid ${col}${p.winner ? "88" : "33"}`, borderRadius: 14, alignItems: "center", boxShadow: p.winner ? `0 0 ${32 * np}px ${col}44` : "none" }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 28, fontWeight: 700, color: col }}>{p.winner && "🏆 "}{p.id}</div>
                <div style={{ height: 24, background: "rgba(255,255,255,0.06)", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${barW * 100}%`, height: "100%", background: col, borderRadius: 4 }} />
                </div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 32, fontWeight: 900, color: col }}>{p.score.toFixed(2)}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 28, color: "#9CA3AF" }}>{p.recall.toFixed(2)}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 28, color: "#9CA3AF" }}>{p.faith.toFixed(2)}</div>
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: TINT, letterSpacing: 2, opacity: fi(frame, 2330, 30) }}>
          WINNER: V-004 — SCORE 0.91 ≥ GATE 0.85 → PROMOTION ELIGIBLE
        </div>
      </div>

      {/* ACT 6 — Governance */}
      <div style={{ ...AREA, opacity: ops[6] }}>
        <Chip color={COLORS.primary} text="GOVERNANCE GATE — DEPLOYMENT DECISION MATRIX" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>3-Tier Risk Routing</div>
        <div style={{ display: "flex", gap: 28, width: "100%" }}>
          {[
            { range: "Score ≥ 0.85", label: "AUTO DEPLOY",   sub: "ECS Blue/Green promotion",     color: TINT,           icon: "AUTO", active: true  },
            { range: "0.70 – 0.84",  label: "HITL APPROVAL", sub: "Email + WhatsApp to lead",     color: COLORS.warning, icon: "HITL", active: false },
            { range: "Score < 0.70", label: "HARD BLOCK",    sub: "Re-loop Diagnoser → Improver", color: COLORS.error,   icon: "STOP", active: false },
          ].map((g, i) => {
            const o  = fi(frame, 2514 + i * 88, 40);
            const np = 0.6 + 0.4 * Math.sin(frame * 0.18);
            return (
              <div key={g.label} style={{ flex: 1, opacity: o, background: g.active ? `${g.color}22` : "rgba(8,12,24,0.92)", border: `${g.active ? 3 : 1.5}px solid ${g.color}${g.active ? "BB" : "44"}`, borderTop: `5px solid ${g.color}`, borderRadius: 18, padding: "40px 28px", textAlign: "center", boxShadow: g.active ? `0 0 ${50 * np}px ${g.color}55` : "none" }}>
                <div style={{ width: 88, height: 88, borderRadius: "50%", background: `${g.color}22`, border: `2px solid ${g.color}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 22px", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 900, color: g.color, boxShadow: g.active ? `0 0 24px ${g.color}88` : "none" }}>{g.icon}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: g.color, letterSpacing: 2, marginBottom: 14 }}>{g.range}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 36, fontWeight: 900, color: g.active ? g.color : "#FFFFFF", marginBottom: 14 }}>{g.label}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF", lineHeight: 1.6 }}>{g.sub}</div>
                {g.active && <div style={{ marginTop: 18, fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, color: g.color, letterSpacing: 2, opacity: np }}>✓ V-004 QUALIFIES</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* ACT 7 — Deployer */}
      <div style={{ ...AREA, opacity: ops[7] }}>
        <Chip color={COLORS.accent} text="DEPLOYER — BLUE / GREEN ECS FARGATE" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>Safe Traffic Shift</div>
        <div style={{ display: "flex", alignItems: "stretch", gap: 48, width: "100%" }}>
          <div style={{ flex: 1, background: "#07131F", border: "3px solid #3B82F6", borderRadius: 18, padding: "44px 36px", textAlign: "center" }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 24, color: "#3B82F6", letterSpacing: 2, marginBottom: 20 }}>BLUE  (Current)</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 112, fontWeight: 900, color: "#3B82F6", lineHeight: 1 }}>{bluePct}%</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, color: "#9CA3AF", marginTop: 20 }}>V-003 · Score 0.83</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, flexShrink: 0 }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 56, color: TINT }}>→</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF", textAlign: "center", lineHeight: 1.8 }}>10-min canary<br />rollback armed</div>
          </div>
          <div style={{ flex: 1, background: `${TINT}15`, border: `3px solid ${TINT}`, borderRadius: 18, padding: "44px 36px", textAlign: "center", boxShadow: `0 0 50px ${TINT}33` }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 24, color: TINT, letterSpacing: 2, marginBottom: 20 }}>GREEN  (New)</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 112, fontWeight: 900, color: TINT, lineHeight: 1 }}>{greenPct}%</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, color: "#9CA3AF", marginTop: 20 }}>V-004 · Score 0.91</div>
          </div>
        </div>
        <div style={{ width: "100%", height: 28, background: "#07131F", borderRadius: 14, overflow: "hidden", display: "flex" }}>
          <div style={{ width: `${bluePct}%`, background: "#3B82F6", borderRadius: "14px 0 0 14px" }} />
          <div style={{ width: `${greenPct}%`, background: TINT, borderRadius: "0 14px 14px 0" }} />
        </div>
        <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: TINT, letterSpacing: 2, opacity: greenPct >= 90 ? (0.6 + 0.4 * Math.sin(frame * 0.2)) : 0 }}>
          ✓ PROMOTION COMPLETE — BLUE ON STANDBY — AUTO-ROLLBACK ARMED
        </div>
      </div>

      {/* ACT 8 — Final */}
      <div style={{ ...AREA, opacity: ops[8] }}>
        <Chip color={TINT} text="AUTONOMOUS ENTERPRISE INTELLIGENCE" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 72, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.15, textShadow: `0 0 60px ${TINT}44` }}>
          The Platform Does Not Wait.<br /><span style={{ color: TINT }}>It Acts.</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "center" }}>
          {[
            { abbr: "OBS",  name: "Observer",  role: "OBSERVE",  color: "#00E5FF"          },
            { abbr: "DX",   name: "Diagnoser", role: "DIAGNOSE", color: COLORS.warning     },
            { abbr: "IMP",  name: "Improver",  role: "IMPROVE",  color: TINT               },
            { abbr: "EVAL", name: "Evaluator", role: "EVALUATE", color: COLORS.primaryGlow },
            { abbr: "DPLY", name: "Deployer",  role: "DEPLOY",   color: COLORS.accent      },
          ].map((a, i) => {
            const cardO  = fi(frame, 3284 + i * 30, 30);
            const arrowO = i < 4 ? fi(frame, 3284 + i * 30 + 50, 22) : 0;
            const np     = 0.7 + 0.3 * Math.sin(frame * 0.14 + i * 1.1);
            const pkt    = i < 4 ? ((frame - 3284) * 1.5 + i * 80) % 130 / 130 : 0;
            return (
              <React.Fragment key={a.abbr}>
                <div style={{ opacity: cardO, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "28px 24px", background: `${a.color}12`, border: `2px solid ${a.color}55`, borderTop: `4px solid ${a.color}`, borderRadius: 16, minWidth: 190, boxShadow: `0 0 ${34 * np}px ${a.color}28` }}>
                  <div style={{ width: 96, height: 96, borderRadius: "50%", background: `${a.color}22`, border: `2.5px solid ${a.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 900, color: a.color, boxShadow: `0 0 ${22 * np}px ${a.color}66` }}>{a.abbr}</div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, fontWeight: 700, color: a.color, whiteSpace: "nowrap" }}>{a.name}</div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 15, color: "#9CA3AF", background: `${a.color}18`, border: `1px solid ${a.color}33`, borderRadius: 20, padding: "4px 16px", letterSpacing: 1 }}>{a.role}</div>
                </div>
                {i < 4 && (
                  <div style={{ opacity: arrowO, position: "relative", width: 52, flexShrink: 0, height: 4 }}>
                    <div style={{ width: "100%", height: 2, background: `${TINT}33`, position: "absolute", top: 1 }}>
                      <div style={{ position: "absolute", left: `${pkt * 100}%`, top: -5, width: 12, height: 12, borderRadius: "50%", background: TINT, boxShadow: `0 0 10px ${TINT}`, transform: "translateX(-50%)" }} />
                    </div>
                    <div style={{ position: "absolute", right: -8, top: "50%", transform: "translateY(-50%)", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 26, color: TINT, lineHeight: 1 }}>›</div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ opacity: fi(frame, 3560, 30), textAlign: "center" }}>
          <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 32, color: "#9CA3AF", lineHeight: 1.7 }}>
            Diagnoses. Improves. Validates. Deploys. <span style={{ color: TINT, fontWeight: 700 }}>Automatically.</span>
          </div>
        </div>
      </div>

    </SceneBase>
  );
};
