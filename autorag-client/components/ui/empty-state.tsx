import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateCta {
  label: string;
  href: string;
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** CTA always routes users back into the guided journey */
  cta?: EmptyStateCta;
  /** Optional second, lower-emphasis action (e.g. "Import Dataset" next to "Create
   * Dataset", or "View Pipeline History" next to "Open Improver Workspace"). */
  secondaryCta?: EmptyStateCta;
  /** Optional short list of what the user gets once this prerequisite is met --
   * real, concrete outcomes only (e.g. "Compare Unified Score", never a vague
   * marketing line). Renders as compact bullet chips under the description. */
  whatYoullGet?: string[];
}

/**
 * Friendly empty state — never show a blank panel (Redesign Phase 0).
 * Every CTA points back to the guided workflow so a user who lands here always
 * knows the prerequisite that's missing and the single next action to take.
 * Extended 07-Aug-2026 (Redesign Phase 0) with a secondary CTA and a
 * "what you'll get" list so pages stop hand-rolling their own <p>-only empty
 * states (BatchRunsTab, FailedQuestionsTab, CompareRunsTab, LiveMonitorTab all
 * did this independently before this extension).
 */
export function EmptyState({ icon: Icon, title, description, cta, secondaryCta, whatYoullGet }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl surface-subtle">
        <Icon className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
      </div>
      <div>
        <h3 className="font-head text-sm font-semibold text-foreground">{title}</h3>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-text-3">{description}</p>
      </div>

      {whatYoullGet && whatYoullGet.length > 0 && (
        <ul className="mx-auto mt-1 flex max-w-sm flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-medium text-text-3">
          {whatYoullGet.map((item) => (
            <li key={item} className="flex items-center gap-1">
              <span className="text-emerald-600" aria-hidden="true">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
      )}

      {(cta || secondaryCta) && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          {cta && (
            <Link
              href={cta.href}
              className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-white transition-colors motion-safe:duration-200 hover:bg-amber-600"
            >
              {cta.label}
            </Link>
          )}
          {secondaryCta && (
            <Link
              href={secondaryCta.href}
              className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground transition-colors motion-safe:duration-200 hover:bg-accent/5"
            >
              {secondaryCta.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
