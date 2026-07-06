"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Settings2, FlaskConical, Rocket, BookOpen,
  Activity, GitBranch, ScrollText, Settings, Search, Cpu,
  Stethoscope, Wand2, FileText, HeartPulse, TestTube2, X,
  Zap, HelpCircle,
} from "lucide-react";

/* ── 6-section grouped nav — all 15 workspace screens ───── */
const NAV_GROUPS = [
  {
    label: "Mission Control",
    items: [
      { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard",     iconColor: "#60A5FA" },
      { href: "/workflow",     icon: Zap,             label: "Workflow",      iconColor: "#7C9DFF" },
      { href: "/pipelines",    icon: GitBranch,       label: "Pipelines",     iconColor: "#34D399" },
      { href: "/configurator", icon: Settings2,       label: "Configurator",  iconColor: "#A78BFA" },
    ],
  },
  {
    label: "Knowledge",
    items: [
      { href: "/knowledge",    icon: BookOpen,        label: "Knowledge Base", iconColor: "#06B6D4" },
      { href: "/documents",    icon: FileText,        label: "Documents",      iconColor: "#38BDF8" },
      { href: "/retrieve",     icon: Search,          label: "Retrieval",      iconColor: "#22D3EE" },
    ],
  },
  {
    label: "Analysis",
    items: [
      { href: "/evaluation",   icon: FlaskConical,    label: "Evaluation",    iconColor: "#10B981" },
      { href: "/observe",      icon: Activity,        label: "Observability", iconColor: "#34D399" },
      { href: "/diagnose",     icon: Stethoscope,     label: "Diagnose",      iconColor: "#F59E0B" },
      { href: "/improve",      icon: Wand2,           label: "Improve",       iconColor: "#8B5CF6" },
      { href: "/experiments",  icon: TestTube2,       label: "Experiments",   iconColor: "#A78BFA" },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/deploy",       icon: Rocket,          label: "Deployments",   iconColor: "#F97316" },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/audit",        icon: ScrollText,      label: "Audit Log",     iconColor: "#EF4444" },
      { href: "/health",       icon: HeartPulse,      label: "System Health", iconColor: "#10B981" },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/settings",     icon: Settings,        label: "Settings",      iconColor: "#94A3B8" },
      { href: "/help",         icon: HelpCircle,      label: "Help & Docs",   iconColor: "#60A5FA" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

interface SidebarProps { mobileOpen?: boolean; onNavigate?: () => void; }

const AGENTS = [
  { n: 1, name: "Ingestion",  sub: "Parse · PII · Chunk",  color: "#06B6D4", icon: "📥" },
  { n: 2, name: "Rewriter",   sub: "Clarify queries",       color: "#7C3AED", icon: "✏️" },
  { n: 3, name: "Builder",    sub: "Embed · Index",         color: "#2563EB", icon: "🔨" },
  { n: 4, name: "Compressor", sub: "Trim context",          color: "#3B82F6", icon: "🗜️" },
  { n: 5, name: "Evaluator",  sub: "Score · RAGAS",         color: "#10B981", icon: "📊" },
  { n: 6, name: "Observer",   sub: "Latency · Cost",        color: "#38BDF8", icon: "👁️" },
  { n: 7, name: "Diagnoser",  sub: "Root cause",            color: "#F59E0B", icon: "🔍" },
  { n: 8, name: "Improver",   sub: "Hyperparams",           color: "#8B5CF6", icon: "⚡" },
  { n: 9, name: "Deployer",   sub: "Blue/Green ECS",        color: "#10B981", icon: "🚀" },
];

export function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const [workflowOpen, setWorkflowOpen] = useState(false);

  return (
    <>
    <aside
      aria-label="Primary navigation"
      style={{
        height: "100vh",
        width: "280px",
        background: "linear-gradient(180deg, #0E1F48 0%, #081228 60%, #070E20 100%)",
        color: "#E7ECFA",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid rgba(99,120,255,0.12)",
        overflowY: "auto",
        position: "sticky",
        top: 0,
        scrollbarWidth: "none",
      }}
    >
      <style>{`
        @keyframes wfDotBlink {
          0%, 100% { opacity: 1; box-shadow: 0 0 7px rgba(16,185,129,0.9); }
          50%       { opacity: 0.3; box-shadow: 0 0 2px rgba(16,185,129,0.4); }
        }
      `}</style>

      {/* ── Brand ────────────────────────────────────────────── */}
      <Link
        href="/dashboard"
        onClick={onNavigate}
        style={{
          display: "flex", alignItems: "center", gap: 13,
          padding: "20px 18px 16px",
          borderBottom: "1px solid rgba(99,120,255,0.10)",
          textDecoration: "none", flexShrink: 0,
          background: "linear-gradient(135deg, rgba(37,99,235,0.07) 0%, transparent 60%)",
        }}
      >
        {/* Icon with strong glow */}
        <div style={{
          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
          background: "linear-gradient(135deg, #1D4ED8 0%, #7C3AED 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 0 1px rgba(124,58,237,0.30), 0 0 22px rgba(37,99,235,0.60), 0 4px 12px rgba(0,0,0,0.5)",
        }}>
          <Cpu style={{ width: 22, height: 22, color: "#fff" }} />
        </div>

        <div>
          {/* Brand name — bigger and punchy */}
          <div style={{ lineHeight: 1.15, marginBottom: 4 }}>
            <span style={{
              fontFamily: "var(--font-space-grotesk, sans-serif)",
              fontWeight: 800, fontSize: 18,
              color: "#F97316",
            }}>AutoRAG</span>
            <span style={{
              fontFamily: "var(--font-space-grotesk, sans-serif)",
              fontWeight: 700, fontSize: 18, color: "#E7ECFA",
            }}> Architect</span>
          </div>
          {/* Subtitle with live dot */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 5px rgba(16,185,129,0.8)", flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: "#4A6080", letterSpacing: "0.05em", fontWeight: 500 }}>
              v3.0 · AI Command Center
            </span>
          </div>
        </div>
      </Link>

      {/* ── Workflow Trigger Card ───────────────────────────── */}
      <button
        type="button"
        onClick={() => setWorkflowOpen(true)}
        style={{
          margin: "10px 10px 4px",
          padding: "10px 12px",
          borderRadius: 10,
          background: "linear-gradient(135deg, rgba(37,99,235,0.14) 0%, rgba(124,58,237,0.10) 100%)",
          border: "1px solid rgba(99,120,255,0.20)",
          cursor: "pointer", textAlign: "left", width: "calc(100% - 20px)",
          transition: "border-color 150ms ease, background 150ms ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(99,120,255,0.40)";
          (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(135deg, rgba(37,99,235,0.20) 0%, rgba(124,58,237,0.16) 100%)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(99,120,255,0.20)";
          (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(135deg, rgba(37,99,235,0.14) 0%, rgba(124,58,237,0.10) 100%)";
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 7, flexShrink: 0,
            background: "linear-gradient(135deg, #2563EB22, #7C3AED22)",
            border: "1px solid rgba(99,120,255,0.28)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Zap style={{ width: 13, height: 13, color: "#7C9DFF" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#A8BCF8", lineHeight: 1.2 }}>
              9-Agent Pipeline
            </div>
            <div style={{ fontSize: 9.5, color: "#4A6080", marginTop: 1 }}>
              View full workflow →
            </div>
          </div>
          <div style={{
            width: 7, height: 7, borderRadius: "50%", background: "#10B981",
            boxShadow: "0 0 7px rgba(16,185,129,0.9)", flexShrink: 0,
            animation: "wfDotBlink 1.6s ease-in-out infinite",
          }} />
        </div>
      </button>

      {/* ── Grouped Navigation ───────────────────────────────── */}
      <nav style={{ flex: 1, padding: "4px 10px 8px", overflowY: "auto" }}>
        {NAV_GROUPS.map((group, gi) => (
          <div key={group.label} style={{ marginBottom: 2 }}>
            {/* Section divider line (not before first group) */}
            {gi > 0 && (
              <div style={{
                height: 1, margin: "6px 8px 0",
                background: "linear-gradient(90deg, rgba(99,120,255,0.18), rgba(99,120,255,0.06) 60%, transparent)",
                borderRadius: 1,
              }} />
            )}
            {/* Section label */}
            <div style={{
              fontSize: 10.5, fontWeight: 700,
              color: "#C4853A",
              textTransform: "uppercase", letterSpacing: "0.09em",
              padding: gi === 0 ? "4px 8px 5px" : "8px 8px 5px",
            }}>
              {group.label}
            </div>

            {/* Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {group.items.map(({ href, icon: Icon, label, iconColor }) => {
                const active = isActive(pathname, href);
                const icoClr = active ? iconColor : "#5A6A9A";
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    style={{
                      display: "flex", alignItems: "center", gap: 9,
                      padding: "7px 10px", borderRadius: 7, textDecoration: "none",
                      position: "relative",
                      background: active
                        ? `linear-gradient(90deg, ${iconColor}18, rgba(124,58,237,0.06))`
                        : "transparent",
                      border: active ? `1px solid ${iconColor}22` : "1px solid transparent",
                      transition: "background 140ms ease, border-color 140ms ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.04)";
                    }}
                    onMouseLeave={(e) => {
                      if (!active) (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                    }}
                  >
                    {active && (
                      <span style={{
                        position: "absolute", left: 0, top: 5, bottom: 5, width: 3,
                        borderRadius: 4, background: iconColor,
                        boxShadow: `0 0 6px ${iconColor}80`,
                      }} />
                    )}
                    <div style={{
                      width: 26, height: 26, borderRadius: 6, flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: active ? `${iconColor}18` : "rgba(255,255,255,0.03)",
                      border: `1px solid ${active ? iconColor + "30" : "rgba(255,255,255,0.04)"}`,
                    }}>
                      <Icon style={{ width: 13, height: 13, color: icoClr }} />
                    </div>
                    <span style={{
                      fontSize: 12.5, fontWeight: active ? 600 : 400,
                      color: active ? "#E7ECFA" : "#8899C4",
                    }}>
                      {label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Platform Status ──────────────────────────────────────── */}
      <div style={{ padding: "10px 16px 14px", borderTop: "1px solid rgba(255,255,255,0.05)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10B981", flexShrink: 0, boxShadow: "0 0 6px rgba(16,185,129,0.8)" }} />
          <span style={{ fontSize: 11, color: "#4ADE80", fontWeight: 600 }}>All Systems Operational</span>
          <span style={{ marginLeft: "auto", fontSize: 10, color: "#2E3A5C" }}>99.9%</span>
        </div>
      </div>

    </aside>

    {/* ── 9-Agent Workflow Modal — rendered outside aside to avoid overflow clipping ── */}
    {workflowOpen && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(4,8,20,0.82)", backdropFilter: "blur(8px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "24px",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setWorkflowOpen(false); }}
        >
          <div style={{
            background: "linear-gradient(135deg, #0B1630 0%, #0A1224 100%)",
            border: "1px solid rgba(99,120,255,0.18)",
            borderRadius: 20,
            boxShadow: "0 32px 80px -16px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.03)",
            width: "100%", maxWidth: 820,
            maxHeight: "90vh", overflowY: "auto",
            padding: "28px 32px",
          }}>
            {/* Modal header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.10em", marginBottom: 4 }}>
                  AutoRAG Architecture
                </div>
                <h2 style={{ margin: 0, fontFamily: "var(--font-space-grotesk, sans-serif)", fontSize: 20, fontWeight: 700, color: "#E7ECFA" }}>
                  9-Agent Autonomous Pipeline
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWorkflowOpen(false)}
                style={{
                  width: 32, height: 32, borderRadius: 8, border: "1px solid rgba(255,255,255,0.10)",
                  background: "rgba(255,255,255,0.04)", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <X style={{ width: 14, height: 14, color: "#94A3B8" }} />
              </button>
            </div>

            {/* Agent grid — 3 columns */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
              {AGENTS.map(({ n, name, sub, color, icon }) => (
                <div key={n} style={{
                  padding: "14px 16px",
                  borderRadius: 12,
                  background: `${color}0D`,
                  border: `1px solid ${color}20`,
                  display: "flex", alignItems: "flex-start", gap: 12,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 9, flexShrink: 0,
                    background: `${color}18`, border: `1px solid ${color}28`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16,
                  }}>{icon}</div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                      <span style={{ fontSize: 8.5, fontWeight: 700, color, background: `${color}18`, padding: "1px 5px", borderRadius: 4 }}>
                        {String(n).padStart(2, "0")}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#E2E8F0" }}>{name}</span>
                    </div>
                    <div style={{ fontSize: 11, color: "#64748B", lineHeight: 1.4 }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Flow arrow legend */}
            <div style={{
              padding: "14px 18px",
              borderRadius: 12,
              background: "rgba(37,99,235,0.06)",
              border: "1px solid rgba(37,99,235,0.12)",
              marginBottom: 16,
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#4A6090", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Autonomous Loop Logic
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                {["Ingest","Rewrite","Build","Compress","Evaluate","Observe","Diagnose","Improve","Deploy"].map((name, i) => (
                  <span key={name} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "#8FA8D8" }}>{name}</span>
                    {i < 8 && <span style={{ fontSize: 11, color: "#2E3A5C" }}>→</span>}
                  </span>
                ))}
              </div>
              <div style={{ marginTop: 10, fontSize: 11, color: "#4A6090" }}>
                ↺ <strong style={{ color: "#7C3AED" }}>Autonomous loop:</strong> If Unified Score &lt; 0.85 → Improver generates variants → loops back to Ingestion (max 3 retries)
              </div>
            </div>

            {/* Deployment gate */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {[
                { dot: "#10B981", label: "Auto-Deploy", desc: "Unified Score ≥ 0.85" },
                { dot: "#F59E0B", label: "HITL Required", desc: "Score 0.70 – 0.84" },
                { dot: "#EF4444", label: "Improve Loop", desc: "Score < 0.70" },
              ].map(({ dot, label, desc }) => (
                <div key={label} style={{ padding: "10px 14px", borderRadius: 10, background: `${dot}0D`, border: `1px solid ${dot}20` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: dot, boxShadow: `0 0 5px ${dot}` }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: dot }}>{label}</span>
                  </div>
                  <div style={{ fontSize: 10.5, color: "#64748B" }}>{desc}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 16, fontSize: 10.5, color: "#2E4060", textAlign: "center" }}>
              Unified Score = 0.25×Recall + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost
            </div>
          </div>
        </div>
      )}
    </>
  );
}
