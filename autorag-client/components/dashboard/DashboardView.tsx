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
  background: "rgba(255,255,255,0.86)",
  border: "1px solid rgba(17,24,39,0.06)",
  borderRadius: 24,
  boxShadow: "0 1px 2px rgba(17,24,39,0.03), 0 12px 32px -16px rgba(17,24,39,0.10)",
  padding: 24,
};
const headStyle: React.CSSProperties = {
  fontFamily: "var(--font-space-grotesk, sans-serif)",
  fontSize: 20, fontWeight: 600, margin: 0, color: "#111827",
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
    <div className="ds-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon style={{ width: 18, height: 18, color: iconColor }} />
        </div>
        {trend && (
          <span style={{
            fontSize: 12, fontWeight: 600, padding: "3px 8px", borderRadius: 999,
            color:      trendUp ? "#10B981" : "#EF4444",
            background: trendUp ? "rgba(16,185,129,0.10)" : "rgba(239,68,68,0.10)",
          }}>
            {trendUp ? "▲" : "▼"} {trend}
          </span>
        )}
      </div>
      <div style={{ ...monoStyle, fontSize: 30, fontWeight: 600, color: "#111827" }}>{value}</div>
      <div style={{ fontSize: 13, color: "#475569" }}>{label}</div>
      <Sparkline points={SPARKLINES[sparkKey]} color={sparkColor} />
    </div>
  );
}

/* ─── Observer gauge ─────────────────────────────────────── */
function Gauge({ value, maxVal = 100, color, label }: { value: number; maxVal?: number; color: string; label: string }) {
  const pct = Math.round((value / maxVal) * 100);
  return (
    <div style={{ textAlign: "center", padding: "16px 8px", borderRadius: 16, background: "#F5F7FB" }}>
      <svg width="72" height="72" viewBox="0 0 36 36" style={{ display: "block", margin: "0 auto 8px" }}>
        <path d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32" fill="none" stroke="#EEF3F9" strokeWidth="4"/>
        <path d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32" fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${pct} 100`} strokeLinecap="round"/>
      </svg>
      <div style={{ ...monoStyle, fontSize: 13, fontWeight: 600, color: "#111827" }}>
        {value}{label === "Hallucination" ? "%" : "%"}
      </div>
      <div style={{ fontSize: 11.5, color: "#94A3B8", marginTop: 2 }}>{label}</div>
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

  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <section
        style={{
          borderRadius: 32,
          background: [
            "radial-gradient(120% 140% at 100% 0%, rgba(124,58,237,0.22), transparent 55%)",
            "radial-gradient(90% 120% at 0% 100%, rgba(6,182,212,0.16), transparent 55%)",
            "linear-gradient(135deg, #050816, #0A1226 60%, #0d1330)",
          ].join(","),
          color: "#fff",
          padding: "48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 48,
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
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase",
            color: "#9DB2FF", marginBottom: 16,
          }}>
            <span className="status-dot-pulse" />
            Live · Last sync 4s ago
          </div>

          <h1 style={{
            fontFamily: "var(--font-space-grotesk, sans-serif)",
            fontWeight: 700, fontSize: 42, lineHeight: 1.08,
            margin: "0 0 12px", letterSpacing: "-0.01em",
          }}>
            AI Command Center
          </h1>

          <p style={{ fontSize: 15, color: "#B7C2E8", lineHeight: 1.6, margin: "0 0 24px" }}>
            Every pipeline, agent, and deployment on the AutoRAG platform, watched over in one place.
            Nothing ships without you seeing it first.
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

        {/* Unified Score Ring — replaces decorative orb */}
        <div style={{ flexShrink: 0, zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          {/* Score ring */}
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="160" height="160" viewBox="0 0 160 160">
              {/* Track */}
              <circle cx="80" cy="80" r="66" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10"/>
              {/* Progress — heroScore / 100 → circumference 414.69 */}
              <circle cx="80" cy="80" r="66" fill="none"
                stroke="url(#scoreGrad)" strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${(parseFloat(heroScore) / 100) * 414.69} 414.69`}
                transform="rotate(-90 80 80)"
              />
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981"/>
                  <stop offset="100%" stopColor="#2563EB"/>
                </linearGradient>
              </defs>
            </svg>
            {/* Center text */}
            <div style={{ position: "absolute", textAlign: "center" }}>
              <div style={{ ...monoStyle, fontSize: 32, fontWeight: 700, color: "#fff", lineHeight: 1 }}>{heroScore}</div>
              <div style={{ fontSize: 11, color: "#8FA0D6", marginTop: 3, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>Unified Score</div>
              <div style={{ fontSize: 11, color: "#10B981", marginTop: 4, fontWeight: 600 }}>✓ Deploy Eligible</div>
            </div>
          </div>

          {/* 3 key metrics below ring */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, width: 260 }}>
            {[
              { label: "Recall@5",     value: "0.91", color: "#10B981" },
              { label: "Faithfulness", value: "0.88", color: "#7C3AED" },
              { label: "p95 Latency",  value: "1.2s",  color: "#06B6D4" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: "center", padding: "8px 4px", borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ ...monoStyle, fontSize: 15, fontWeight: 700, color }}>{value}</div>
                <div style={{ fontSize: 10, color: "#8FA0D6", marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ KPI STRIP ══════════ */}
      <section>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={headStyle}>Platform Vitals</h2>
          <Link href="/observe" style={{ fontSize: 13, fontWeight: 600, color: "#2563EB", textDecoration: "none" }}>
            Full report →
          </Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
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
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={headStyle}>Agent Health</h2>
          <Link href="/observe" style={{ fontSize: 13, fontWeight: 600, color: "#2563EB", textDecoration: "none" }}>Full observability →</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 12 }}>
          {[
            { n: 1, name: "Ingestion",    color: "#06B6D4", status: "idle",    latency: "—"    },
            { n: 2, name: "Rewriter",     color: "#7C3AED", status: "idle",    latency: "—"    },
            { n: 3, name: "Builder",      color: "#2563EB", status: "idle",    latency: "—"    },
            { n: 4, name: "Compressor",   color: "#3B82F6", status: "idle",    latency: "—"    },
            { n: 5, name: "Evaluator",    color: "#10B981", status: "running", latency: "1.2s" },
            { n: 6, name: "Observer",     color: "#38BDF8", status: "idle",    latency: "—"    },
            { n: 7, name: "Diagnoser",    color: "#F59E0B", status: "idle",    latency: "—"    },
            { n: 8, name: "Improver",     color: "#8B5CF6", status: "idle",    latency: "—"    },
            { n: 9, name: "Deployer",     color: "#10B981", status: "idle",    latency: "—"    },
          ].map(({ n, name, color, status, latency }) => (
            <div key={n} style={{
              background: "rgba(255,255,255,0.88)",
              border: `1px solid ${status === "running" ? color + "44" : "rgba(17,24,39,0.06)"}`,
              borderRadius: 14,
              padding: "14px 10px",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
              boxShadow: status === "running" ? `0 0 16px ${color}22` : "0 1px 3px rgba(17,24,39,0.04)",
              transition: "box-shadow 250ms",
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                background: `${color}18`, border: `1px solid ${color}30`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, color,
              }}>{n}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", textAlign: "center", lineHeight: 1.2 }}>{name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{
                  width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
                  background: status === "running" ? "#F59E0B" : "#10B981",
                  boxShadow: status === "running" ? "0 0 6px rgba(245,158,11,0.7)" : "none",
                }} />
                <span style={{ fontSize: 10, color: "#94A3B8", textTransform: "capitalize" }}>{status}</span>
              </div>
              {latency !== "—" && (
                <div style={{ fontSize: 10, color: "#F59E0B", fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{latency}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ PIPELINE TIMELINE + ALERTS ══════════ */}
      <section style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, alignItems: "start" }}>
        {/* Pipeline Timeline */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
            <h2 style={headStyle}>Pipeline Timeline</h2>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999,
              letterSpacing: "0.02em", background: "rgba(37,99,235,0.12)", color: "#2563EB",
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
                <div style={{ fontSize: 12.5, fontWeight: 600, color: state === "pending" ? "#94A3B8" : "#111827" }}>{name}</div>
                <div style={{ ...monoStyle, fontSize: 11, color: "#94A3B8" }}>{time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 4 }}>
            <h2 style={headStyle}>Alerts</h2>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#2563EB", cursor: "pointer" }}>3 active</span>
          </div>
          {[
            { dot: "#F59E0B", title: "Embedding drift detected",        desc: "Cluster variance up 12% on knowledge-base-v9",     time: "2 min ago"  },
            { dot: "#06B6D4", title: "New knowledge source synced",      desc: "Confluence space 'Support Runbooks' indexed",      time: "18 min ago" },
            { dot: "#EF4444", title: "Retriever timeout, region eu-west-1", desc: "Auto-retry succeeded after 1 attempt",         time: "41 min ago" },
          ].map(({ dot, title, desc, time }) => (
            <div key={title} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid #EEF3F9", alignItems: "flex-start" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: dot, marginTop: 5, flexShrink: 0, display: "block" }} />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: "#111827" }}>{title}</div>
                <div style={{ fontSize: 12.5, color: "#475569", marginTop: 2 }}>{desc}</div>
                <div style={{ ...monoStyle, fontSize: 11, color: "#94A3B8", marginTop: 3 }}>{time}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ KNOWLEDGE FLOW + OBSERVER ══════════ */}
      <section style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, alignItems: "start" }}>
        {/* Knowledge Flow */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 4 }}>
            <h2 style={headStyle}>Knowledge Flow</h2>
            <Link href="/knowledge" style={{ fontSize: 13, fontWeight: 600, color: "#2563EB", textDecoration: "none" }}>Manage sources</Link>
          </div>
          {[
            { icon: "📄", name: "NEET UG Admission Corpus",  meta: "14,208 chunks · synced 4m ago",  pct: 92 },
            { icon: "📋", name: "Support Ticket Archive",    meta: "62,900 chunks · synced 1h ago",   pct: 75 },
            { icon: "🌐", name: "Public API Docs",           meta: "3,412 chunks · syncing…",         pct: 38 },
          ].map(({ icon, name, meta, pct }) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 0", borderBottom: "1px solid #EEF3F9" }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: "#F5F7FB", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563EB", flexShrink: 0, fontSize: 16 }}>
                {icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
                <div style={{ fontSize: 12, color: "#94A3B8" }}>{meta}</div>
              </div>
              <div style={{ width: 64, height: 6, borderRadius: 4, background: "#EEF3F9", overflow: "hidden", flexShrink: 0 }}>
                <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #2563EB, #06B6D4)", borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>

        {/* Observer */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 4 }}>
            <h2 style={headStyle}>Observer</h2>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: "rgba(16,185,129,0.12)", color: "#10B981", letterSpacing: "0.02em" }}>
              Healthy
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            <Gauge value={86} color="#10B981" label="Precision"    />
            <Gauge value={79} color="#2563EB" label="Recall"       />
            <Gauge value={0.6} maxVal={5} color="#F59E0B" label="Hallucination" />
          </div>
        </div>
      </section>

      {/* ══════════ DEPLOYMENT + APPROVALS ══════════ */}
      <section style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, alignItems: "start" }}>
        {/* Deployment */}
        <div className="ds-card">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
            <h2 style={headStyle}>Deployment</h2>
            <Link href="/deploy" style={{ fontSize: 13, fontWeight: 600, color: "#2563EB", textDecoration: "none" }}>Rollback</Link>
          </div>

          {/* Blue / Green bars */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <div style={{ flex: 1, borderRadius: 16, padding: 16, background: "linear-gradient(135deg,rgba(37,99,235,0.08),rgba(37,99,235,0.02))", border: "1px solid rgba(37,99,235,0.18)" }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#2563EB" }}>Blue · v4.1.2</div>
              <div style={{ ...monoStyle, fontSize: 26, fontWeight: 600, marginTop: 6, color: "#111827" }}>30%</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>Traffic weight</div>
            </div>
            <span style={{ color: "#94A3B8", fontSize: 20 }}>→</span>
            <div style={{ flex: 1, borderRadius: 16, padding: 16, background: "linear-gradient(135deg,rgba(16,185,129,0.10),rgba(16,185,129,0.02))", border: "1px solid rgba(16,185,129,0.22)" }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#10B981" }}>Green · v4.2.0</div>
              <div style={{ ...monoStyle, fontSize: 26, fontWeight: 600, marginTop: 6, color: "#111827" }}>70%</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>Promoting…</div>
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
                <div style={{ fontSize: 12.5, fontWeight: 600, color: state === "pending" ? "#94A3B8" : "#111827" }}>{name}</div>
                <div style={{ ...monoStyle, fontSize: 11, color: "#94A3B8" }}>{time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* HITL Approvals */}
        <div className="ds-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "24px 24px 4px" }}>
            <h2 style={headStyle}>Approvals</h2>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: "rgba(37,99,235,0.12)", color: "#2563EB", letterSpacing: "0.02em" }}>
              {isLoading ? "—" : `${kpis.pendingHitl} pending`}
            </span>
          </div>

          {kpis.pendingHitl === 0 ? (
            <div style={{ padding: "20px 24px 24px", fontSize: 13, color: "#94A3B8", textAlign: "center" }}>
              Nothing waiting on you right now
            </div>
          ) : (
            <HITLApprovalQueue pipelines={pipelines} onActionComplete={refetch} />
          )}

          {/* Static demo approvals */}
          {[
            { initials: "RS", name: "Rhea S.",   action: "Promote v4.2.0 to 100% traffic",       time: "12 min ago" },
            { initials: "AN", name: "Arjun N.",  action: "Add Confluence source to prod index",   time: "1h ago" },
          ].map(({ initials, name, action, time }) => (
            <div key={initials} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 24px", borderBottom: "1px solid #EEF3F9" }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#F5F7FB", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-space-grotesk,sans-serif)", fontSize: 12, fontWeight: 600, color: "#475569", flexShrink: 0 }}>
                {initials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{action}</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 1 }}>Requested by {name} · {time}</div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <button style={{ fontSize: 12, fontWeight: 600, padding: "7px 14px", borderRadius: 8, cursor: "pointer", border: "none", background: "#10B981", color: "#fff" }}>
                  Approve
                </button>
                <button style={{ fontSize: 12, fontWeight: 600, padding: "7px 14px", borderRadius: 8, cursor: "pointer", border: "none", background: "#F5F7FB", color: "#475569" }}>
                  Deny
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ PIPELINE TABLE ══════════ */}
      <section>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={headStyle}>All Pipelines</h2>
          <Link href="/configurator" style={{
            fontSize: 13, fontWeight: 600, color: "#fff", textDecoration: "none",
            padding: "8px 16px", borderRadius: 8,
            background: "linear-gradient(135deg,#2563EB,#7C3AED)",
            boxShadow: "0 4px 12px -4px rgba(37,99,235,0.5)",
          }}>
            + New Pipeline
          </Link>
        </div>

        {/* Empty state when no pipelines or error */}
        {!isLoading && (error || pipelines.length === 0) ? (
          <div className="ds-card" style={{ textAlign: "center", padding: "60px 24px" }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🗂</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 8 }}>
              {error ? "Could not load pipelines" : "No Pipelines Yet"}
            </div>
            <div style={{ fontSize: 14, color: "#94A3B8", maxWidth: 380, margin: "0 auto 24px", lineHeight: 1.6 }}>
              {error
                ? "There was a problem connecting to the API. Check your server and try again."
                : "Build your first enterprise RAG pipeline. Upload documents, configure retrieval, and deploy in minutes."}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              {error ? (
                <button
                  onClick={refetch}
                  style={{ fontSize: 13, fontWeight: 600, padding: "9px 20px", borderRadius: 8, cursor: "pointer", border: "1px solid rgba(17,24,39,0.12)", background: "#fff", color: "#374151" }}
                >
                  Retry
                </button>
              ) : (
                <>
                  <Link href="/configurator" style={{ fontSize: 13, fontWeight: 600, padding: "9px 20px", borderRadius: 8, textDecoration: "none", background: "linear-gradient(135deg,#2563EB,#7C3AED)", color: "#fff" }}>
                    Create Pipeline
                  </Link>
                  <Link href="/documents" style={{ fontSize: 13, fontWeight: 600, padding: "9px 20px", borderRadius: 8, textDecoration: "none", border: "1px solid rgba(17,24,39,0.12)", color: "#374151", background: "#fff" }}>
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
