"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogOut, ChevronDown, Play, User } from "lucide-react";
import { useState } from "react";

import { useHealth } from "@/hooks/use-health";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS, isActive } from "@/lib/nav";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { QuickSearch } from "@/components/layout/QuickSearch";

/** Same lookup PageHeaderBar.tsx uses for its breadcrumb -- duplicated here
 * (small, pure, no shared state) rather than imported, since the two
 * components render this differently and don't otherwise share a module. */
function currentPageLabel(pathname: string): string | null {
  for (const section of NAV_SECTIONS) {
    const item = section.items.find((i) => isActive(pathname, i));
    if (item) return item.label;
  }
  return null;
}

interface DashboardTopbarProps {
  onMenuClick?: () => void;
}

/**
 * Global application nav (20-Jul-2026 rebuild #2, per direct product
 * review: "the navbar and page header feel like the same component";
 * 25-Jul-2026: added the global QuickSearch bar per a new explicit request).
 * Fixed 64px, page-agnostic -- brand mark, quick search, connectivity,
 * primary CTA, theme toggle, user menu. No breadcrumb, no page title, no
 * platform metadata (environment / version / agent count / pipeline count)
 * -- those still live in PageHeaderBar and the Dashboard hero respectively,
 * so this bar's *shape* stays constant across routes even though it now
 * carries search. AppShell renders a 1px divider directly below it.
 */
export function DashboardTopbar({ onMenuClick }: DashboardTopbarProps) {
  const { healthy } = useHealth();
  const router = useRouter();
  const pathname = usePathname();
  const pageLabel = currentPageLabel(pathname);
  const [dropOpen, setDropOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-[#F8F9FB] shadow-[0_1px_2px_rgba(15,23,42,0.04)] px-6">
      <div className="flex min-w-0 shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="shrink-0 rounded-md p-1.5 text-text-2 hover:bg-accent/10 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        {/* 02-Aug-2026 (topbar review): the sidebar already carries the
            AutoRAG brand -- repeating it here added no value and looked
            disconnected from the rest of the shell. Shows the current
            page's real nav label instead, giving this space contextual
            value ("where am I") rather than duplicate branding. */}
        {pageLabel && (
          <span className="truncate font-head text-sm font-semibold tracking-tight text-foreground">
            {pageLabel}
          </span>
        )}
      </div>

      <QuickSearch />

      <div className="flex shrink-0 items-center gap-3">
        {/* Backend health -- labeled with the real environment, not just a
            bare status word (02-Aug-2026 review). */}
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-lg border px-2.5 py-1",
            healthy
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
              : "border-red-500/20 bg-red-500/10 text-red-600",
          )}
          title={healthy ? "Backend connected" : "Backend unreachable — check autorag-server"}
        >
          <span
            className={cn("h-1.5 w-1.5 rounded-full", healthy ? "bg-emerald-500" : "bg-red-500")}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold">
            {process.env.NODE_ENV === "production" ? "Production" : "Development"} &middot; {healthy ? "Online" : "Offline"}
          </span>
        </div>

        <ThemeToggle />

        {/* Run demo CTA — always one click from starting the journey */}
        <Link
          href="/configurator"
          className="flex h-[42px] items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-bold text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.15)] transition-colors motion-safe:duration-150 hover:bg-orange-600"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Create Pipeline
        </Link>

        {/* User menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropOpen((o) => !o)}
            aria-expanded={dropOpen}
            className={cn(
              "flex items-center gap-2 rounded-lg border border-border py-1 pl-1 pr-2 transition-colors motion-safe:duration-150",
              dropOpen ? "bg-accent/15" : "bg-accent/5 hover:bg-accent/15",
            )}
          >
            {/* 07-Aug-2026 audit fix: previously hardcoded "Mahesh Kumar" /
                "Platform Admin" / "MK" initials on every page for every user
                -- AutoRAG has no per-user identity system yet (confirmed: no
                auth hook, no /me endpoint, login.tsx is demo-credential-only
                with nothing stored client-side; see Chapter 20 of the User
                Guide, which already documents this gap for Audit Logs). A
                generic account icon + the real, non-fabricated org name
                replaces the fake person until real per-user identity exists. */}
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-light_bronze-400 to-light_bronze-300 text-foreground">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold leading-tight text-foreground">AutoRAG Architect</span>
              <span className="block text-[10px] leading-tight text-text-3">Demo Workspace</span>
            </span>
            <ChevronDown
              className={cn("h-3.5 w-3.5 text-text-3 transition-transform motion-safe:duration-200", dropOpen && "rotate-180")}
              aria-hidden="true"
            />
          </button>

          {dropOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-[200px] rounded-xl border border-border bg-card p-2 shadow-xl">
              <div className="mb-1 border-b border-border px-3 pb-2.5 pt-2">
                <div className="text-body font-semibold text-foreground">AutoRAG Architect</div>
                <div className="text-label text-text-3">Demo Workspace</div>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-rose-600 transition-colors motion-safe:duration-150 hover:bg-rose-500/10"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
