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
          background: "#EEF3F9",
          overflowX: "hidden",
          colorScheme: "light",
          minHeight: "calc(100vh - 72px)",
        }}
      >
        <div
          style={{
            maxWidth: "1440px",
            margin: "0 auto",
            padding: "48px 32px 64px",
            display: "flex",
            flexDirection: "column",
            gap: "40px",
          }}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
