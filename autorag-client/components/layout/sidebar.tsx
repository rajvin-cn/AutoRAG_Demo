"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

import { NAV_SECTIONS, isActive, type NavSection } from "@/lib/nav";
import { StepBadge } from "@/components/ui/step-badge";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "autorag.sidebar.open-groups";

interface SidebarProps {
  mobileOpen?: boolean;
  onNavigate?: () => void;
}

/**
 * Customer-first sidebar (Redesign Phase 1).
 * Home + numbered Get Started journey always visible; advanced groups
 * collapse so a new user only ever sees 5 core destinations.
 */
export function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  // Collapsible state — hydration-safe: default collapsed, read localStorage after mount.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setOpenGroups(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  function toggleGroup(label: string) {
    setOpenGroups((prev) => {
      const next = { ...prev, [label]: !prev[label] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }

  // Auto-open a collapsed group when the current route lives inside it.
  function isGroupOpen(section: NavSection): boolean {
    if (!section.collapsible) return true;
    if (openGroups[section.label]) return true;
    return section.items.some((item) => isActive(pathname, item));
  }

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        "sticky top-0 flex h-screen w-[240px] flex-col overflow-y-auto border-r border-[#D8E0EA]",
        "bg-[#F4F7FB] [scrollbar-width:none]",
        mobileOpen ? "fixed z-40" : "",
      )}
    >
      {/* ── Brand ─────────────────────────────────────────────── */}
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex shrink-0 flex-col gap-1 border-b border-[#D8E0EA] px-4 py-3"
      >
        <Image
          src="/AutoRAG_logo.png"
          alt="AutoRAG Architect"
          width={1536}
          height={1024}
          className="h-auto w-[188px] object-contain object-left"
          priority
        />
        <span className="text-[10px] font-medium tracking-wider text-[#98A2B3]">
          <span className="font-bold text-orange-500">AutoRAG Architect</span> · v3.0
        </span>
      </Link>

      {/* ── Nav sections ──────────────────────────────────────── */}
      <nav className="flex flex-1 flex-col gap-1 px-2.5 py-3">
        {NAV_SECTIONS.map((section) => {
          const open = isGroupOpen(section);
          const isPinnedBottom = section.label === "Settings & Help";

          return (
            <div key={section.label} className={cn("flex flex-col", isPinnedBottom && "mt-auto pt-3")}>
              {/* Group header — plain label, or toggle button when collapsible */}
              {section.label !== "Home" &&
                (section.collapsible ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(section.label)}
                    aria-expanded={open}
                    className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-left transition-colors motion-safe:duration-150 hover:bg-[#E9EFFB]"
                  >
                    <span className="eyebrow">{section.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-[#667085] transition-transform motion-safe:duration-200",
                        open && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <span className="eyebrow px-2.5 py-1.5">{section.label}</span>
                ))}

              {/* Items */}
              {open && (
                <ul className="flex flex-col gap-0.5">
                  {section.items.map((item) => {
                    const active = isActive(pathname, item);
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors motion-safe:duration-150",
                            active
                              ? "border-l-[3px] border-[#3448C5] bg-[#E8EEFF] pl-2 font-semibold text-[#3448C5]"
                              : "text-[#344054] hover:bg-[#E9EFFB] hover:text-[#101828]",
                          )}
                        >
                          {item.step !== undefined ? (
                            <StepBadge step={item.step} state={active ? "active" : "todo"} />
                          ) : (
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
