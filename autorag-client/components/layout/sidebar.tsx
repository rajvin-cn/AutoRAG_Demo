"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_ITEMS, isActive } from "@/lib/nav";

interface SidebarProps {
  /** Mobile drawer open state. Ignored on desktop (>= md), where it is always visible. */
  mobileOpen?: boolean;
  /** Called when a nav link is tapped on mobile, to dismiss the drawer. */
  onNavigate?: () => void;
}

/**
 * Left navigation rail (260px). Static on desktop, slide-in drawer on mobile.
 * Rule 25 §8: nav icons are absolutely positioned (flex gap misaligns them).
 */
export function Sidebar({ mobileOpen = false, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Primary"
      className={[
        "fixed inset-y-0 left-0 z-40 w-[260px] shrink-0 border-r border-line bg-bg-sidebar",
        "flex flex-col transition-transform duration-250 ease-in-out",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        "md:static md:translate-x-0",
      ].join(" ")}
    >
      {/* Brand */}
      <div className="flex h-14 items-center border-b border-line px-6">
        <Link href="/dashboard" onClick={onNavigate} className="text-lg font-bold text-brand">
          AutoRAG Architect
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={[
                "relative block rounded-lg py-2 pl-11 pr-3 text-sm font-medium transition-colors",
                active
                  ? "bg-accent/15 text-accent-light"
                  : "text-slate-400 hover:bg-bg-card-hover hover:text-slate-100",
              ].join(" ")}
            >
              {/* Absolutely positioned icon — Rule 25 §8 */}
              <Icon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line px-6 py-4 text-xs text-slate-500">
        v3.0 · 9-Agent Loop
      </div>
    </aside>
  );
}
