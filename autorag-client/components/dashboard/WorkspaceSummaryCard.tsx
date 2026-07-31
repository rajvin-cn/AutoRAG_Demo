"use client";

/**
 * Dashboard-as-executive-overview redesign (31-Jul-2026, per direct product
 * review): the Dashboard should answer "what is the current state of the
 * platform", not duplicate the detailed tables/charts each workspace page
 * (`/pipelines`, `/observe`, `/evaluation`, `/deploy`, `/knowledge`) already
 * owns. Every section becomes one of these cards -- status line + a single
 * action link into its real workspace -- instead of a full widget.
 */

import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

interface WorkspaceSummaryCardProps {
  label: string;
  status: string;
  href: string;
  actionLabel: string;
  icon: LucideIcon;
  iconColor: string;
  /** Real attention signal only (e.g. pending approvals) -- never decorative. */
  attention?: boolean;
}

export function WorkspaceSummaryCard({ label, status, href, actionLabel, icon: Icon, iconColor, attention }: WorkspaceSummaryCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white px-5 py-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: `${iconColor}1A` }}>
          <Icon className="h-5 w-5" style={{ color: iconColor }} aria-hidden="true" />
        </span>
        {attention && (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" aria-hidden="true" />
            Needs attention
          </span>
        )}
      </div>
      <div>
        <div className="text-sm font-bold text-stone-900">{label}</div>
        <p className="mt-0.5 text-xs font-medium leading-relaxed text-stone-500">{status}</p>
      </div>
      <span className="inline-flex w-fit items-center gap-1.5 text-xs font-extrabold text-orange-600 transition-colors group-hover:text-orange-700">
        {actionLabel}
        <ArrowRight className="h-3.5 w-3.5 transition-transform motion-safe:duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
