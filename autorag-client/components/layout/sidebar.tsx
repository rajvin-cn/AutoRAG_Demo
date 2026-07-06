"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Settings2, FlaskConical, Rocket, BookOpen,
  Activity, GitBranch, ScrollText, Settings, Search, Cpu,
  Stethoscope, Wand2, FileText, HeartPulse, TestTube2,
} from "lucide-react";

/* ── 6-section grouped nav — all 15 workspace screens ───── */
const NAV_GROUPS = [
  {
    label: "Mission Control",
    items: [
      { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard"     },
      { href: "/pipelines",    icon: GitBranch,       label: "Pipelines"     },
      { href: "/configurator", icon: Settings2,       label: "Configurator"  },
    ],
  },
  {
    label: "Knowledge",
    items: [
      { href: "/knowledge",    icon: BookOpen,        label: "Knowledge Base" },
      { href: "/documents",    icon: FileText,        label: "Documents"      },
      { href: "/retrieve",     icon: Search,          label: "Retrieval"      },
    ],
  },
  {
    label: "Analysis",
    items: [
      { href: "/evaluation",   icon: FlaskConical,    label: "Evaluation"    },
      { href: "/observe",      icon: Activity,        label: "Observability" },
      { href: "/diagnose",     icon: Stethoscope,     label: "Diagnose"      },
      { href: "/improve",      icon: Wand2,           label: "Improve"       },
      { href: "/experiments",  icon: TestTube2,       label: "Experiments"   },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/deploy",       icon: Rocket,          label: "Deployments"   },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/audit",        icon: ScrollText,      label: "Audit Log"     },
      { href: "/health",       icon: HeartPulse,      label: "System Health" },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/settings",     icon: Settings,        label: "Settings"      },
    ],
  },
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

      {/* ── Grouped Navigation ───────────────────────────────── */}
      <nav style={{ flex: 1, padding: "8px 10px 8px", overflowY: "auto" }}>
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
              {group.items.map(({ href, icon: Icon, label }) => {
                const active = isActive(pathname, href);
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
                        position: "absolute", left: 0, top: 5, bottom: 5, width: 3,
                        borderRadius: 4, background: "linear-gradient(180deg,#2563EB,#7C3AED)",
                      }} />
                    )}
                    <div style={{
                      width: 26, height: 26, borderRadius: 6, flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: active ? "rgba(37,99,235,0.18)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${active ? "rgba(37,99,235,0.28)" : "rgba(255,255,255,0.04)"}`,
                    }}>
                      <Icon style={{ width: 13, height: 13, color: active ? "#60A5FA" : "#5A6A9A" }} />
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
  );
}
