"use client";

import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, LogOut, ChevronDown } from "lucide-react";
import { useState } from "react";

import { useHealth } from "@/hooks/use-health";

interface DashboardTopbarProps {
  title?: string;
  onMenuClick?: () => void;
}

/**
 * Frosted-glass topbar — matches autorag-dashboard.html .topbar spec.
 * Height 72px, white/72% opacity, blur(16px), sticky z-20.
 */
export function DashboardTopbar({ title = "Dashboard", onMenuClick }: DashboardTopbarProps) {
  const { healthy } = useHealth();
  const pathname    = usePathname();
  const router      = useRouter();
  const [dropOpen, setDropOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const crumb = (() => {
    if (pathname.startsWith("/configurator")) return "Configurator";
    if (pathname.startsWith("/evaluation"))   return "Evaluation";
    if (pathname.startsWith("/deploy"))        return "Deployment";
    if (pathname.startsWith("/knowledge"))     return "Knowledge Base";
    if (pathname.startsWith("/observe"))       return "Observability";
    if (pathname.startsWith("/health"))        return "System Health";
    if (pathname.startsWith("/audit"))         return "Audit Log";
    if (pathname.startsWith("/settings"))      return "Settings";
    if (pathname.startsWith("/experiments"))   return "Experiments";
    return "Mission Control";
  })();

  return (
    <header
      style={{
        height: 72,
        background: "rgba(255,255,255,0.88)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(17,24,39,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
        position: "sticky",
        top: 0,
        zIndex: 20,
        colorScheme: "light",
      }}
    >
      {/* Left: mobile hamburger + breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          style={{
            display: "none",
            padding: 6, borderRadius: 6, border: "none", cursor: "pointer",
            background: "transparent", color: "#94A3B8",
          }}
          className="md:hidden"
        >
          <Menu style={{ width: 20, height: 20 }} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#94A3B8" }}>
          <span>AutoRAG</span>
          <span>/</span>
          <span style={{ color: "#111827", fontWeight: 600 }}>{crumb}</span>
        </div>
      </div>

      {/* Right: search + status + avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {/* Search */}
        <div
          style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "#F5F7FB", border: "1px solid rgba(17,24,39,0.06)",
            borderRadius: 8, padding: "8px 14px", width: 280,
            color: "#94A3B8", fontSize: 13,
          }}
        >
          <Search style={{ width: 15, height: 15, flexShrink: 0 }} />
          <span>Search pipelines, agents, logs…</span>
        </div>

        {/* Platform status pill */}
        <div
          style={{
            display: "flex", alignItems: "center", gap: 7,
            fontSize: 12, fontWeight: 600,
            color: healthy ? "#10B981" : "#EF4444",
            background: healthy ? "rgba(16,185,129,0.10)" : "rgba(239,68,68,0.10)",
            padding: "7px 12px 7px 10px",
            borderRadius: 999,
          }}
        >
          <span
            className="status-dot-pulse"
            style={{ background: healthy ? "#10B981" : "#EF4444" }}
          />
          {healthy ? "Platform Healthy" : "Service Degraded"}
        </div>

        {/* User profile pill — right corner */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setDropOpen((o) => !o)}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "6px 10px 6px 6px", borderRadius: 10,
              border: "1px solid rgba(17,24,39,0.08)",
              background: dropOpen ? "#F0F4FF" : "#fff",
              cursor: "pointer", transition: "background 150ms",
            }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg,#334073,#1B2246)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700, color: "#C7D2FE",
              fontFamily: "var(--font-space-grotesk, sans-serif)",
            }}>MK</div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", lineHeight: 1.2 }}>Mahesh Kumar</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Platform Admin</div>
            </div>
            <ChevronDown style={{ width: 14, height: 14, color: "#94A3B8", transform: dropOpen ? "rotate(180deg)" : "none", transition: "transform 200ms" }} />
          </button>

          {/* Dropdown */}
          {dropOpen && (
            <div style={{
              position: "absolute", right: 0, top: "calc(100% + 8px)", zIndex: 50,
              background: "#fff", border: "1px solid rgba(17,24,39,0.08)", borderRadius: 12,
              boxShadow: "0 8px 32px -8px rgba(17,24,39,0.16)", padding: 8, minWidth: 180,
            }}>
              <div style={{ padding: "8px 12px 10px", borderBottom: "1px solid rgba(17,24,39,0.06)", marginBottom: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>Mahesh Kumar</div>
                <div style={{ fontSize: 11, color: "#94A3B8" }}>aiwithemkay@gmail.com</div>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 12px", borderRadius: 8, border: "none", background: "transparent", cursor: "pointer", fontSize: 13, color: "#EF4444", fontWeight: 500, textAlign: "left" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.06)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
              >
                <LogOut style={{ width: 14, height: 14 }} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
