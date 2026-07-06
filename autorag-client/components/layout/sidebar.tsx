"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Settings2, FlaskConical, Rocket, BookOpen,
  Activity, Beaker, GitBranch, Heart, ScrollText, Settings,
  Zap, ChevronRight, Cpu, BarChart3,
} from "lucide-react";

/* ── Nav definition (mirrors lib/nav.ts) ───────────────── */
const NAV = [
  {
    label: "Mission Control",
    items: [
      { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard",    desc: "AI Command Center"    },
      { href: "/configurator", icon: Settings2,       label: "Configurator", desc: "6-Step RAG Wizard"    },
      { href: "/evaluation",   icon: FlaskConical,    label: "Evaluation",   desc: "RAGAS + Unified Score" },
      { href: "/deploy",       icon: Rocket,          label: "Deployment",   desc: "Blue/Green ECS"       },
    ],
  },
  {
    label: "Knowledge & Agents",
    items: [
      { href: "/knowledge",    icon: BookOpen,        label: "Knowledge Base", desc: "Docs + Vector Index"  },
      { href: "/observe",      icon: Activity,        label: "Observability",  desc: "Latency, Cost, Quality"},
      { href: "/experiments",  icon: Beaker,          label: "Experiments",    desc: "MLflow Runs"          },
      { href: "/pipelines",    icon: GitBranch,       label: "Pipelines",      desc: "All RAG Pipelines"    },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/health",    icon: Heart,      label: "System Health", desc: "ECS, Redis, Supabase" },
      { href: "/audit",     icon: ScrollText, label: "Audit Log",     desc: "Event Trace Log"      },
      { href: "/settings",  icon: Settings,   label: "Settings",      desc: "Profile + API Keys"   },
    ],
  },
];

const AGENT_CHIPS = [
  { label: "Ingestion",  color: "#06B6D4", status: "idle"    },
  { label: "Evaluator",  color: "#10B981", status: "running" },
  { label: "Observer",   color: "#38BDF8", status: "idle"    },
  { label: "Deployer",   color: "#10B981", status: "idle"    },
];

const STATUS_COLOR: Record<string, string> = { running: "#F59E0B", idle: "#10B981", error: "#EF4444" };

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

interface SidebarProps { mobileOpen?: boolean; onNavigate?: () => void; }

export function Sidebar({ mobileOpen = false, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Primary navigation"
      style={{
        height: "100vh",
        width: "280px",
        background: "linear-gradient(180deg, #0A1226 0%, #050816 60%, #030410 100%)",
        color: "#E7ECFA",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid rgba(255,255,255,0.04)",
        overflowY: "auto",
        position: "sticky",
        top: 0,
        scrollbarWidth: "none",
      }}
    >
      {/* ── Brand ─────────────────────────────────────────── */}
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <Link href="/dashboard" onClick={onNavigate} style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 20px rgba(37,99,235,0.50), 0 0 60px rgba(124,58,237,0.20)",
          }}>
            <Cpu style={{ width: 18, height: 18, color: "#fff" }} />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-space-grotesk, sans-serif)", fontWeight: 700, fontSize: 15, color: "#E7ECFA", lineHeight: 1.2 }}>
              <span style={{ color: "#F97316" }}>AutoRAG</span> Architect
            </div>
            <div style={{ fontSize: 10, color: "#4B5680", letterSpacing: "0.10em", textTransform: "uppercase", marginTop: 1 }}>
              AI Command Center v3.0
            </div>
          </div>
        </Link>

        {/* Platform status pill */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, padding: "6px 10px", borderRadius: 8, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}>
          <span className="status-dot-pulse" style={{ background: "#10B981", width: 6, height: 6 }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: "#4ADE80" }}>Platform Operational</span>
          <span style={{ marginLeft: "auto", fontSize: 10, color: "#4B5680" }}>99.9% uptime</span>
        </div>
      </div>

      {/* ── Unified Score tile ─────────────────────────────── */}
      <div style={{ margin: "12px 12px 0", padding: "12px 14px", borderRadius: 10, background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.16)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.08em" }}>Last Unified Score</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#10B981", fontFamily: "var(--font-jetbrains-mono, monospace)", fontVariantNumeric: "tabular-nums", lineHeight: 1.1, marginTop: 2 }}>0.91</div>
            <div style={{ fontSize: 11, color: "#4ADE80", marginTop: 2 }}>+0.04 vs prev run  ✓ Deploy Eligible</div>
          </div>
          <BarChart3 style={{ width: 32, height: 32, color: "#2563EB", opacity: 0.6, flexShrink: 0 }} />
        </div>
      </div>

      {/* ── Agent status row ───────────────────────────────── */}
      <div style={{ margin: "10px 12px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        {AGENT_CHIPS.map(({ label, color, status }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", borderRadius: 7, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_COLOR[status], flexShrink: 0, boxShadow: `0 0 6px ${STATUS_COLOR[status]}80` }} />
            <span style={{ fontSize: 11, color: "#7C89B3", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
          </div>
        ))}
      </div>

      {/* ── Navigation ─────────────────────────────────────── */}
      <nav style={{ flex: 1, padding: "16px 8px 8px", overflowY: "auto" }}>
        {NAV.map((section) => (
          <div key={section.label} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.10em", textTransform: "uppercase", color: "#3B4568", padding: "0 10px", marginBottom: 4, fontWeight: 700 }}>
              {section.label}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {section.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon   = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "9px 10px", borderRadius: 8, textDecoration: "none",
                      position: "relative", overflow: "hidden",
                      background: active ? "linear-gradient(90deg, rgba(37,99,235,0.20), rgba(124,58,237,0.10))" : "transparent",
                      border: active ? "1px solid rgba(37,99,235,0.20)" : "1px solid transparent",
                      transition: "background 150ms ease, border-color 150ms ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.04)";
                        (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(255,255,255,0.06)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                        (e.currentTarget as HTMLAnchorElement).style.borderColor = "transparent";
                      }
                    }}
                  >
                    {/* Active left bar */}
                    {active && (
                      <span style={{ position: "absolute", left: 0, top: 6, bottom: 6, width: 3, borderRadius: 4, background: "linear-gradient(180deg, #2563EB, #7C3AED)" }} />
                    )}
                    <div style={{
                      width: 30, height: 30, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      background: active ? "rgba(37,99,235,0.20)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${active ? "rgba(37,99,235,0.30)" : "rgba(255,255,255,0.04)"}`,
                    }}>
                      <Icon style={{ width: 15, height: 15, color: active ? "#60A5FA" : "#4B5680" }} />
                    </div>
                    <div style={{ overflow: "hidden" }}>
                      <div style={{ fontSize: 13, fontWeight: active ? 600 : 500, color: active ? "#E7ECFA" : "#7C89B3", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: 10, color: "#3B4568", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.desc}
                      </div>
                    </div>
                    {active && <ChevronRight style={{ width: 12, height: 12, color: "#2563EB", marginLeft: "auto", flexShrink: 0 }} />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Footer ─────────────────────────────────────────── */}
      <div style={{ padding: "12px 12px 16px", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
        {/* Quick links */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {[{ href: "/retrieve", icon: Zap, label: "Retrieve" }, { href: "/diagnose", icon: Activity, label: "Diagnose" }, { href: "/improve", icon: FlaskConical, label: "Improve" }].map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href} onClick={onNavigate} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "7px 4px", borderRadius: 7, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", textDecoration: "none" }}>
              <Icon style={{ width: 14, height: 14, color: "#4B5680" }} />
              <span style={{ fontSize: 10, color: "#4B5680", fontWeight: 500 }}>{label}</span>
            </Link>
          ))}
        </div>

        {/* Version tag */}
        <div style={{ fontSize: 10, color: "#2A3458", textAlign: "center", letterSpacing: "0.06em" }}>
          AutoRAG Architect v3.0 · LangGraph 9-Agent Loop
        </div>
      </div>
    </aside>
  );
}
