import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface WorkflowBenefit {
  icon?: LucideIcon;
  label: string;
}

interface WorkflowPageShellProps {
  /** One-sentence purpose statement, stated once. States where this page sits in
   * the AutoRAG lifecycle when relevant (e.g. "...before running a full batch
   * evaluation."). Never repeated elsewhere on the page -- "one concept, one
   * explanation" (Redesign Phase 0/2, 07-Aug-2026). */
  purpose: string;
  /** 3-5 real benefit chips. Concrete outcomes only, no marketing filler. */
  benefits?: WorkflowBenefit[];
  /** Optional workflow stepper -- pass a rendered <PipelineJourneyStepper /> or
   * similar; kept as a slot rather than a prop shape so callers can reuse the
   * existing stepper component as-is. */
  workflow?: ReactNode;
  /** Right-aligned primary action(s) next to the purpose line, e.g. a "Run
   * Evaluation" button. */
  actions?: ReactNode;
  /** Real, already-loaded context summary strip (e.g. Evaluation Summary:
   * Questions/Failures/Avg Score) shown above the main results once data
   * exists. Omit entirely rather than rendering a fabricated placeholder. */
  contextSummary?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Reusable workflow-page template (Redesign Phase 0, 07-Aug-2026): Purpose ->
 * Benefits -> Workflow -> Primary Action -> Context Summary -> Results. The
 * Empty State itself is not part of this shell -- callers render the extended
 * `EmptyState` component (components/ui/empty-state.tsx) as their `children`
 * when there's nothing to show yet, so this shell never needs to know whether
 * a given tab is currently empty.
 */
export function WorkflowPageShell({
  purpose,
  benefits,
  workflow,
  actions,
  contextSummary,
  children,
  className,
}: WorkflowPageShellProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-body text-text-3">{purpose}</p>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>

      {benefits && benefits.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <span key={b.label} className="flex items-center gap-1.5 text-[13px] font-medium text-foreground">
                {Icon ? <Icon className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : (
                  <span className="text-emerald-600" aria-hidden="true">
                    ✓
                  </span>
                )}
                {b.label}
              </span>
            );
          })}
        </div>
      )}

      {workflow}
      {contextSummary}
      {children}
    </div>
  );
}
