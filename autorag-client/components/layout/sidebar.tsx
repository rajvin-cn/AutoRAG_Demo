"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Settings2, FlaskConical, Rocket, BookOpen,
  Activity, GitBranch, ScrollText, Settings, Search, Cpu,
} from "lucide-react";

/* ── Nav — flat, in workflow order (per UX audit §18) ─── */
const NAV = [
  { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard"     },
  { href: "/pipelines",    icon: GitBranch,       label: "Pipelines"     },
  { href: "/configurator", icon: Settings2,       label: "Configurator"  },
  { href: "/knowledge",    icon: BookOpen,        label: "Knowledge"     },
  { href: "/retrieve",     icon: Search,          label: "Retrieval"     },
  { href: "/evaluation",   icon: FlaskConical,    label: "Evaluation"    },
  { href: "/deploy",       icon: Rocket,          label: "Deployments"   },
  { href: "/observe",      icon: Activity,        label: "Observability" },
  { href: "/audit",        icon: ScrollText,      label: "Audit Log"     },
  { href: "/settings",     icon: Settings,        label: "Settings"      },
];

/* Unified Score sub-metric mini-bars */
const SCORE_BARS = [
  { label: "Retrieval",    value: 0.91, color: "#10B981" },
  { label: "Faithfulness", value: 0.88, color: "#7C3AED" },
  { label: "Latency",      value: 0.85, color: "#06B6D4" },
  { label: "Cost",         value: 0.95, color: "#F59E0B" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

interface SidebarProps { mobileOpen?: boolean; onNavigate?: () => void; }

export function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Primary navigation"
      style={{
        height: "100vh",
        width: "280px",
        background: "linear-gradient(180deg, #0A1226 0%, #050816 80%)",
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
      {/* ── Brand — compact 80px block ──────────────────────── */}
      <Link
        href="/dashboard"
        onClick={onNavigate}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "22px 20px 18px",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          textDecoration: "none", flexShrink: 0,
        }}
      >
        <div style={{
          width: 34, height: 34, borderRadius: 8, flexShrink: 0,
          background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 16px rgba(37,99,235,0.45)",
        }}>
          <Cpu style={{ width: 16, height: 16, color: "#fff" }} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>
            <span style={{ color: "#F97316" }}>AutoRAG</span>
            <span style={{ color: "#E7ECFA" }}> Architect</span>
          </div>
          <div style={{ fontSize: 10, color: "#3B4568", letterSpacing: "0.08em", marginTop: 1 }}>
            v3.0 · AI Command Center
          </div>
        </div>
      </Link>

      {/* ── Unified Score — compact, with mini bars ─────────── */}
      <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, color: "#3B4568", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Unified Score
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 26, fontWeight: 700, color: "#10B981", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>0.91</span>
              <span style={{ fontSize: 11, color: "#4ADE80", fontWeight: 600 }}>↑ +0.04</span>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#4ADE80", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.20)", borderRadius: 6, padding: "3px 7px" }}>
              ✓ Deploy Eligible
            </div>
          </div>
        </div>

        {/* Mini metric bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {SCORE_BARS.map(({ label, value, color }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ fontSize: 10, color: "#4B5680", width: 64, flexShrink: 0 }}>{label}</div>
              <div style={{ flex: 1, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}>
                <div style={{ width: `${value * 100}%`, height: "100%", borderRadius: 2, background: color }} />
              </div>
              <div style={{ fontSize: 10, color: "#7C89B3", fontVariantNumeric: "tabular-nums", width: 28, textAlign: "right" }}>
                {(value * 100).toFixed(0)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Navigation ──────────────────────────────────────── */}
      <nav style={{ flex: 1, padding: "12px 10px 8px", overflowY: "auto" }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: "#2E3A5C", textTransform: "uppercase", letterSpacing: "0.10em", padding: "0 8px", marginBottom: 6 }}>
          Mission Control
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV.map(({ href, icon: Icon, label }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 10px", borderRadius: 8, textDecoration: "none",
                  position: "relative",
                  background: active
                    ? "linear-gradient(90deg, rgba(37,99,235,0.18), rgba(124,58,237,0.08))"
                    : "transparent",
                  border: active ? "1px solid rgba(37,99,235,0.18)" : "1px solid transparent",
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
                    position: "absolute", left: 0, top: 7, bottom: 7, width: 3,
                    borderRadius: 4, background: "linear-gradient(180deg,#2563EB,#7C3AED)",
                  }} />
                )}
                <div style={{
                  width: 30, height: 30, borderRadius: 7, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: active ? "rgba(37,99,235,0.18)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${active ? "rgba(37,99,235,0.28)" : "rgba(255,255,255,0.04)"}`,
                }}>
                  <Icon style={{ width: 15, height: 15, color: active ? "#60A5FA" : "#4B5680" }} />
                </div>
                <span style={{
                  fontSize: 13, fontWeight: active ? 600 : 500,
                  color: active ? "#E7ECFA" : "#7C89B3",
                }}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ── Platform Status + User ───────────────────────────── */}
      <div style={{ padding: "12px 16px 16px", borderTop: "1px solid rgba(255,255,255,0.05)", flexShrink: 0 }}>
        {/* Status */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10B981", flexShrink: 0, boxShadow: "0 0 6px rgba(16,185,129,0.8)" }} />
          <span style={{ fontSize: 11, color: "#4ADE80", fontWeight: 600 }}>All Systems Operational</span>
          <span style={{ marginLeft: "auto", fontSize: 10, color: "#2E3A5C" }}>99.9%</span>
        </div>

        {/* User pill */}
        <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
            background: "linear-gradient(135deg,#334073,#1B2246)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, fontWeight: 700, color: "#C7D2FE",
          }}>MK</div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#C7D2FE", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Mahesh Kumar</div>
            <div style={{ fontSize: 10, color: "#3B4568", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Platform Admin</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
