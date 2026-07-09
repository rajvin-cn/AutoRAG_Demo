"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Settings2, FlaskConical, Rocket, BookOpen,
  Activity, GitBranch, ScrollText, Settings, Search,
  Stethoscope, Wand2, FileText, HeartPulse, TestTube2,
  Zap, HelpCircle, Layers, Cpu, FileCode2, Database,
  MessageSquare, Shield, DollarSign, Server, Bot, Network,
} from "lucide-react";

/* ── AutoRAG "A" mark — SVG recreation of the brand logo ─── */
function AutoRAGLogo({ size = 26 }: { size?: number }) {
  const id = "ara-grad";
  return (
    <svg width={size} height={size} viewBox="0 0 40 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="AutoRAG Architect">
      <defs>
        <linearGradient id={id} x1="20" y1="0" x2="20" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#00E5C0" />
          <stop offset="45%"  stopColor="#00C8E0" />
          <stop offset="100%" stopColor="#4B5EFC" />
        </linearGradient>
      </defs>
      {/* Outer "A" shape: full triangle with inner triangular cutout */}
      {/* Left leg */}
      <path
        d="M20 1 L3 40 L10.5 40 L20 18 L29.5 40 L37 40 Z"
        fill={`url(#${id})`}
      />
      {/* Inner cutout — creates the A crossbar gap */}
      <path
        d="M20 14 L26.5 36 L13.5 36 Z"
        fill="#0E1628"
      />
    </svg>
  );
}

/* ── 8-section grouped nav — all 27 workspace screens ───── */
const NAV_GROUPS = [
  {
    label: "Mission Control",
    items: [
      { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard",      iconColor: "#60A5FA" },
      { href: "/workflow",     icon: Zap,             label: "Workflow",       iconColor: "#7C9DFF" },
      { href: "/pipelines",    icon: GitBranch,       label: "Pipelines",      iconColor: "#34D399" },
      { href: "/configurator", icon: Settings2,       label: "Configurator",   iconColor: "#A78BFA" },
    ],
  },
  {
    label: "Knowledge",
    items: [
      { href: "/knowledge",    icon: BookOpen,        label: "Knowledge Base", iconColor: "#06B6D4" },
      { href: "/documents",    icon: FileText,        label: "Documents",      iconColor: "#38BDF8" },
      { href: "/retrieve",     icon: Search,          label: "Retrieval",      iconColor: "#22D3EE" },
      { href: "/chunks",       icon: Layers,          label: "Chunk Explorer", iconColor: "#3B82F6" },
      { href: "/embeddings",   icon: Cpu,             label: "Embeddings",     iconColor: "#A78BFA" },
    ],
  },
  {
    label: "Analysis",
    items: [
      { href: "/evaluation",   icon: FlaskConical,    label: "Evaluation",     iconColor: "#10B981" },
      { href: "/observe",      icon: Activity,        label: "Observability",  iconColor: "#34D399" },
      { href: "/diagnose",     icon: Stethoscope,     label: "Diagnose",       iconColor: "#F59E0B" },
      { href: "/improve",      icon: Wand2,           label: "Improve",        iconColor: "#8B5CF6" },
      { href: "/experiments",  icon: TestTube2,       label: "Experiments",    iconColor: "#A78BFA" },
      { href: "/prompts",      icon: FileCode2,       label: "Prompt Studio",  iconColor: "#F59E0B" },
      { href: "/datasets",     icon: Database,        label: "Datasets",       iconColor: "#10B981" },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/deploy",       icon: Rocket,          label: "Deployments",   iconColor: "#F97316" },
      { href: "/playground",   icon: FlaskConical,    label: "Playground",    iconColor: "#F59E0B" },
      { href: "/chat",         icon: MessageSquare,   label: "AI Chat",       iconColor: "#60A5FA" },
    ],
  },
  {
    label: "Agents",
    items: [
      { href: "/agents",       icon: Bot,             label: "Agent Hub",     iconColor: "#A855F7" },
      { href: "/agent-state",  icon: Network,         label: "Agent State",   iconColor: "#60A5FA" },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/audit",        icon: ScrollText,      label: "Audit Log",     iconColor: "#EF4444" },
      { href: "/health",       icon: HeartPulse,      label: "System Health", iconColor: "#10B981" },
      { href: "/security",     icon: Shield,          label: "Security",      iconColor: "#EF4444" },
      { href: "/cost",         icon: DollarSign,      label: "Cost Analytics",iconColor: "#A78BFA" },
    ],
  },
  {
    label: "Infrastructure",
    items: [
      { href: "/infrastructure",icon: Server,         label: "Infrastructure",iconColor: "#10B981" },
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
          display: "flex", flexDirection: "column", alignItems: "flex-start",
          padding: "16px 18px 14px",
          borderBottom: "1px solid rgba(99,120,255,0.10)",
          textDecoration: "none", flexShrink: 0,
          background: "linear-gradient(135deg, rgba(0,200,220,0.05) 0%, transparent 70%)",
          position: "relative", overflow: "hidden",
        }}
      >
        {/* Ambient glow behind logo */}
        <div style={{
          position: "absolute", top: -30, left: -20, width: 180, height: 100,
          background: "radial-gradient(ellipse, rgba(0,200,220,0.10) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* Actual logo image */}
        <Image
          src="/autorag-logo.jpg"
          alt="AutoRAG Architect"
          width={180}
          height={60}
          style={{
            width: 160, height: "auto",
            objectFit: "contain",
            objectPosition: "left center",
            position: "relative", zIndex: 1,
          }}
          priority
        />

        {/* Live status dot */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, position: "relative", zIndex: 1 }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 5px rgba(16,185,129,0.8)", flexShrink: 0 }} />
          <span style={{ fontSize: 10.5, color: "#4A6080", letterSpacing: "0.05em", fontWeight: 500 }}>
            v3.0 · AI Command Center
          </span>
        </div>
      </Link>

      {/* ── Live Pipeline Card — animated gradient glow ──────── */}
      <style>{`
        @keyframes sbGradShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes sbBorderGlow {
          0%,100% { opacity: 0.55; }
          50%      { opacity: 1; }
        }
        @keyframes sbAgentDot {
          0%,100% { opacity: 1; transform: scale(1); }
          50%     { opacity: 0.3; transform: scale(0.6); }
        }
      `}</style>
      <Link
        href="/workflow"
        onClick={onNavigate}
        style={{
          margin: "10px 10px 6px",
          borderRadius: 12,
          textDecoration: "none",
          display: "block",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animated gradient border */}
        <div style={{
          position: "absolute", inset: 0, borderRadius: 12,
          background: "linear-gradient(90deg, #2563EB, #7C3AED, #F59E0B, #10B981, #2563EB)",
          backgroundSize: "300% 100%",
          animation: "sbGradShift 3s ease infinite, sbBorderGlow 2s ease-in-out infinite",
          padding: 1.5,
          zIndex: 0,
        }} />
        {/* Inner card */}
        <div style={{
          position: "relative", zIndex: 1,
          background: "linear-gradient(135deg, #0D1A3A 0%, #0A1228 100%)",
          borderRadius: 11,
          padding: "11px 13px",
        }}>
          {/* Header row */}
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 8 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8, flexShrink: 0,
              background: "linear-gradient(135deg, #0A1628, #0D1E3A)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 14px rgba(0,200,220,0.5)",
            }}>
              <AutoRAGLogo size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: 12, fontWeight: 800,
                background: "linear-gradient(90deg, #60A5FA, #C084FC, #F59E0B)",
                backgroundSize: "200% 100%",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                animation: "sbGradShift 3s ease infinite",
                lineHeight: 1.2,
              }}>
                Autonomous RAG Loop
              </div>
              <div style={{ fontSize: 9.5, color: "#6A80B6", marginTop: 1, fontWeight: 500 }}>
                Click to watch agents run live →
              </div>
            </div>
          </div>
          {/* 9 mini agent dots */}
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            {["#3B82F6","#8B5CF6","#2563EB","#0EA5E9","#F59E0B","#10B981","#F59E0B","#A855F7","#10B981"].map((c, i) => (
              <div
                key={i}
                style={{
                  width: 6, height: 6, borderRadius: "50%", background: c,
                  boxShadow: `0 0 5px ${c}`,
                  animation: `sbAgentDot ${1.2 + i * 0.15}s ease-in-out infinite`,
                  animationDelay: `${i * 0.18}s`,
                }}
              />
            ))}
            <span style={{ marginLeft: 4, fontSize: 9, color: "#4A6090", fontWeight: 600 }}>9 agents</span>
          </div>
        </div>
      </Link>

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
  );
}
