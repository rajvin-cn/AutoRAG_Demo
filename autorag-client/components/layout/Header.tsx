"use client";

import { Menu } from "lucide-react";

import { useHealth } from "@/hooks/use-health";

interface HeaderProps {
  title?: string;
  /** Opens the mobile nav drawer (hamburger). Hidden on desktop. */
  onMenuClick?: () => void;
}

/**
 * Top bar — page title, backend health dot (from useHealth), user avatar placeholder.
 * Auth/user identity is E-9; the avatar is a non-interactive placeholder here.
 */
export function Header({ title = "Dashboard", onMenuClick }: HeaderProps) {
  const { healthy, service } = useHealth();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-line bg-bg-main/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-md p-1.5 text-slate-300 hover:bg-bg-card-hover md:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <h1 className="flex-1 truncate text-base font-semibold text-slate-100">{title}</h1>

      {/* Backend health dot */}
      <div
        className="flex items-center gap-2 text-xs text-slate-400"
        role="status"
        aria-label={healthy ? "Backend online" : "Backend offline"}
      >
        <span
          className={[
            "inline-block h-2.5 w-2.5 rounded-full",
            healthy ? "bg-status-success" : "bg-status-error",
          ].join(" ")}
          aria-hidden="true"
        />
        <span className="hidden sm:inline">{healthy ? (service ?? "online") : "offline"}</span>
      </div>

      {/* User avatar placeholder (identity wired in E-9) */}
      <div
        className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-xs font-semibold text-accent-light"
        aria-hidden="true"
      >
        AR
      </div>
    </header>
  );
}
