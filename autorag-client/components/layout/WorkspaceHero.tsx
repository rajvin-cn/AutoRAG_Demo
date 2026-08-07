import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export interface WorkspaceHeroMetric {
  label: string;
  value: string | number;
  /** Optional -- when present, the metric doubles as a real entry point into
   * its workspace so this panel never needs a separate "duplicate stats +
   * link" card below it on the same page. */
  href?: string;
  /** Optional one-line explanation of what this metric means -- shown as a
   * native title tooltip plus a small info-mark, for metrics whose name
   * alone isn't self-explanatory to a first-time viewer (e.g. "Unified
   * Score", "Deployment Gate"). Never required -- most metric labels are
   * already self-explanatory and shouldn't get a tooltip just for symmetry. */
  tooltip?: string;
}

export interface WorkspaceHeroCta {
  href: string;
  label: string;
}

interface WorkspaceHeroProps {
  /** Small amber pill above the title, e.g. "AI Operations". */
  badge?: string;
  /** Uppercase eyebrow line above the title. */
  category?: string;
  title: string;
  description?: string;
  primaryCta?: WorkspaceHeroCta;
  secondaryCta?: WorkspaceHeroCta;
  /** Metadata chips row (real data only, e.g. environment/version/counts). */
  chips?: ReactNode;
  /** Right-panel heading, e.g. "Pipeline Summary". */
  snapshotTitle: string;
  /** Optional scope qualifier next to the heading, e.g. "Showing 20 of 327" --
   * states data scope up front instead of only in a trailing disclaimer. */
  snapshotScope?: string;
  /** 3-6 real metrics. Never pad with fabricated placeholders -- fewer real
   * rows is correct when a workspace doesn't have 6 real numbers yet. */
  metrics: WorkspaceHeroMetric[];
  /** Optional one-line status under the metrics grid (e.g. "All systems healthy"). */
  snapshotFooter?: string;
}

/**
 * Shared enterprise workspace hero (31-Jul-2026, per direct product review:
 * "the current hero leaves 50-65% empty... it feels like a marketing banner
 * rather than an enterprise workspace header"). One component, one visual
 * language (dark gradient, matching PageHero.tsx's existing treatment so this
 * doesn't become a 4th hero style in the app) -- left side is the page
 * identity + actions, right side is a real, page-specific data snapshot that
 * never duplicates the detail already rendered below it on the same page.
 *
 * Height reduced ~35-40% (Redesign Phase 4, 07-Aug-2026, per repeated direct
 * review across 8+ pages: "hero occupies 35-40% of the screen for ~15 words").
 * Full width kept unchanged -- only vertical padding/gaps and the metrics
 * grid density were tightened; title/body still use the same SOT type-scale
 * tokens (`.text-page-title`/`.text-body`) rather than shrinking type size.
 *
 * Rollout is intentionally partial (Dashboard, Pipelines, Documents first) --
 * see docs/roadmap or the PR description for the remaining workspaces.
 */
export function WorkspaceHero({
  badge,
  category,
  title,
  description,
  primaryCta,
  secondaryCta,
  chips,
  snapshotTitle,
  snapshotScope,
  metrics,
  snapshotFooter,
}: WorkspaceHeroProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950 p-4 text-white shadow-2xl sm:p-5">
      <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl" aria-hidden="true" />

      <div className="relative z-10 grid grid-cols-1 gap-4 lg:grid-cols-5 lg:items-center lg:gap-6">
        {/* Left 60% — identity + actions */}
        <div className="flex flex-col justify-center gap-3 lg:col-span-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
              <Sparkles className="h-3 w-3 text-amber-400" aria-hidden="true" />
              <span>{badge ?? "AutoRAG Enterprise Platform"}</span>
            </div>
            {category && <span className="eyebrow text-amber-400">{category}</span>}
          </div>

          {/* Page Title role (frontend_design.md §3 SOT: 32px/700) -- every
              WorkspaceHero across all 19 workspaces shares this exact
              size/weight, via one token instead of a per-instance mix. */}
          <h1 className="text-page-title font-head text-white">{title}</h1>

          {/* Body role (SOT: 14px/400/1.6 line-height). */}
          {description && <p className="text-body text-stone-300">{description}</p>}

          {(primaryCta || secondaryCta || chips) && (
            <div className="flex flex-wrap items-center gap-3">
              {primaryCta && (
                <a
                  href={primaryCta.href}
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 px-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:from-orange-600 hover:to-amber-600"
                >
                  {primaryCta.label}
                </a>
              )}
              {secondaryCta && (
                <a
                  href={secondaryCta.href}
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-stone-700 bg-stone-800/90 px-3 text-sm font-bold text-white transition-colors hover:bg-stone-700/90"
                >
                  {secondaryCta.label}
                </a>
              )}
              {chips && <div className="flex flex-wrap items-center gap-1.5">{chips}</div>}
            </div>
          )}
        </div>

        {/* Right 40% — live, page-specific snapshot. Never empty, never a
            second dashboard: 3-6 real metrics only. */}
        <div className="lg:col-span-2">
          <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">{snapshotTitle}</span>
              {snapshotScope && <span className="text-[11px] font-medium text-stone-400">{snapshotScope}</span>}
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              {metrics.map((m) => {
                const content = (
                  <>
                    <dt
                      className="flex items-center gap-1 text-[11px] font-medium text-stone-400 group-hover:text-amber-300"
                      title={m.tooltip}
                    >
                      {m.label}
                      {m.tooltip && (
                        <span aria-hidden="true" className="text-stone-500">
                          ⓘ
                        </span>
                      )}
                    </dt>
                    <dd className="font-mono text-lg font-bold tabular-nums text-white">{m.value}</dd>
                  </>
                );
                return m.href ? (
                  <Link key={m.label} href={m.href} className="group block">
                    {content}
                  </Link>
                ) : (
                  <div key={m.label}>{content}</div>
                );
              })}
            </dl>
            {snapshotFooter && (
              <p className="mt-2 border-t border-white/10 pt-2 text-[11px] font-medium text-stone-400">{snapshotFooter}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
