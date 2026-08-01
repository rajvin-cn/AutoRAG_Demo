import { Check } from "lucide-react";

export interface JourneyStep {
  label: string;
  done: boolean;
  /** True for the step the current page represents -- gets an accent ring
   * instead of the default done/pending styling, so a user landing on any
   * page in the loop can see "you are here" at a glance. */
  current?: boolean;
}

interface PipelineJourneyStepperProps {
  steps: JourneyStep[];
}

/**
 * Shared "Pipeline Journey" stepper (EPIC-09, 02-Aug-2026) -- generalized
 * from components/improver/ImprovementJourney.tsx after 3 separate
 * live-testing reviews (Evolution History, Approve & Deploy, Experiments)
 * independently asked for the same Evaluation -> Diagnoser -> Improver ->
 * Deploy -> Observer loop visualization. One component, each page supplies
 * its own step list and completion state derived from real data already on
 * that page -- never a fabricated "in progress" status for a step the page
 * can't observe.
 */
export function PipelineJourneyStepper({ steps }: PipelineJourneyStepperProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-4 text-xs">
      {steps.map((step, i) => (
        <div key={step.label} className="flex items-center gap-1">
          <div
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${
              step.current
                ? "bg-accent/10 text-accent ring-1 ring-accent/40"
                : step.done
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-accent/5 text-text-3"
            }`}
          >
            {step.done ? (
              <Check className="h-3 w-3" aria-hidden="true" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            )}
            {step.label}
          </div>
          {i < steps.length - 1 && <span className="px-0.5 text-text-3">&rarr;</span>}
        </div>
      ))}
    </div>
  );
}
