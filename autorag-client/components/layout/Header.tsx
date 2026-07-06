"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Home, Menu, LogOut } from "lucide-react";

import { useHealth } from "@/hooks/use-health";

interface HeaderProps {
  title?: string;
  /** Opens the mobile nav drawer (hamburger). Hidden on desktop. */
  onMenuClick?: () => void;
}

export function Header({ title = "Dashboard", onMenuClick }: HeaderProps) {
  const { healthy, service } = useHealth();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }
  const isHome = pathname === "/dashboard";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-gray-200 bg-bg-main/95 px-4 backdrop-blur sm:px-6">
      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-md p-1.5 text-gray-500 hover:bg-gray-50 hover:text-gray-800 md:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Back button — hidden on dashboard */}
      {!isHome && (
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Home button */}
      <Link
        href="/dashboard"
        aria-label="Go to dashboard"
        className="rounded-md p-1.5 text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-colors"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
      </Link>

      {/* Divider */}
      <span className="h-5 w-px bg-gray-200" aria-hidden="true" />

      <h1 className="flex-1 truncate text-sm font-semibold text-gray-800">{title}</h1>

      {/* Backend health dot */}
      <div
        className="flex items-center gap-2 text-xs text-gray-500"
        role="status"
        aria-label={healthy ? "Backend online" : "Backend offline"}
      >
        <span
          className={[
            "inline-block h-2 w-2 rounded-full",
            healthy ? "bg-status-success" : "bg-status-error",
          ].join(" ")}
          aria-hidden="true"
        />
        <span className="hidden sm:inline text-xs">{healthy ? (service ?? "online") : "offline"}</span>
      </div>

      {/* User identity block — name + role + avatar + logout */}
      <div className="flex items-center gap-2.5 pl-2 border-l border-gray-200">
        <div className="hidden sm:block text-right leading-none">
          <p className="text-xs font-semibold text-gray-700">Mahesh Kumar</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Administrator</p>
        </div>
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent-light ring-1 ring-accent/30"
          title="Mahesh Kumar — Administrator"
        >
          MK
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-md p-1.5 text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-colors"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
