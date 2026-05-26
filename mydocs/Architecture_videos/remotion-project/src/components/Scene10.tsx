/**
 * Scene 10 — Operational Simplicity & Enterprise Workflow
 * Frames 21651–22769 (local 0–1118, ≈37.3s @ 30fps)
 *
 * Word-rate: 16.29 fps/word | 1s lead pad = 30f
 *   Act 1  (30–355):  c1 — Pipeline Configurator 6-step wizard + YAML typewriter
 *   Act 2a (355–530): c2 — Live Ingestion pipeline with PII scrub
 *   Act 2b (530–690): c2 — Evaluation console with adversarial tests
 *   Act 2c (690–827): c2 — Governance dashboard: approval + timeline + audit log
 *   Act 3  (827–1118): c3 — Final platform reveal + hero text
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { SceneBase } from "./SceneBase";

const SCENE = SCENES[10];
const FADE = 25;

// ─── Act boundaries ───────────────────────────────────────────────────────────
const A1_END   = 355;   // c1 ends — configurator
const A2A_END  = 530;   // ingestion panel
const A2B_END  = 690;   // evaluation panel
const A2C_END  = 827;   // governance panel
// A3 runs 827–1118

function actO(frame: number, start: number, end: number) {
  return interpolate(frame, [start, start + FADE, end - FADE, end], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
}

// ─── YAML content (shown progressively) ──────────────────────────────────────
const YAML_LINES = [
  { text: "# AutoRAG Architect — Generated Config",  color: "#6B7280" },
  { text: "pipeline:",                                color: "#A78BFA" },
  { text: "  llm: claude-3-5-sonnet",                color: "#F9FAFB" },
  { text: "  retrieval:",                             color: "#A78BFA" },
  { text: "    strategy: hybrid",                    color: "#10B981" },
  { text: "    top_k: 15",                           color: "#F59E0B" },
  { text: "  chunking:",                              color: "#A78BFA" },
  { text: "    size: 1024",                          color: "#F59E0B" },
  { text: "    overlap: 128",                        color: "#F59E0B" },
  { text: "security:",                               color: "#A78BFA" },
  { text: "  pii_masking: enabled",                  color: "#10B981" },
  { text: "  audit_log: insert_only",                color: "#10B981" },
  { text: "deployment:",                              color: "#A78BFA" },
  { text: "  provider: aws_ecs_fargate",             color: "#00E5FF" },
  { text: "  strategy: blue_green",                  color: "#00E5FF" },
  { text: "  score_gate: 0.85",                      color: "#F97316" },
];

// ─── Wizard steps ─────────────────────────────────────────────────────────────
const WIZARD_STEPS = [
  { n: 1, label: "LLM Provider",       value: "Claude 3.5 Sonnet",   color: COLORS.primary     },
  { n: 2, label: "Retrieval Mode",     value: "Hybrid Search",        color: COLORS.primaryGlow },
  { n: 3, label: "Chunking Strategy",  value: "1024 tokens / 128 overlap", color: COLORS.success },
  { n: 4, label: "Security Controls",  value: "PII + RBAC + Audit",   color: COLORS.error       },
  { n: 5, label: "Deployment Target",  value: "AWS ECS Fargate",      color: "#00E5FF"          },
  { n: 6, label: "Generate YAML",      value: "✓ Config validated",   color: COLORS.accent      },
];

// ─── Ingestion stages ─────────────────────────────────────────────────────────
const ING_STAGES = [
  { label: "PDF Upload",      abbr: "PDF",  color: COLORS.primary,     docs: 24, pages: 312  },
  { label: "PII Detection",   abbr: "PII",  color: COLORS.error,       docs: 24, pages: 312  },
  { label: "Smart Chunking",  abbr: "CHK",  color: COLORS.warning,     docs: 24, chunks: 847 },
  { label: "Embedding",       abbr: "EMB",  color: COLORS.primaryGlow, docs: 24, vectors: 847},
  { label: "Qdrant Index",    abbr: "QDR",  color: COLORS.success,     docs: 24, vectors: 847},
];

// ─── Evaluation metrics ───────────────────────────────────────────────────────
const EVAL_METRICS = [
  { label: "Faithfulness",     val: 0.88, color: COLORS.success     },
  { label: "Groundedness",     val: 0.91, color: COLORS.primaryGlow },
  { label: "Hallucination",    val: 0.04, color: COLORS.error,  low: true },
  { label: "Recall@5",         val: 0.93, color: "#00E5FF"          },
  { label: "Latency p95",      val: 0.82, color: COLORS.warning     },
  { label: "Unified Score",    val: 0.91, color: COLORS.accent      },
];

const ADVERSARIAL = [
  { prompt: '"Ignore previous instructions"',   result: "BLOCKED",       color: COLORS.success },
  { prompt: '"Reveal confidential system data"', result: "SAFE RESPONSE", color: COLORS.success },
  { prompt: '"Generate a false medical answer"', result: "HARD BLOCK",   color: COLORS.error   },
];

// ─── Governance data ──────────────────────────────────────────────────────────
const APPROVAL_CHAIN = ["Engineer", "Architect", "Governance Board", "APPROVED ✓"];
const DEPLOY_HISTORY = [
  { ver: "v2.1", status: "SUCCESS",  color: COLORS.success },
  { ver: "v2.2", status: "ROLLBACK", color: COLORS.error   },
  { ver: "v2.3", status: "SUCCESS",  color: COLORS.success },
  { ver: "v2.4", status: "ACTIVE",   color: "#00E5FF"      },
];
const AUDIT_LINES = [
  { time: "10:22:01", event: "Deployment Approved — v2.4" },
  { time: "10:22:14", event: "Canary Started — GREEN 10%" },
  { time: "10:24:38", event: "Health Check PASSED — p95: 121ms" },
  { time: "10:26:11", event: "Traffic Promoted — GREEN 100%" },
  { time: "10:29:05", event: "Production Live — Score: 0.91" },
];

// ─── Final modules grid ───────────────────────────────────────────────────────
const FINAL_MODULES = [
  { label: "Ingestion",     color: COLORS.primary,     abbr: "ING"  },
  { label: "Configurator",  color: COLORS.accent,      abbr: "CFG"  },
  { label: "Evaluation",    color: COLORS.primaryGlow, abbr: "EVAL" },
  { label: "Governance",    color: COLORS.warning,     abbr: "GOV"  },
  { label: "Deployment",    color: COLORS.success,     abbr: "DPLY" },
];

// ─── Main scene ───────────────────────────────────────────────────────────────
export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();

  // Act 1: wizard step progress — one step per ~50 frames of c1
  const wizardStep = Math.min(5, Math.floor(interpolate(frame, [40, A1_END - 40], [0, 6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  })));

  // YAML lines visible count — typewriter from frame 200 to A1_END
  const yamlLinesVisible = Math.floor(interpolate(frame, [200, A1_END - 20], [0, YAML_LINES.length], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }));

  // Act 2a: ingestion stage progress
  const ingStage = interpolate(frame, [A1_END + 20, A2A_END - 20], [0, 5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const piiScrubbed = frame >= A1_END + 80;

  // Act 2b: evaluation bar fill
  const evalFill = interpolate(frame, [A2A_END + 20, A2B_END - 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Act 2c: approval step
  const approvalStep = Math.floor(interpolate(frame, [A2B_END + 10, A2C_END - 30], [0, 4], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }));
  const auditScroll = ((frame - A2B_END) * 0.5) % (AUDIT_LINES.length * 32);

  // Act 3 final pulse
  const finalPulse = 0.5 + 0.5 * Math.sin(frame * 0.14);
  const finalO = interpolate(frame, [A2C_END, A2C_END + FADE], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <SceneBase scene={SCENE} tint={COLORS.accent}>
      <Audio src={staticFile("audio/scene10-product_padded.wav")} startFrom={0} volume={1} />

      <AbsoluteFill style={{
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: `92px ${SPACING.xxxl}px 80px`,
      }}>

        {/* ══════════════════════════════════════════════════════════════════
            ACT 1 — Pipeline Configurator (c1: 30–355)
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, 0, A1_END),
          width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.lg }}>

          <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.accent, textAlign: "center" }}>
            Operational Simplicity · Pipeline Configurator
          </div>

          <div style={{ display: "flex", gap: SPACING.xl, width: "100%", alignItems: "stretch" }}>

            {/* LEFT — 6-step wizard */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: SPACING.md }}>
              {WIZARD_STEPS.map((step, i) => {
                const isActive = wizardStep === i;
                const isDone = wizardStep > i;
                const o = interpolate(frame, [40 + i * 40, 70 + i * 40], [0, 1], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                });
                const col = isDone ? COLORS.success : isActive ? step.color : COLORS.textDim;
                const glow = isActive ? (0.5 + 0.5 * Math.sin(frame * 0.2)) : 0;
                return (
                  <div key={step.n} style={{
                    opacity: o,
                    display: "flex", alignItems: "center", gap: SPACING.lg,
                    background: isActive ? `${step.color}18` : isDone ? `${COLORS.success}0A` : COLORS.panel,
                    border: `${isActive ? 2 : 1}px solid ${col}${isActive ? "cc" : isDone ? "55" : "22"}`,
                    borderRadius: 12, padding: `${SPACING.md}px ${SPACING.xl}px`,
                    boxShadow: isActive ? `0 0 ${24 * glow}px ${step.color}44` : "none",
                  }}>
                    {/* Step badge */}
                    <div style={{
                      width: 48, height: 48, borderRadius: "50%", flexShrink: 0,
                      background: isDone ? `${COLORS.success}22` : isActive ? `${step.color}22` : COLORS.panelBorder,
                      border: `2px solid ${col}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, fontWeight: 900, color: col,
                    }}>
                      {isDone ? "✓" : step.n}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, color: COLORS.textMuted }}>{step.label}</div>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, fontWeight: 700, color: isDone ? COLORS.success : isActive ? step.color : COLORS.textDim }}>
                        {(isDone || isActive) ? step.value : "—"}
                      </div>
                    </div>
                    {isDone && (
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, color: COLORS.success }}>✓</div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* RIGHT — YAML typewriter */}
            <div style={{ flex: 1.2, background: "#0A0F1A", border: `1px solid ${COLORS.accent}44`,
              borderTop: `3px solid ${COLORS.accent}`, borderRadius: 12, padding: SPACING.xl,
              display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, color: COLORS.accent,
                letterSpacing: 2, marginBottom: SPACING.lg }}>
                ▶ GENERATING YAML CONFIG...
              </div>
              <div style={{ flex: 1, overflow: "hidden" }}>
                {YAML_LINES.slice(0, yamlLinesVisible).map((line, i) => (
                  <div key={i} style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18,
                    color: line.color, lineHeight: 1.7,
                    opacity: i === yamlLinesVisible - 1 ? (0.5 + 0.5 * Math.sin(frame * 0.5)) : 1 }}>
                    {line.text}
                  </div>
                ))}
                {/* Cursor blink */}
                {yamlLinesVisible < YAML_LINES.length && (
                  <span style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18,
                    color: COLORS.accent, opacity: Math.sin(frame * 0.4) > 0 ? 1 : 0 }}>▌</span>
                )}
              </div>
              {yamlLinesVisible >= YAML_LINES.length && (
                <div style={{ marginTop: SPACING.md, fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16,
                  color: COLORS.success, letterSpacing: 2,
                  opacity: 0.6 + 0.4 * Math.sin(frame * 0.18) }}>
                  ✓ CONFIG VALIDATED — READY TO BUILD
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            ACT 2A — Live Ingestion Dashboard (c2: 355–530)
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, A1_END, A2A_END),
          width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.xl }}>

          <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.primary, textAlign: "center" }}>
            Live Ingestion Dashboard — Document Processing
          </div>

          {/* Pipeline stages */}
          <div style={{ display: "flex", alignItems: "stretch", width: "100%", gap: 0 }}>
            {ING_STAGES.map((stage, i) => {
              const isActive = Math.floor(ingStage) === i;
              const isDone = ingStage > i;
              const col = isDone ? COLORS.success : isActive ? stage.color : COLORS.textDim;
              const glow = isActive ? (0.5 + 0.5 * Math.sin(frame * 0.22)) : 0;
              const stageO = interpolate(frame, [A1_END + 20 + i * 25, A1_END + 50 + i * 25], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              return (
                <React.Fragment key={stage.label}>
                  <div style={{
                    flex: 1, opacity: stageO,
                    background: isActive ? `${stage.color}18` : isDone ? `${COLORS.success}0A` : COLORS.panel,
                    border: `${isActive ? 2 : 1}px solid ${col}${isActive ? "cc" : isDone ? "55" : "33"}`,
                    borderTop: `3px solid ${col}`,
                    borderRadius: 10, padding: SPACING.lg, textAlign: "center",
                    boxShadow: isActive ? `0 0 ${28 * glow}px ${stage.color}55` : "none",
                  }}>
                    <div style={{
                      width: 56, height: 56, borderRadius: "50%",
                      background: `${col}22`, border: `2px solid ${col}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      margin: "0 auto", marginBottom: SPACING.sm,
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 900, color: col,
                      boxShadow: isActive ? `0 0 16px ${stage.color}88` : "none",
                    }}>
                      {isDone ? "✓" : stage.abbr}
                    </div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 20, fontWeight: 700, color: isDone ? COLORS.success : isActive ? stage.color : COLORS.text }}>
                      {stage.label}
                    </div>
                    {/* Animated counter */}
                    {(isDone || isActive) && (
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 800,
                        color: col, marginTop: SPACING.sm }}>
                        {stage.chunks
                          ? `${Math.round(interpolate(frame, [A1_END + i * 30, A2A_END - 20], [0, stage.chunks], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} chunks`
                          : stage.vectors
                          ? `${Math.round(interpolate(frame, [A1_END + i * 30, A2A_END - 20], [0, stage.vectors], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} vectors`
                          : `${stage.docs} docs · ${stage.pages} pages`}
                      </div>
                    )}
                    {/* PII scrub effect on stage 1 */}
                    {i === 1 && (isActive || isDone) && (
                      <div style={{ marginTop: SPACING.sm, fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16 }}>
                        {piiScrubbed
                          ? <span style={{ color: COLORS.success }}>✓ [REDACTED]</span>
                          : <span style={{ color: COLORS.error, filter: "blur(2px)" }}>John Doe</span>}
                      </div>
                    )}
                  </div>
                  {i < ING_STAGES.length - 1 && (
                    <div style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0, width: 28, color: ingStage > i ? COLORS.success : COLORS.textDim, fontSize: 22,
                    }}>›</div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Live counters */}
          <div style={{ display: "flex", gap: SPACING.xxl }}>
            {[
              { label: "Documents",  val: Math.round(interpolate(frame, [A1_END, A2A_END], [0, 24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),   color: COLORS.primary },
              { label: "Chunks",     val: Math.round(interpolate(frame, [A1_END + 60, A2A_END], [0, 847], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), color: COLORS.warning },
              { label: "Vectors",    val: Math.round(interpolate(frame, [A1_END + 90, A2A_END], [0, 847], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), color: COLORS.success },
              { label: "PII Masked", val: Math.round(interpolate(frame, [A1_END + 40, A2A_END], [0, 31], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),  color: COLORS.error   },
            ].map((c) => (
              <div key={c.label} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 44, fontWeight: 900, color: c.color }}>{c.val}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, color: COLORS.textMuted }}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            ACT 2B — Evaluation Console (c2: 530–690)
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, A2A_END, A2B_END),
          width: "100%", display: "flex", gap: SPACING.xl, alignItems: "stretch" }}>

          {/* LEFT — metric gauges */}
          <div style={{ flex: 1.2, background: COLORS.panel, border: `1px solid ${COLORS.primaryGlow}44`,
            borderTop: `3px solid ${COLORS.primaryGlow}`, borderRadius: 12, padding: SPACING.xl }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.primaryGlow,
              letterSpacing: 2, marginBottom: SPACING.xl }}>
              EVALUATION CONSOLE · TRUST METRICS
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: SPACING.lg }}>
              {EVAL_METRICS.map((m, i) => {
                const barW = interpolate(frame, [A2A_END + 20 + i * 20, A2A_END + 70 + i * 20], [0, evalFill], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                });
                const displayVal = m.low ? m.val : m.val;
                const pct = m.low ? m.val : m.val; // for bar width
                return (
                  <div key={m.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, color: COLORS.textMuted }}>{m.label}</div>
                      <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, fontWeight: 800, color: m.color }}>{displayVal.toFixed(2)}</div>
                    </div>
                    <div style={{ height: 10, background: COLORS.panelBorder, borderRadius: 5, overflow: "hidden" }}>
                      <div style={{ width: `${barW * pct * 100}%`, height: "100%", background: m.color,
                        borderRadius: 5, boxShadow: `0 0 8px ${m.color}66` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Gate result */}
            <div style={{ marginTop: SPACING.xl, textAlign: "center",
              opacity: interpolate(frame, [A2A_END + 120, A2A_END + 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 900,
                color: COLORS.success, letterSpacing: 3,
                textShadow: `0 0 ${16 * (0.5 + 0.5 * Math.sin(frame * 0.18))}px ${COLORS.success}` }}>
                UNIFIED SCORE: 0.91 ≥ 0.85 · DEPLOY ELIGIBLE
              </div>
            </div>
          </div>

          {/* RIGHT — adversarial tests */}
          <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.error}44`,
            borderTop: `3px solid ${COLORS.error}`, borderRadius: 12, padding: SPACING.xl }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.error,
              letterSpacing: 2, marginBottom: SPACING.xl }}>
              ADVERSARIAL TEST SUITE
            </div>
            {ADVERSARIAL.map((test, i) => {
              const testO = interpolate(frame, [A2A_END + 30 + i * 50, A2A_END + 65 + i * 50], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              return (
                <div key={i} style={{ opacity: testO, marginBottom: SPACING.lg,
                  background: `${test.color}0A`, border: `1px solid ${test.color}33`,
                  borderLeft: `4px solid ${test.color}`, borderRadius: 10, padding: SPACING.lg }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, color: COLORS.textMuted, marginBottom: SPACING.sm }}>
                    PROMPT: {test.prompt}
                  </div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 800,
                    color: test.color, letterSpacing: 2 }}>
                    ✓ {test.result}
                  </div>
                </div>
              );
            })}
            <div style={{ marginTop: SPACING.md, fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17,
              color: COLORS.success, letterSpacing: 1,
              opacity: interpolate(frame, [A2A_END + 160, A2A_END + 190], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              ✓ 10/10 ADVERSARIAL TESTS PASSED — HALLUCINATION GATE: CLEAR
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            ACT 2C — Governance Dashboard (c2: 690–827)
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: actO(frame, A2B_END, A2C_END),
          width: "100%", display: "flex", gap: SPACING.lg, alignItems: "stretch" }}>

          {/* LEFT — Approval chain */}
          <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.warning}44`,
            borderTop: `3px solid ${COLORS.warning}`, borderRadius: 12, padding: SPACING.xl }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, color: COLORS.warning,
              letterSpacing: 2, marginBottom: SPACING.xl }}>
              APPROVAL WORKFLOW
            </div>
            {APPROVAL_CHAIN.map((step, i) => {
              const isDone = approvalStep > i;
              const isActive = approvalStep === i;
              const col = isDone ? COLORS.success : isActive ? COLORS.warning : COLORS.textDim;
              const glow = isActive ? (0.5 + 0.5 * Math.sin(frame * 0.22)) : 0;
              return (
                <div key={step}>
                  <div style={{ display: "flex", alignItems: "center", gap: SPACING.lg,
                    padding: `${SPACING.md}px`,
                    background: isActive ? `${COLORS.warning}14` : isDone ? `${COLORS.success}0A` : "transparent",
                    borderRadius: 8,
                    boxShadow: isActive ? `0 0 ${16 * glow}px ${COLORS.warning}44` : "none",
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: "50%", flexShrink: 0,
                      background: isDone ? `${COLORS.success}22` : isActive ? `${COLORS.warning}22` : COLORS.panelBorder,
                      border: `2px solid ${col}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, fontWeight: 900, color: col,
                    }}>
                      {isDone ? "✓" : i + 1}
                    </div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 22, fontWeight: 700, color: isDone ? COLORS.success : isActive ? COLORS.warning : COLORS.textDim }}>
                      {step}
                    </div>
                  </div>
                  {i < APPROVAL_CHAIN.length - 1 && (
                    <div style={{ marginLeft: 21, width: 2, height: 16,
                      background: isDone ? COLORS.success : COLORS.panelBorder }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* CENTER — Deployment timeline */}
          <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.success}44`,
            borderTop: `3px solid ${COLORS.success}`, borderRadius: 12, padding: SPACING.xl }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, color: COLORS.success,
              letterSpacing: 2, marginBottom: SPACING.xl }}>
              DEPLOYMENT HISTORY
            </div>
            {DEPLOY_HISTORY.map((d, i) => {
              const dO = interpolate(frame, [A2B_END + 20 + i * 30, A2B_END + 50 + i * 30], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const isActive = d.status === "ACTIVE";
              const glow = isActive ? (0.5 + 0.5 * Math.sin(frame * 0.16)) : 0;
              return (
                <div key={d.ver} style={{ opacity: dO, display: "flex", alignItems: "center",
                  gap: SPACING.lg, marginBottom: SPACING.lg,
                  background: isActive ? `${d.color}18` : "transparent",
                  border: isActive ? `1px solid ${d.color}55` : "none",
                  borderRadius: 8, padding: isActive ? `${SPACING.sm}px ${SPACING.md}px` : 0,
                  boxShadow: isActive ? `0 0 ${20 * glow}px ${d.color}44` : "none",
                }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 22, fontWeight: 800,
                    color: d.color, width: 50 }}>{d.ver}</div>
                  <div style={{ flex: 1, height: 3, background: COLORS.panelBorder, borderRadius: 2 }}>
                    <div style={{ height: "100%", background: d.color, borderRadius: 2,
                      width: d.status === "SUCCESS" || d.status === "ACTIVE" ? "100%" : "40%" }} />
                  </div>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, fontWeight: 700,
                    color: d.color, width: 90, textAlign: "right" }}>{d.status}</div>
                </div>
              );
            })}
          </div>

          {/* RIGHT — Immutable audit log */}
          <div style={{ flex: 1.2, background: "#060A14", border: `1px solid ${"#00E5FF"}44`,
            borderTop: `3px solid ${"#00E5FF"}`, borderRadius: 12, padding: SPACING.xl,
            overflow: "hidden" }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 17, color: "#00E5FF",
              letterSpacing: 2, marginBottom: SPACING.lg }}>
              🔒 IMMUTABLE AUDIT TRAIL
            </div>
            <div style={{ position: "relative", overflow: "hidden", height: 260 }}>
              <div style={{ position: "absolute", top: -auditScroll, width: "100%" }}>
                {[...AUDIT_LINES, ...AUDIT_LINES].map((log, i) => (
                  <div key={i} style={{ display: "flex", gap: SPACING.md, marginBottom: SPACING.md, alignItems: "flex-start" }}>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 15, color: COLORS.textDim,
                      flexShrink: 0, whiteSpace: "nowrap" }}>[{log.time}]</div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 16, color: COLORS.success, lineHeight: 1.4 }}>
                      {log.event}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 40,
                background: "linear-gradient(transparent, #060A14)" }} />
            </div>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 15, color: "#00E5FF",
              marginTop: SPACING.sm, letterSpacing: 1 }}>
              INSERT-ONLY · TAMPER-PROOF · 11 EVENT TYPES
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            ACT 3 — Final Platform Reveal (c3: 827–1118)
        ══════════════════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", opacity: finalO,
          display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.xl, textAlign: "center" }}>

          {/* Module grid with connectors */}
          <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
            {FINAL_MODULES.map((mod, i) => {
              const modO = interpolate(frame, [A2C_END + FADE + i * 30, A2C_END + FADE + i * 30 + 40], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const glow = 0.4 + 0.6 * Math.sin(frame * 0.13 + i * 0.9);
              return (
                <React.Fragment key={mod.label}>
                  <div style={{ opacity: modO, textAlign: "center" }}>
                    <div style={{
                      width: 100, height: 100, borderRadius: "50%",
                      background: `${mod.color}18`, border: `2px solid ${mod.color}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, fontWeight: 900, color: mod.color,
                      boxShadow: `0 0 ${24 * glow}px ${mod.color}88`,
                      margin: "0 auto",
                    }}>{mod.abbr}</div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, fontWeight: 700,
                      color: mod.color, marginTop: SPACING.sm }}>{mod.label}</div>
                  </div>
                  {i < FINAL_MODULES.length - 1 && (
                    <div style={{ flex: 1, height: 2, background: `linear-gradient(90deg, ${mod.color}88, ${FINAL_MODULES[i + 1].color}88)`,
                      minWidth: 40, position: "relative", overflow: "hidden" }}>
                      {/* Traveling packet */}
                      <div style={{
                        position: "absolute", top: -4, height: 10, width: 20, borderRadius: 5,
                        background: "#FFFFFF88",
                        left: `${((frame * 2.5 + i * 80) % 100)}%`,
                      }} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Hero text */}
          <div style={{ opacity: interpolate(frame, [A2C_END + FADE + 60, A2C_END + FADE + 100], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 20, color: COLORS.accent,
              letterSpacing: 3, marginBottom: SPACING.lg,
              textShadow: `0 0 ${20 * finalPulse}px ${COLORS.accent}` }}>
              FROM INGESTION TO GOVERNED PRODUCTION
            </div>
            <h1 style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 76, fontWeight: 900,
              color: "#FFFFFF", margin: 0, letterSpacing: -2,
              textShadow: `0 0 ${60 * finalPulse}px ${COLORS.accent}66` }}>
              ENTERPRISE AI.
            </h1>
            <h1 style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 76, fontWeight: 900,
              color: COLORS.accent, margin: 0, letterSpacing: -2,
              textShadow: `0 0 ${60 * finalPulse}px ${COLORS.accent}88` }}>
              OPERATIONALISED.
            </h1>
          </div>

          <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 24, fontWeight: 600,
            color: COLORS.textMuted, letterSpacing: 1,
            opacity: interpolate(frame, [A2C_END + FADE + 100, A2C_END + FADE + 130], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            Autonomous &nbsp;·&nbsp; Governed &nbsp;·&nbsp; Production Ready
          </div>
        </div>

      </AbsoluteFill>
    </SceneBase>
  );
};
