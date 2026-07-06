"use client";

import { useState } from "react";

import { DashboardTopbar } from "@/components/layout/DashboardTopbar";
import { Sidebar } from "@/components/layout/sidebar";

interface AppShellProps {
  title?: string;
  children: React.ReactNode;
}

/**
 * Dashboard shell: CSS Grid 280px sidebar | 72px topbar + workspace.
 * Sidebar spans both grid rows. Workspace background is the light #EEF3F9.
 * Matches autorag-dashboard.html .shell spec exactly.
 */
export function AppShell({ title, children }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="ds-shell">
      {/* Sidebar — spans rows 1 & 2 */}
      <div className="ds-sidebar-col">
        <Sidebar mobileOpen={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />
      </div>

      {/* Mobile scrim */}
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      {/* Topbar — row 1, col 2 */}
      <DashboardTopbar title={title} onMenuClick={() => setMobileNavOpen(true)} />

      {/* Workspace — row 2, col 2 — light workspace, dual-surface design */}
      <main
        style={{
          background: "#080C18",
          color: "#F1F5F9",
          overflowX: "hidden",
          colorScheme: "dark",
          minHeight: "calc(100vh - 60px)",
        }}
      >
        {/* 1600px max-width, 40px side padding, 24px gap */}
        <div
          style={{
            maxWidth: "1600px",
            margin: "0 auto",
            padding: "40px 40px 64px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
