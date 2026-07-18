"use client";

import { useState } from "react";

import { DashboardTopbar } from "@/components/layout/DashboardTopbar";
import { Sidebar } from "@/components/layout/sidebar";
import { ScrollToTop } from "@/components/ui/scroll-to-top";

interface AppShellProps {
  title?: string;
  children: React.ReactNode;
  /**
   * Two-personality theme split (19-Jul-2026 review): "operations" (default)
   * is the dark monitoring workspace (Dashboard, Observer, Audit,
   * Deployments). "builder" is a slightly lighter workspace tone for
   * reading/editing-heavy screens (Configurator, Documents, Knowledge Base,
   * Retrieval Explorer) -- global nav (sidebar/topbar) stays dark either
   * way, only the workspace canvas differs. Reduces visual fatigue on long
   * sessions without losing the dark enterprise identity.
   */
  mode?: "operations" | "builder";
}

/**
 * Dashboard shell (Redesign Phase 1): 240px sidebar + 52px topbar + workspace.
 * Workspace uses the SOT layered page background with engineering grid.
 */
export function AppShell({ title, children, mode = "operations" }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[240px_1fr]">
      {/* Sidebar — hidden on mobile unless opened */}
      <div className={mobileNavOpen ? "block" : "hidden md:block"}>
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

      {/* Topbar + workspace */}
      <div className="flex min-w-0 flex-col">
        <DashboardTopbar title={title} onMenuClick={() => setMobileNavOpen(true)} />

        <main
          className={`${mode === "builder" ? "page-bg-builder" : "page-bg"} relative flex-1 overflow-x-hidden [color-scheme:dark]`}
        >
          {/* Grid removed (13-Jul-2026 contrast correction) -- it added haze
              without hierarchy on the Mission Control shell. Vignette kept --
              a much subtler edge-darkening effect, not full-canvas noise. */}
          <div className="vignette pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

          <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-5 pb-10">
            {children}
          </div>

          <ScrollToTop />
        </main>
      </div>
    </div>
  );
}
