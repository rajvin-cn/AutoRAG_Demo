"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, DollarSign, GitMerge, ListChecks } from "lucide-react";

import { HITLApprovalQueue } from "@/components/dashboard/HITLApprovalQueue";
import { PipelineTable }     from "@/components/dashboard/PipelineTable";
import { usePipelines }      from "@/hooks/use-pipelines";
import { computeDashboardKpis } from "@/lib/kpi";
import { formatScore }          from "@/lib/score";

/* ─── shared styles ──────────────────────────────────────── */
const cardStyle: React.CSSProperties = {
  background: "#0F1629",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: 14,
  boxShadow: "0 1px 3px rgba(0,0,0,0.3), 0 8px 24px -12px rgba(0,0,0,0.4)",
  padding: 20,
};
const headStyle: React.CSSProperties = {
  fontFamily: "var(--font-space-grotesk, sans-serif)",
  fontSize: 15, fontWeight: 600, margin: 0, color: "#E2E8F0",
};
const monoStyle: React.CSSProperties = {
  fontFamily: "var(--font-jetbrains-mono, monospace)",
  fontVariantNumeric: "tabular-nums",
};

/* ─── Sparkline data (static demo lines) ─────────────────── */
const SPARKLINES: Record<string, string> = {
  latency:  "0,22 15,20 30,23 45,14 60,17 75,9 100,11",
  score:    "0,18 15,17 30,15 45,16 60,12 75,10 100,8",
  cost:     "0,8 15,10 30,9 45,14 60,17 75,20 100,22",
  uptime:   "0,10 15,10 30,10 45,10 60,9 75,9 100,9",
};

function Sparkline({ points, color }: { points: string; color: string }) {
  return (
    <svg height="32" viewBox="0 0 100 30" preserveAspectRatio="none" style={{ width: "100%", marginTop: 2 }}>
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}

/* ─── KPI Card ───────────────────────────────────────────── */
function KPICard({
  label, value, icon: Icon, iconColor, iconBg, trend, trendUp, sparkKey, sparkColor,
}: {
  label: string; value: string | number;
  icon: React.ElementType; iconColor: string; iconBg: string;
  trend?: string; trendUp?: boolean;
  sparkKey: keyof typeof SPARKLINES; sparkColor: string;
}) {
  return (
    <div className="ds-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon style={{ width: 16, height: 16, color: iconColor }} />
        </div>
        {trend && (
          <span style={{
            fontSize: 11, fontWeight: 600, padding: "2px 7px", borderRadius: 999,
            color:      trendUp ? "#10B981" : "#EF4444",
            background: trendUp ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)",
          }}>
            {trendUp ? "▲" : "▼"} {trend}
          </span>
        )}
      </div>
      <div style={{ ...monoStyle, fontSize: 24, fontWeight: 700, color: "#F1F5F9" }}>{value}</div>
      <div style={{ fontSize: 12, color: "#64748B" }}>{label}</div>
      <Sparkline points={SPARKLINES[sparkKey]} color={sparkColor} />
    </div>
  );
}

/* ─── Observer gauge ─────────────────────────────────────── */
function Gauge({ value, maxVal = 100, color, label }: { value: number; maxVal?: number; color: string; label: string }) {
  const pct = Math.round((value / maxVal) * 100);
  return (
    <div style={{ textAlign: "center", padding: "12px 8px", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <svg width="60" height="60" viewBox="0 0 36 36" style={{ display: "block", margin: "0 auto 6px" }}>
        <path d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4"/>
        <path d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32" fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${pct} 100`} strokeLinecap="round"/>
      </svg>
      <div style={{ ...monoStyle, fontSize: 12, fontWeight: 700, color: "#E2E8F0" }}>
        {value}%
      </div>
      <div style={{ fontSize: 10.5, color: "#64748B", marginTop: 2 }}>{label}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
export function DashboardView() {
  const { pipelines, isLoading, error, refetch } = usePipelines();
  const kpis = useMemo(() => computeDashboardKpis(pipelines), [pipelines]);

  const avgScore   = kpis.avgScore ?? 0;
  const scoreStr   = kpis.avgScore != null ? formatScore(kpis.avgScore) : "—";
  const scoreColor = avgScore >= 0.85 ? "#10B981" : avgScore >= 0.70 ? "#F59E0B" : "#EF4444";

  const router = useRouter();

  /* hero display score: use avg if available, fallback demo */
  const heroScore = kpis.avgScore != null ? (avgScore * 100).toFixed(1) : "98.4";
  const heroScoreNum = parseFloat(heroScore);

  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <section
        style={{
          borderRadius: 20,
          background: [
            "radial-gradient(120% 140% at 100% 0%, rgba(124,58,237,0.22), transparent 55%)",
            "radial-gradient(90% 120% at 0% 100%, rgba(6,182,212,0.16), transparent 55%)",
            "linear-gradient(135deg, #050816, #0A1226 60%, #0d1330)",
          ].join(","),
          color: "#fff",
          padding: "32px 36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 36,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* dot grid overlay */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "22px 22px", opacity: 0.5,
            maskImage: "linear-gradient(180deg, rgba(0,0,0,0.6), transparent 70%)",
          }}
        />

        {/* Left text */}
        <div style={{ position: "relative", zIndex: 1, maxWidth: 520 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              fontSize: 11, fontWeight: 700, letterSpacing: "0.08em",
              background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.22)",
              color: "#10B981", borderRadius: 6, padding: "3px 9px",
            }}>
              <span className="status-dot-pulse" />
              LIVE
            </div>
            <span style={{ fontSize: 11, color: "#475569", fontWeight: 500 }}>Last sync · 4 sec ago</span>
          </div>

          <h1 style={{
            fontFamily: "var(--font-space-grotesk, sans-serif)",
            fontWeight: 700, fontSize: 32, lineHeight: 1.1,
            margin: "0 0 10px", letterSpacing: "-0.01em",
          }}>
            AI Command Center
          </h1>

          <p style={{ fontSize: 14, color: "#B7C2E8", lineHeight: 1.6, margin: "0 0 20px" }}>
            Monitor every pipeline, agent, deployment, and evaluation across your AutoRAG platform in real time.
            Enterprise visibility across retrieval, evaluation, deployment, and agent orchestration.
          </p>

          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={() => router.push("/configurator")}
              style={{
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: 14, fontWeight: 600,
                padding: "11px 20px", borderRadius: 8, cursor: "pointer", border: "none",
                background: "linear-gradient(135deg, #2563EB, #7C3AED)", color: "#fff",
                boxShadow: "0 8px 24px -8px rgba(37,99,235,0.6)",
                transition: "transform 150ms ease, box-shadow 150ms ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 28px -8px rgba(37,99,235,0.7)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 24px -8px rgba(37,99,235,0.6)";
              }}
            >
              Open Configurator
            </button>
            <button
              style={{
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: 14, fontWeight: 600,
                padding: "11px 20px", borderRadius: 8, cursor: "pointer",
                background: "rgba(255,255,255,0.08)", color: "#EAEFFF",
                border: "1px solid rgba(255,255,255,0.14)",
                transition: "background 150ms ease",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.14)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.08)"; }}
            >
              View Incident Log
            </button>
          </div>
        </div>

        {/* Unified Score Ring */}
        <div style={{ flexShrink: 0, zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="140" height="140" viewBox="0 0 140 140">
              {/* Track */}
              <circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8"/>
              {/* Threshold marker at 85% */}
              <circle cx="70" cy="70" r="58" fill="none"
                stroke="rgba(245,158,11,0.4)" strokeWidth="8"
                strokeDasharray={`${0.85 * 364.42} ${364.42 - 0.85 * 364.42}`}
                strokeDashoffset={364.42 * 0.25}
                strokeLinecap="round"
              />
              {/* Progress arc */}
              <circle cx="70" cy="70" r="58" fill="none"
                stroke="url(#scoreGrad2)" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(heroScoreNum / 100) * 364.42} 364.42`}
                transform="rotate(-90 70 70)"
              />
              <defs>
                <linearGradient id="scoreGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981"/>
                  <stop offset="100%" stopColor="#2563EB"/>
                </linearGradient>
              </defs>
            </svg>
            {/* Center text */}
            <div style={{ position: "absolute", textAlign: "center" }}>
              <div style={{ ...monoStyle, fontSize: 28, fontWeight: 700, color: "#fff", lineHeight: 1 }}>
                {heroScore}<span style={{ fontSize: 14, fontWeight: 500, color: "#8FA0D6" }}>%</span>
              </div>
              <div style={{ fontSize: 9.5, color: "#6A80B6", marginTop: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Unified Score
              </div>
              <div style={{
                fontSize: 10, marginTop: 5, fontWeight: 700, padding: "2px 8px", borderRadius: 6,
                background: heroScoreNum >= 85 ? "rgba(16,185,129,0.20)" : "rgba(245,158,11,0.20)",
                color:      heroScoreNum >= 85 ? "#10B981" : "#F59E0B",
                border: `1px solid ${heroScoreNum >= 85 ? "rgba(16,185,129,0.30)" : "rgba(245,158,11,0.30)"}`,
              }}>
                {heroScoreNum >= 85 ? "✓ Deploy Ready" : "HITL Required"}
              </div>
            </div>
          </div>

          {/* 3 key metrics below ring */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, width: 240 }}>
            {[
              { label: "Recall@5",     value: "0.91", color: "#10B981" },
              { label: "Faithfulness", value: "0.88", color: "#7C3AED" },
              { label: "p95 Lat",      value: "1.2s",  color: "#06B6D4" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: "center", padding: "7px 4px", borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ ...monoStyle, fontSize: 13, fontWeight: 700, color }}>{value}</div>
                <div style={{ fontSize: 9.5, color: "#6A80B6", marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ AUTORAG WORKFLOW STRIP ══════════ */}
      <section style={{
        borderRadius: 14,
        background: "#0A1224",
        border: "1px solid rgba(37,99,235,0.14)",
        padding: "16px 20px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Subtle animated glow line at top */}
        <div style={{
          position: "absolute", top: 0, left: "10%", right: "10%", height: 1,
          background: "linear-gradient(90deg, transparent, rgba(37,99,235,0.6), rgba(124,58,237,0.6), rgba(6,182,212,0.6), transparent)",
          animation: "borderMove 6s linear infinite",
          backgroundSize: "300%",
        }} />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.10em" }}>
            AutoRAG Pipeline — How It Works
          </div>
          <span style={{ fontSize: 10, color: "#2E3A5C", fontWeight: 500 }}>9-Agent Autonomous Loop</span>
        </div>

        {/* Agent nodes with connecting arrows */}
        <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto" }}>
          {[
            { n: 1, name: "Ingest",    sub: "Parse · PII · Chunk",  color: "#06B6D4", icon: "📥" },
            { n: 2, name: "Rewrite",   sub: "Clarify queries",        color: "#7C3AED", icon: "✏️" },
            { n: 3, name: "Build",     sub: "Embed · Index",          color: "#2563EB", icon: "🔨" },
            { n: 4, name: "Compress",  sub: "Trim context",           color: "#3B82F6", icon: "🗜️" },
            { n: 5, name: "Evaluate",  sub: "Score · RAGAS",          color: "#10B981", icon: "📊", active: true },
            { n: 6, name: "Observe",   sub: "Latency · Cost",         color: "#38BDF8", icon: "👁️" },
            { n: 7, name: "Diagnose",  sub: "Root cause",             color: "#F59E0B", icon: "🔍" },
            { n: 8, name: "Improve",   sub: "Hyperparams",            color: "#8B5CF6", icon: "⚡" },
            { n: 9, name: "Deploy",    sub: "Blue/Green ECS",         color: "#10B981", icon: "🚀" },
          ].map(({ n, name, sub, color, icon, active }, idx) => (
            <div key={n} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
              {/* Node */}
              <div style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                padding: "8px 10px", borderRadius: 10,
                background: active ? `${color}14` : "rgba(255,255,255,0.02)",
                border: `1px solid ${active ? color + "30" : "rgba(255,255,255,0.05)"}`,
                boxShadow: active ? `0 0 16px ${color}28` : "none",
                minWidth: 72, cursor: "default",
                transition: "box-shadow 0.3s ease",
                position: "relative",
              }}>
                {active && (
                  <div style={{
                    position: "absolute", top: -1, left: "10%", right: "10%", height: 1,
                    background: color, boxShadow: `0 0 6px ${color}`,
                    borderRadius: 1,
                  }} />
                )}
                <div style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: `${color}18`, border: `1px solid ${color}28`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13,
                }}>{icon}</div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: active ? color : "#CBD5E1", textAlign: "center" }}>{name}</div>
                <div style={{ fontSize: 9, color: "#475569", textAlign: "center", lineHeight: 1.3 }}>{sub}</div>
                {/* Step number */}
                <div style={{ position: "absolute", top: 4, right: 4, fontSize: 8, fontWeight: 700, color: active ? color : "#2E3A5C" }}>
                  {n}
                </div>
              </div>

              {/* Arrow between nodes */}
              {idx < 8 && (
                <div style={{ display: "flex", alignItems: "center", padding: "0 3px", flexShrink: 0 }}>
                  <svg width="20" height="12" viewBox="0 0 20 12">
                    <defs>
                      <linearGradient id={`ag${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={[
                          "#06B6D4","#7C3AED","#2563EB","#3B82F6","#10B981","#38BDF8","#F59E0B","#8B5CF6"
                        ][idx]} stopOpacity="0.5"/>
                        <stop offset="100%" stopColor={[
                          "#7C3AED","#2563EB","#3B82F6","#10B981","#38BDF8","#F59E0B","#8B5CF6","#10B981"
                        ][idx]} stopOpacity="0.7"/>
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="6" x2="14" y2="6" stroke={`url(#ag${idx})`} strokeWidth="1.5"/>
                    <polygon points="14,3 20,6 14,9" fill={[
                      "#7C3AED","#2563EB","#3B82F6","#10B981","#38BDF8","#F59E0B","#8B5CF6","#10B981"
                    ][idx]} opacity="0.6"/>
                  </svg>
                </div>
              )}
            </div>
          ))}

          {/* Loop back arrow — Improver → Ingestion */}
          <div style={{
            marginLeft: 12, padding: "6px 12px", borderRadius: 8,
            background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.18)",
            display: "flex", alignItems: "center", gap: 6, flexShrink: 0,
          }}>
            <span style={{ fontSize: 9.5, color: "#8B5CF6", fontWeight: 600 }}>↺ Autonomous Loop</span>
            <span style={{ fontSize: 9, color: "#4A5C80" }}>score &lt; 0.85 → retry</span>
          </div>
        </div>

        {/* Deployment gate legend */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          {[
            { dot: "#10B981", label: "≥ 0.85 — Auto-deploy eligible" },
            { dot: "#F59E0B", label: "0.70–0.84 — HITL approval required" },
            { dot: "#EF4444", label: "< 0.70 — Improve loop triggered" },
          ].map(({ dot, label }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot, flexShrink: 0, boxShadow: `0 0 4px ${dot}` }} />
              <span style={{ fontSize: 9.5, color: "#4A6090" }}>{label}</span>
            </div>
          ))}
          <span style={{ marginLeft: "auto", fontSize: 9.5, color: "#2E3A5C" }}>
            Unified Score = 0.25×Recall + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost
          </span>
        </div>
      </section>

      {/* ══════════ KPI STRIP ══════════ */}
      <section>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
          <h2 style={headStyle}>Platform Vitals</h2>
          <Link href="/observe" style={{ fontSize: 12, fontWeight: 600, color: "#3B82F6", textDecoration: "none" }}>
            Full report →
          </Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          <KPICard
            label="Active Pipelines"
            value={isLoading ? "—" : kpis.activeCount}
            icon={Activity}
            iconColor="#2563EB"
            iconBg="rgba(37,99,235,0.10)"
            trend="2 new"
            trendUp
            sparkKey="latency"
            sparkColor="#2563EB"
          />
          <KPICard
            label="Avg Unified Score"
            value={isLoading ? "—" : scoreStr}
            icon={GitMerge}
            iconColor="#7C3AED"
            iconBg="rgba(124,58,237,0.10)"
            trend="0.6%"
            trendUp
            sparkKey="score"
            sparkColor="#7C3AED"
          />
          <KPICard
            label="Pending Approvals"
            value={isLoading ? "—" : kpis.pendingHitl}
            icon={ListChecks}
            iconColor="#10B981"
            iconBg="rgba(16,185,129,0.10)"
            sparkKey="uptime"
            sparkColor="#10B981"
          />
          <KPICard
            label="24h Cost"
            value={isLoading ? "—" : `$${(kpis.evaluationsToday * 0.008).toFixed(3)}`}
            icon={DollarSign}
            iconColor="#06B6D4"
            iconBg="rgba(6,182,212,0.10)"
            trend="4.3%"
            trendUp={false}
            sparkKey="cost"
            sparkColor="#06B6D4"
          />
        </div>
      </section>

      {/* ══════════ 9-AGENT HEALTH GRID ══════════ */}
      <section>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
          <h2 style={headStyle}>Agent Health</h2>
          <Link href="/observe" style={{ fontSize: 12, fontWeight: 600, color: "#3B82F6", textDecoration: "none" }}>Full observability →</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 8 }}>
          {[
            { n: 1, name: "Ingestion",  color: "#06B6D4", status: "idle",    latency: "—"    },
            { n: 2, name: "Rewriter",   color: "#7C3AED", status: "idle",    latency: "—"    },
            { n: 3, name: "Builder",    color: "#2563EB", status: "idle",    latency: "—"    },
            { n: 4, name: "Compressor", color: "#3B82F6", status: "idle",    latency: "—"    },
            { n: 5, name: "Evaluator",  color: "#10B981", status: "running", latency: "1.2s" },
            { n: 6, name: "Observer",   color: "#38BDF8", status: "idle",    latency: "—"    },
            { n: 7, name: "Diagnoser",  color: "#F59E0B", status: "idle",    latency: "—"    },
            { n: 8, name: "Improver",   color: "#8B5CF6", status: "idle",    latency: "—"    },
            { n: 9, name: "Deployer",   color: "#10B981", status: "idle",    latency: "—"    },
          ].map(({ n, name, color, status, latency }) => {
            const chip = status === "running"
              ? { bg: "rgba(245,158,11,0.16)", text: "#F59E0B", label: "Running" }
              : { bg: "rgba(255,255,255,0.05)", text: "#475569", label: "Idle" };
            return (
              <div key={n} style={{
                background: status === "running" ? `${color}0D` : "#0F1629",
                border: `1px solid ${status === "running" ? color + "25" : "rgba(255,255,255,0.06)"}`,
                borderRadius: 10, padding: "10px 6px",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                boxShadow: status === "running" ? `0 0 14px ${color}18` : "none",
              }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 6, flexShrink: 0,
                  background: `${color}18`, border: `1px solid ${color}28`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 700, color,
                }}>{n}</div>
                <div style={{ fontSize: 9.5, fontWeight: 600, color: "#CBD5E1", textAlign: "center", lineHeight: 1.2 }}>{name}</div>
                {/* Colored status chip */}
                <div style={{
                  fontSize: 8.5, fontWeight: 700, padding: "2px 6px", borderRadius: 999,
                  background: chip.bg, color: chip.text,
                  letterSpacing: "0.02em",
                }}>
                  {chip.label}
                </div>
                {latency !== "—" && (
                  <div style={{ fontSize: 9, color: "#F59E0B", fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{latency}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ══════════ PIPELINE TIMELINE + ALERTS ══════════ */}
      <section style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, alignItems: "start" }}>
        {/* Pipeline Timeline */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
            <h2 style={headStyle}>Pipeline Timeline</h2>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 999,
              letterSpacing: "0.02em", background: "rgba(37,99,235,0.14)", color: "#60A5FA",
            }}>Run #4021</span>
          </div>

          <div className="pipe-track">
            {[
              { name: "Upload",     time: "09:14:02", state: "done"    },
              { name: "Chunking",   time: "09:14:06", state: "done"    },
              { name: "Embedding",  time: "09:14:19", state: "done"    },
              { name: "Retrieval",  time: "running",  state: "current" },
              { name: "Generation", time: "—",        state: "pending" },
              { name: "Evaluation", time: "—",        state: "pending" },
              { name: "Deployment", time: "—",        state: "pending" },
            ].map(({ name, time, state }) => (
              <div key={name} className={`pipe-step pipe-step-${state}`}>
                <div className="pipe-dot" />
                <div style={{ fontSize: 11, fontWeight: 600, color: state === "pending" ? "#475569" : "#E2E8F0" }}>{name}</div>
                <div style={{ ...monoStyle, fontSize: 10, color: "#64748B" }}>{time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
            <h2 style={headStyle}>Alerts</h2>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#3B82F6" }}>3 active</span>
          </div>
          {[
            { severity: "Critical", sev_color: "#EF4444", title: "Retriever timeout (eu-west-1)", desc: "Auto-retry succeeded after 1 attempt", time: "41m ago" },
            { severity: "Warning",  sev_color: "#F59E0B", title: "Embedding drift detected",       desc: "Cluster variance +12% on knowledge-base-v9", time: "2m ago" },
            { severity: "Info",     sev_color: "#06B6D4", title: "Knowledge source synced",        desc: "Confluence 'Support Runbooks' indexed", time: "18m ago" },
          ].map(({ severity, sev_color, title, desc, time }) => (
            <div key={title} style={{
              display: "flex", gap: 10, padding: "8px 0",
              borderBottom: "1px solid rgba(255,255,255,0.05)", alignItems: "flex-start",
            }}>
              <div style={{
                marginTop: 2, flexShrink: 0,
                background: `${sev_color}15`, border: `1px solid ${sev_color}28`,
                borderRadius: 5, padding: "2px 6px",
                fontSize: 8.5, fontWeight: 800, color: sev_color, letterSpacing: "0.04em",
                whiteSpace: "nowrap",
              }}>
                {severity.toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0" }}>{title}</div>
                <div style={{ fontSize: 11, color: "#64748B", marginTop: 1 }}>{desc}</div>
                <div style={{ ...monoStyle, fontSize: 10, color: "#475569", marginTop: 1 }}>{time}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ KNOWLEDGE FLOW + OBSERVER ══════════ */}
      <section style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, alignItems: "start" }}>
        {/* Knowledge Flow */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
            <h2 style={headStyle}>Knowledge Flow</h2>
            <Link href="/knowledge" style={{ fontSize: 12, fontWeight: 600, color: "#3B82F6", textDecoration: "none" }}>Manage →</Link>
          </div>
          {[
            { icon: "📄", name: "NEET UG Admission Corpus",  meta: "14,208 chunks · 4m ago",  pct: 92 },
            { icon: "📋", name: "Support Ticket Archive",    meta: "62,900 chunks · 1h ago",   pct: 75 },
            { icon: "🌐", name: "Public API Docs",           meta: "3,412 chunks · syncing…",  pct: 38 },
          ].map(({ icon, name, meta, pct }) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ width: 30, height: 30, borderRadius: 7, background: "rgba(37,99,235,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 14 }}>
                {icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "#E2E8F0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
                <div style={{ fontSize: 11, color: "#64748B", marginTop: 1 }}>{meta}</div>
              </div>
              <div style={{ width: 56, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.07)", overflow: "hidden", flexShrink: 0 }}>
                <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #2563EB, #06B6D4)", borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>

        {/* Observer */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
            <h2 style={headStyle}>Observer</h2>
            <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: "rgba(16,185,129,0.14)", color: "#10B981" }}>
              Healthy
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            <Gauge value={86} color="#10B981" label="Precision"    />
            <Gauge value={79} color="#2563EB" label="Recall"       />
            <Gauge value={12} color="#F59E0B" label="Hallucination" />
          </div>
        </div>
      </section>

      {/* ══════════ DEPLOYMENT + APPROVALS ══════════ */}
      <section style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, alignItems: "start" }}>
        {/* Deployment */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
            <h2 style={headStyle}>Deployment</h2>
            <Link href="/deploy" style={{ fontSize: 12, fontWeight: 600, color: "#3B82F6", textDecoration: "none" }}>Rollback →</Link>
          </div>

          {/* Blue / Green bars */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ flex: 1, borderRadius: 10, padding: "12px 14px", background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.18)" }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#60A5FA" }}>Blue · v4.1.2</div>
              <div style={{ ...monoStyle, fontSize: 22, fontWeight: 700, marginTop: 4, color: "#E2E8F0" }}>30%</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 1 }}>Traffic weight</div>
            </div>
            <span style={{ color: "#334155", fontSize: 16 }}>→</span>
            <div style={{ flex: 1, borderRadius: 10, padding: "12px 14px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.20)" }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#34D399" }}>Green · v4.2.0</div>
              <div style={{ ...monoStyle, fontSize: 22, fontWeight: 700, marginTop: 4, color: "#E2E8F0" }}>70%</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 1 }}>Promoting…</div>
            </div>
          </div>

          {/* Deploy timeline */}
          <div className="pipe-track" style={{ paddingTop: 0 }}>
            {[
              { name: "Deploy",   time: "10:02", state: "done"    },
              { name: "Verify",   time: "10:06", state: "done"    },
              { name: "Promote",  time: "running",state: "current" },
              { name: "Rollback", time: "—",     state: "pending" },
            ].map(({ name, time, state }) => (
              <div key={name} className={`pipe-step pipe-step-${state}`}>
                <div className="pipe-dot" />
                <div style={{ fontSize: 11, fontWeight: 600, color: state === "pending" ? "#475569" : "#E2E8F0" }}>{name}</div>
                <div style={{ ...monoStyle, fontSize: 10, color: "#64748B" }}>{time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* HITL Approvals */}
        <div className="ds-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "16px 16px 4px" }}>
            <h2 style={headStyle}>Approvals</h2>
            <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: "rgba(37,99,235,0.14)", color: "#60A5FA" }}>
              {isLoading ? "—" : `${kpis.pendingHitl} pending`}
            </span>
          </div>

          {kpis.pendingHitl === 0 ? (
            <div style={{ padding: "12px 16px 16px", fontSize: 12, color: "#64748B", textAlign: "center" }}>
              Nothing waiting on you right now
            </div>
          ) : (
            <HITLApprovalQueue pipelines={pipelines} onActionComplete={refetch} />
          )}

          {/* Static demo approvals */}
          {[
            { initials: "RS", name: "Rhea S.",  action: "Promote v4.2.0 to 100% traffic",     time: "12m ago" },
            { initials: "AN", name: "Arjun N.", action: "Add Confluence source to prod index", time: "1h ago"  },
          ].map(({ initials, name, action, time }) => (
            <div key={initials} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(37,99,235,0.14)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#60A5FA", flexShrink: 0 }}>
                {initials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "#E2E8F0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{action}</div>
                <div style={{ fontSize: 11, color: "#64748B", marginTop: 1 }}>By {name} · {time}</div>
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                <button style={{ fontSize: 11, fontWeight: 600, padding: "6px 12px", borderRadius: 7, cursor: "pointer", border: "none", background: "#10B981", color: "#fff" }}>
                  Approve
                </button>
                <button style={{ fontSize: 11, fontWeight: 600, padding: "6px 12px", borderRadius: 7, cursor: "pointer", border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.05)", color: "#94A3B8" }}>
                  Deny
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ PIPELINE TABLE ══════════ */}
      <section>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
          <h2 style={headStyle}>All Pipelines</h2>
          <Link href="/configurator" style={{
            fontSize: 12, fontWeight: 600, color: "#fff", textDecoration: "none",
            padding: "7px 14px", borderRadius: 7,
            background: "linear-gradient(135deg,#2563EB,#7C3AED)",
            boxShadow: "0 4px 12px -4px rgba(37,99,235,0.5)",
          }}>
            + New Pipeline
          </Link>
        </div>

        {!isLoading && (error || pipelines.length === 0) ? (
          <div className="ds-card" style={{ textAlign: "center", padding: "40px 24px" }}>
            <div style={{ fontSize: 32, marginBottom: 6 }}>🗂</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#E2E8F0", marginBottom: 6 }}>
              {error ? "Could not load pipelines" : "No Pipelines Yet"}
            </div>
            <div style={{ fontSize: 13, color: "#64748B", maxWidth: 360, margin: "0 auto 20px", lineHeight: 1.6 }}>
              {error
                ? "Problem connecting to the API. Check your server and try again."
                : "Build your first enterprise RAG pipeline. Upload docs, configure retrieval, deploy in minutes."}
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              {error ? (
                <button
                  onClick={refetch}
                  style={{ fontSize: 12, fontWeight: 600, padding: "8px 18px", borderRadius: 7, cursor: "pointer", border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.05)", color: "#CBD5E1" }}
                >
                  Retry
                </button>
              ) : (
                <>
                  <Link href="/configurator" style={{ fontSize: 12, fontWeight: 600, padding: "8px 18px", borderRadius: 7, textDecoration: "none", background: "linear-gradient(135deg,#2563EB,#7C3AED)", color: "#fff" }}>
                    Create Pipeline
                  </Link>
                  <Link href="/documents" style={{ fontSize: 12, fontWeight: 600, padding: "8px 18px", borderRadius: 7, textDecoration: "none", border: "1px solid rgba(255,255,255,0.10)", color: "#CBD5E1", background: "rgba(255,255,255,0.05)" }}>
                    Import Documents
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="ds-card" style={{ padding: 0, overflow: "hidden" }}>
            <PipelineTable pipelines={pipelines} isLoading={isLoading} error={error} onRetry={refetch} />
          </div>
        )}
      </section>
    </>
  );
}
