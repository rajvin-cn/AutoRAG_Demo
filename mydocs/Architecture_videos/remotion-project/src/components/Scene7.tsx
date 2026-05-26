/**
 * Scene 7 — Enterprise Deployment & Autonomous Recovery
 * Frames 17063–18616 (local 0–1553, ~52s @ 30fps)
 *
 * Part boundaries (narration-synced):
 *   Part 1  0–171    Intro hero
 *   Part 2  171–501  Blue/Green ECS infrastructure
 *   Part 3  501–1004 Canary traffic shift + live metrics
 *   Part 4  1004–1208 Failure detection + rollback
 *   Part 5  1208–1397 8-stage CI/CD pipeline
 *   Part 6  1397–1553 Final reveal
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[7];
const TINT  = COLORS.primary;
const FADE  = 22;

function clamp() { return { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const }; }
function fi(f: number, s: number, d = 30) { return interpolate(f, [s, s + d], [0, 1], clamp()); }
function actOp(f: number, s: number, e: number) {
  return interpolate(f, [s, s + FADE, e - FADE, e], [0, 1, 1, 0], clamp());
}

const P1 = 171;
const P2 = 501;
const P3 = 1004;
const P4 = 1208;
const P5 = 1397;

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

const CI_STAGES = [
  { abbr: "CODE", name: "Code",        detail: "Commit trigger",     color: COLORS.primaryGlow },
  { abbr: "SEC",  name: "Security",    detail: "SAST + secret scan", color: COLORS.error       },
  { abbr: "UNIT", name: "Unit Test",   detail: "≥ 80% coverage",     color: COLORS.primary     },
  { abbr: "INT",  name: "Integration", detail: "Qdrant + Postgres",  color: COLORS.success     },
  { abbr: "BNK",  name: "Benchmark",   detail: "Score ≥ 0.85 gate",  color: COLORS.warning     },
  { abbr: "GOV",  name: "Governance",  detail: "Human approval",     color: COLORS.accent      },
  { abbr: "CNR",  name: "Canary",      detail: "10-min window",      color: COLORS.primaryGlow },
  { abbr: "PROD", name: "Production",  detail: "Blue/Green ECS",     color: COLORS.success     },
];

export const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = 0.5 + 0.5 * Math.sin(frame * 0.4);

  // Part 3 — canary traffic shift
  const greenPct = Math.round(interpolate(frame, [P2 + 60, P3 - 60], [0, 100], clamp()));
  const bluePct  = 100 - greenPct;

  // Part 4 — failure spike & rollback
  const spikeFrame   = 1060;
  const isSpike      = frame >= spikeFrame;
  const rollbackDone = frame >= 1160;
  const alertPulse   = isSpike ? (0.5 + 0.5 * Math.sin(frame * 0.35)) : 0;
  const rbBlue       = rollbackDone ? 100 : 0;
  const rbGreen      = 100 - rbBlue;

  // Part 5 — CI/CD packet
  const packetStage = interpolate(frame, [P4 + 20, P5 - 20], [0, 8], clamp());

  return (
    <SceneBase scene={SCENE} tint={TINT}>
      <Audio src={staticFile("audio/scene7-deployment_padded.wav")} startFrom={0} volume={1} />

      {/* ── PART 1 — Intro hero ─────────────────────────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, 0, P1) }}>
        <Chip color={TINT} text="AGENT 09 · DEPLOYER" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 72, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.1, textShadow: `0 0 50px ${TINT}55` }}>
          Continuous AI<br /><span style={{ color: TINT }}>Evolution</span>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["ZERO DOWNTIME", "AUTONOMOUS RECOVERY", "GOVERNED DEPLOYMENT"].map(tag => (
            <div key={tag} style={{ background: `${TINT}18`, border: `1.5px solid ${TINT}55`, borderRadius: 10, padding: "14px 32px", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, fontWeight: 700, color: COLORS.primaryGlow, letterSpacing: 2 }}>
              {tag}
            </div>
          ))}
        </div>
        <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: COLORS.success, letterSpacing: 3, opacity: 0.6 + 0.4 * flash }}>
          ◉ UPTIME: 99.99% AVAILABLE
        </div>
      </div>

      {/* ── PART 2 — Blue/Green ECS cards ───────────────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, P1, P2) }}>
        <Chip color={TINT} text="BLUE / GREEN ECS FARGATE DEPLOYMENT" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>
          Zero-Downtime Infrastructure
        </div>
        <div style={{ display: "flex", gap: 40, width: "100%" }}>
          {/* Blue */}
          <div style={{ flex: 1, background: "#07131F", border: "3px solid #3B82F6", borderTop: "5px solid #3B82F6", borderRadius: 18, padding: "40px 44px", opacity: fi(frame, P1 + 20, 40), boxShadow: `0 0 30px #3B82F633` }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 900, color: "#3B82F6", letterSpacing: 3, marginBottom: 20 }}>◉ BLUE · CURRENT PRODUCTION</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 40, fontWeight: 800, color: "#FFFFFF", marginBottom: 12 }}>v1.4 · Stable</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: "#9CA3AF", marginBottom: 28 }}>ECS Fargate · 3 tasks · Healthy</div>
            <div style={{ display: "flex", gap: 16 }}>
              {["Task 1", "Task 2", "Task 3"].map(t => (
                <div key={t} style={{ flex: 1, background: "#3B82F622", border: "1.5px solid #3B82F6", borderRadius: 10, padding: "14px", textAlign: "center", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 700, color: "#3B82F6" }}>{t}</div>
              ))}
            </div>
          </div>
          {/* Green */}
          <div style={{ flex: 1, background: `${COLORS.success}10`, border: `3px solid ${COLORS.success}`, borderTop: `5px solid ${COLORS.success}`, borderRadius: 18, padding: "40px 44px", opacity: fi(frame, P1 + 55, 40), boxShadow: `0 0 30px ${COLORS.success}33` }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 900, color: COLORS.success, letterSpacing: 3, marginBottom: 20 }}>◈ GREEN · NEW VERSION</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 40, fontWeight: 800, color: "#FFFFFF", marginBottom: 12 }}>v1.5 · Deploying</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: "#9CA3AF", marginBottom: 28 }}>ECS Fargate · Spawning tasks…</div>
            <div style={{ display: "flex", gap: 16 }}>
              {["Task 1", "Task 2", "Task 3"].map((t, i) => (
                <div key={t} style={{ flex: 1, background: `${COLORS.success}22`, border: `1.5px solid ${COLORS.success}`, borderRadius: 10, padding: "14px", textAlign: "center", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 700, color: COLORS.success, opacity: fi(frame, P1 + 80 + i * 40, 30) }}>{t}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── PART 3 — Canary traffic shift ───────────────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, P2, P3) }}>
        <Chip color={COLORS.success} text="CANARY TRAFFIC ROUTING — LIVE SHIFT" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>Traffic Migration</div>
        <div style={{ display: "flex", gap: 40, width: "100%", alignItems: "center" }}>
          <div style={{ flex: 1, textAlign: "center", background: "#07131F", border: "3px solid #3B82F6", borderRadius: 18, padding: "40px 32px" }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: "#3B82F6", letterSpacing: 2, marginBottom: 16 }}>BLUE (Current)</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 112, fontWeight: 900, color: "#3B82F6", lineHeight: 1 }}>{bluePct}%</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF", marginTop: 14 }}>v1.4 · ECS Fargate</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, flexShrink: 0 }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 56, color: COLORS.success }}>⇄</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, color: "#9CA3AF", textAlign: "center", lineHeight: 1.7 }}>10-min<br />canary</div>
          </div>
          <div style={{ flex: 1, textAlign: "center", background: `${COLORS.success}10`, border: `3px solid ${COLORS.success}`, borderRadius: 18, padding: "40px 32px", boxShadow: `0 0 40px ${COLORS.success}33` }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: COLORS.success, letterSpacing: 2, marginBottom: 16 }}>GREEN (New)</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 112, fontWeight: 900, color: COLORS.success, lineHeight: 1 }}>{greenPct}%</div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF", marginTop: 14 }}>v1.5 · ECS Fargate</div>
          </div>
        </div>
        {/* Traffic bar */}
        <div style={{ width: "100%", height: 28, display: "flex", borderRadius: 14, overflow: "hidden" }}>
          <div style={{ width: `${bluePct}%`, background: "#3B82F6", transition: "width 0.05s" }} />
          <div style={{ width: `${greenPct}%`, background: COLORS.success, transition: "width 0.05s" }} />
        </div>
        <div style={{ display: "flex", gap: 24, width: "100%" }}>
          {[
            { label: "Latency p95", value: "121ms", color: "#3B82F6"      },
            { label: "Error Rate",  value: "0.02%", color: COLORS.success  },
            { label: "CPU Util",    value: "34%",   color: COLORS.primaryGlow },
            { label: "Health",      value: "✓ OK",  color: COLORS.success  },
          ].map(m => (
            <div key={m.label} style={{ flex: 1, background: "rgba(8,12,24,0.92)", border: `1.5px solid ${m.color}44`, borderTop: `3px solid ${m.color}`, borderRadius: 12, padding: "22px 20px", textAlign: "center" }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: "#9CA3AF", marginBottom: 10 }}>{m.label}</div>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 36, fontWeight: 900, color: m.color }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PART 4 — Failure detection + rollback ───────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, P3, P4) }}>
        <Chip color={COLORS.error} text="ANOMALY DETECTED — AUTOMATIC ROLLBACK" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: COLORS.error, textAlign: "center", textShadow: `0 0 30px ${COLORS.error}55`, opacity: 0.7 + 0.3 * flash }}>
          Self-Healing Triggered
        </div>
        <div style={{ display: "flex", gap: 40, width: "100%", alignItems: "stretch" }}>
          <div style={{ flex: 1, textAlign: "center", background: "#07131F", border: `3px solid ${rollbackDone ? "#3B82F6" : "#3B82F644"}`, borderRadius: 18, padding: "40px 32px", boxShadow: rollbackDone ? "0 0 40px #3B82F655" : "none" }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: "#3B82F6", letterSpacing: 2, marginBottom: 16 }}>
              BLUE · {rollbackDone ? "RESTORED" : "STANDBY"}
            </div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 112, fontWeight: 900, color: "#3B82F6", lineHeight: 1 }}>
              {rbBlue}%
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, flexShrink: 0 }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 64, color: rollbackDone ? COLORS.success : COLORS.error, opacity: alertPulse }}>
              {rollbackDone ? "✓" : "⟲"}
            </div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, color: "#9CA3AF", textAlign: "center" }}>
              {rollbackDone ? "COMPLETE" : "ROLLING BACK"}
            </div>
            {isSpike && (
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 58, fontWeight: 900, color: rollbackDone ? COLORS.success : COLORS.error, textShadow: `0 0 20px ${rollbackDone ? COLORS.success : COLORS.error}88` }}>
                {rollbackDone ? "42s" : `${Math.round((frame - spikeFrame) * (42 / 100))}s`}
              </div>
            )}
          </div>
          <div style={{ flex: 1, textAlign: "center", background: `${COLORS.error}10`, border: `3px solid ${rollbackDone ? `${COLORS.error}33` : COLORS.error}`, borderRadius: 18, padding: "40px 32px" }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, color: COLORS.error, letterSpacing: 2, marginBottom: 16 }}>
              GREEN · {rollbackDone ? "RETIRED" : "UNSTABLE"}
            </div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 112, fontWeight: 900, color: rollbackDone ? `${COLORS.error}44` : COLORS.error, lineHeight: 1 }}>
              {rbGreen}%
            </div>
          </div>
        </div>
        <div style={{ background: `${COLORS.error}15`, border: `2px solid ${COLORS.error}`, borderRadius: 14, padding: "20px 56px", width: "100%", textAlign: "center", opacity: alertPulse }}>
          <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 26, fontWeight: 700, color: COLORS.error, letterSpacing: 3 }}>
            ⚠ p95 LATENCY SPIKE — AUTO-ROLLBACK ARMED — BLUE RESTORED IN 42s
          </div>
        </div>
      </div>

      {/* ── PART 5 — 8-stage CI/CD pipeline ────────────────────────── */}
      <div style={{ ...AREA, opacity: actOp(frame, P4, P5) }}>
        <Chip color={COLORS.accent} text="8-STAGE CI/CD GOVERNANCE PIPELINE" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 68, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>
          Every Commit is Governed
        </div>
        <div style={{ display: "flex", alignItems: "stretch", width: "100%", gap: 0 }}>
          {CI_STAGES.map((s, i) => {
            const stageO  = fi(frame, P4 + 20 + i * 22, 30);
            const isActive = Math.floor(packetStage) === i;
            const isDone   = packetStage > i;
            const col      = isDone ? COLORS.success : s.color;
            const np       = isActive ? (0.5 + 0.5 * Math.sin(frame * 0.25)) : 0;
            return (
              <React.Fragment key={s.abbr}>
                <div style={{
                  flex: 1, opacity: stageO,
                  background: isDone ? `${COLORS.success}18` : isActive ? `${s.color}22` : "rgba(8,12,24,0.92)",
                  border: `${isDone || isActive ? 2 : 1.5}px solid ${col}${isDone ? "AA" : isActive ? "CC" : "33"}`,
                  borderTop: `4px solid ${col}`,
                  borderRadius: 12, padding: "20px 10px",
                  textAlign: "center", minWidth: 0,
                  boxShadow: isActive ? `0 0 ${28 * np}px ${col}55` : "none",
                }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: "50%",
                    background: isDone ? `${COLORS.success}22` : `${col}22`,
                    border: `2px solid ${isDone ? COLORS.success : col}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 12px",
                    fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 14, fontWeight: 900, color: isDone ? COLORS.success : col,
                    boxShadow: isActive ? `0 0 14px ${col}88` : "none",
                  }}>
                    {isDone ? "✓" : s.abbr}
                  </div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 20, fontWeight: 700, color: isDone ? COLORS.success : isActive ? col : "#FFFFFF", marginBottom: 6 }}>{s.name}</div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, color: "#9CA3AF", lineHeight: 1.4 }}>{s.detail}</div>
                </div>
                {i < CI_STAGES.length - 1 && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: 22, color: packetStage > i ? COLORS.success : "#3A4458", fontSize: 24, fontWeight: 700 }}>›</div>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 24, width: "100%" }}>
          {[
            { label: "Auto-rollback",  detail: "Error > 1% · p95 > 3s", color: COLORS.error   },
            { label: "Score Gate",     detail: "Unified Score ≥ 0.85",   color: COLORS.success },
            { label: "Canary Window",  detail: "10 minutes standby",     color: COLORS.warning },
          ].map(g => (
            <div key={g.label} style={{ flex: 1, background: `${g.color}12`, border: `1.5px solid ${g.color}44`, borderRadius: 12, padding: "22px 28px", textAlign: "center" }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 26, fontWeight: 700, color: g.color, marginBottom: 8 }}>{g.label}</div>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, color: "#9CA3AF" }}>{g.detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PART 6 — Final reveal ───────────────────────────────────── */}
      <div style={{ ...AREA, opacity: interpolate(frame, [P5, P5 + FADE], [0, 1], clamp()) }}>
        <Chip color={TINT} text="ENTERPRISE AI DEPLOYMENT" />
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 72, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.1, textShadow: `0 0 60px ${TINT}55` }}>
          Autonomous<br /><span style={{ color: TINT }}>Enterprise Deployment</span>
        </div>
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap", justifyContent: "center" }}>
          {[
            { label: "Zero Downtime",   color: COLORS.success     },
            { label: "Self-Healing",    color: COLORS.primaryGlow },
            { label: "Governed AI",     color: COLORS.accent      },
            { label: "60s Rollback",    color: COLORS.warning     },
          ].map(p => (
            <div key={p.label} style={{ background: `${p.color}18`, border: `2px solid ${p.color}`, borderRadius: 14, padding: "18px 40px", fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 700, color: p.color, letterSpacing: 2, boxShadow: `0 0 20px ${p.color}44` }}>
              {p.label}
            </div>
          ))}
        </div>
        <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 32, color: COLORS.primaryGlow, letterSpacing: 1, textAlign: "center" }}>
          Zero Downtime · Self-Healing · Governed AI
        </div>
      </div>

    </SceneBase>
  );
};
