"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_SECTIONS, isActive } from "@/lib/nav";

interface SidebarProps {
  mobileOpen?: boolean;
  onNavigate?: () => void;
}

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
      {/* Brand header */}
      <div className="flex h-16 items-center gap-3 border-b border-line px-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand/10 ring-1 ring-brand/30">
          <svg
            className="h-4 w-4 text-brand"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <Link href="/dashboard" onClick={onNavigate} className="leading-tight">
          <p className="text-sm font-bold text-brand leading-none">AutoRAG</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Enterprise RAG Platform</p>
        </Link>
      </div>

      {/* Grouped nav sections */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = isActive(pathname, item);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-accent/10 text-accent-light"
                        : "text-slate-400 hover:bg-bg-card-hover hover:text-slate-100",
                    ].join(" ")}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent-light"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={[
                        "h-4 w-4 shrink-0 transition-colors",
                        active ? "text-accent-light" : "text-slate-500 group-hover:text-slate-300",
                      ].join(" ")}
                      aria-hidden="true"
                    />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-line px-5 py-3">
        <p className="text-[10px] font-medium text-slate-600">v3.0 &middot; 9-Agent Loop</p>
      </div>
    </aside>
  );
}
