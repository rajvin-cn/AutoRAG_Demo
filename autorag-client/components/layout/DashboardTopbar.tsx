"use client";

import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, Bell, LogOut, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useHealth } from "@/hooks/use-health";

/* Route → breadcrumb label */
const BREADCRUMB: Record<string, string> = {
  "/dashboard":    "Dashboard",
  "/pipelines":    "Pipelines",
  "/configurator": "Configurator",
  "/knowledge":    "Knowledge",
  "/retrieve":     "Retrieval",
  "/evaluation":   "Evaluation",
  "/deploy":       "Deployments",
  "/observe":      "Observability",
  "/diagnose":     "Diagnose",
  "/improve":      "Improve",
  "/documents":    "Documents",
  "/experiments":  "Experiments",
  "/health":       "System Health",
  "/audit":        "Audit Log",
  "/settings":     "Settings",
};

function getCrumb(pathname: string): string {
  for (const [prefix, label] of Object.entries(BREADCRUMB)) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) return label;
  }
  return "Dashboard";
}

interface DashboardTopbarProps {
  title?: string;
  onMenuClick?: () => void;
}

export function DashboardTopbar({ onMenuClick }: DashboardTopbarProps) {
  const { healthy } = useHealth();
  const pathname = usePathname();
  const router = useRouter();
  const [dropOpen, setDropOpen] = useState(false);

  const crumb = getCrumb(pathname);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <header
      style={{
        height: 60,
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(17,24,39,0.07)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        position: "sticky",
        top: 0,
        zIndex: 20,
        colorScheme: "light",
        gap: 16,
      }}
    >
      {/* Left: mobile menu + breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="md:hidden"
          style={{
            padding: 6, borderRadius: 6, border: "none", cursor: "pointer",
            background: "transparent", color: "#94A3B8", display: "none",
          }}
        >
          <Menu style={{ width: 18, height: 18 }} />
        </button>

        <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13 }}>
          <span style={{ color: "#94A3B8" }}>AutoRAG</span>
          <span style={{ color: "#CBD5E1" }}>/</span>
          <span style={{ color: "#111827", fontWeight: 600 }}>{crumb}</span>
        </nav>
      </div>

      {/* Center: search */}
      <div style={{ flex: "0 1 360px" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "#F8FAFC", border: "1px solid rgba(17,24,39,0.08)",
          borderRadius: 8, padding: "7px 14px",
          color: "#94A3B8", fontSize: 13, cursor: "text",
          transition: "border-color 150ms",
        }}>
          <Search style={{ width: 14, height: 14, flexShrink: 0 }} />
          <span>Search pipelines, agents, logs…</span>
          <span style={{ marginLeft: "auto", fontSize: 11, color: "#CBD5E1", background: "#F1F5F9", border: "1px solid #E2E8F0", borderRadius: 4, padding: "1px 6px" }}>⌘K</span>
        </div>
      </div>

      {/* Right: notifications + health + user */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          style={{
            position: "relative", width: 36, height: 36, borderRadius: 8,
            border: "1px solid rgba(17,24,39,0.08)", background: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Bell style={{ width: 16, height: 16, color: "#64748B" }} />
          {/* Unread dot */}
          <span style={{
            position: "absolute", top: 7, right: 7,
            width: 7, height: 7, borderRadius: "50%",
            background: "#EF4444", border: "2px solid #fff",
          }} />
        </button>

        {/* Platform health — compact card */}
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "flex-end",
          padding: "4px 10px", borderRadius: 8,
          background: healthy ? "rgba(16,185,129,0.06)" : "rgba(239,68,68,0.06)",
          border: `1px solid ${healthy ? "rgba(16,185,129,0.18)" : "rgba(239,68,68,0.18)"}`,
          minWidth: 100,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
              background: healthy ? "#10B981" : "#EF4444",
              boxShadow: `0 0 6px ${healthy ? "rgba(16,185,129,0.7)" : "rgba(239,68,68,0.7)"}`,
            }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: healthy ? "#059669" : "#DC2626" }}>
              {healthy ? "Healthy" : "Degraded"}
            </span>
          </div>
          <div style={{ fontSize: 10, color: "#94A3B8", lineHeight: 1 }}>99.9% · ap-south-1</div>
        </div>

        {/* User pill */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setDropOpen((o) => !o)}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "5px 10px 5px 6px", borderRadius: 9,
              border: "1px solid rgba(17,24,39,0.09)",
              background: dropOpen ? "#F0F4FF" : "#fff",
              cursor: "pointer", transition: "background 150ms",
            }}
          >
            <div style={{
              width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg,#334073,#1B2246)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 700, color: "#C7D2FE",
            }}>MK</div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#111827", lineHeight: 1.2 }}>Mahesh Kumar</div>
              <div style={{ fontSize: 10, color: "#94A3B8" }}>Platform Admin</div>
            </div>
            <ChevronDown style={{ width: 13, height: 13, color: "#94A3B8", transform: dropOpen ? "rotate(180deg)" : "none", transition: "transform 200ms" }} />
          </button>

          {dropOpen && (
            <div style={{
              position: "absolute", right: 0, top: "calc(100% + 6px)", zIndex: 50,
              background: "#fff", border: "1px solid rgba(17,24,39,0.09)", borderRadius: 10,
              boxShadow: "0 8px 32px -8px rgba(17,24,39,0.14)", padding: 8, minWidth: 200,
            }}>
              <div style={{ padding: "8px 12px 10px", borderBottom: "1px solid rgba(17,24,39,0.06)", marginBottom: 4 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>Mahesh Kumar</div>
                <div style={{ fontSize: 11, color: "#94A3B8" }}>aiwithemkay@gmail.com</div>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                style={{
                  display: "flex", alignItems: "center", gap: 8, width: "100%",
                  padding: "8px 12px", borderRadius: 7, border: "none",
                  background: "transparent", cursor: "pointer",
                  fontSize: 13, color: "#EF4444", fontWeight: 500, textAlign: "left",
                }}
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
