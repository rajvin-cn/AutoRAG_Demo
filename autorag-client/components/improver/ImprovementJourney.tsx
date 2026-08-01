import { Check } from "lucide-react";

interface ImprovementJourneyProps {
  currentVersion: number;
  /** True once a real evaluation run + score exist for the current version. */
  hasEvaluation: boolean;
  /** True once at least one failure code (real or inferred) was found. */
  hasFindings: boolean;
  /** True once Improver proposes at least one config change. */
  hasSuggestions: boolean;
  /** True once a real backend-scored candidate (POST /api/v1/improve) exists. */
  hasGeneratedVariant: boolean;
}

/**
 * Improvement Journey stepper (EPIC-04 Improver redesign, 02-Aug-2026) --
 * mirrors the Evaluation -> Diagnoser -> Improver -> Generate -> Evaluate ->
 * Compare flow the user's review asked for. Step completion is derived from
 * real state already on the page (score, derived config, improvement) --
 * never a fabricated "in progress" status for steps this page can't observe.
 */
export function ImprovementJourney({
  currentVersion,
  hasEvaluation,
  hasFindings,
  hasSuggestions,
  hasGeneratedVariant,
}: ImprovementJourneyProps) {
  const steps = [
    { label: `Pipeline v${currentVersion}`, done: true },
    { label: "Diagnoser Findings", done: hasEvaluation && hasFindings },
    { label: "Improver Suggestions", done: hasSuggestions },
    { label: `Generate v${currentVersion + 1}`, done: hasGeneratedVariant },
    { label: "Run Evaluation", done: false },
    { label: `Compare v${currentVersion} vs v${currentVersion + 1}`, done: false },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-4 text-xs">
      {steps.map((step, i) => (
        <div key={step.label} className="flex items-center gap-1">
          <div
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${
              step.done ? "bg-emerald-50 text-emerald-700" : "bg-accent/5 text-text-3"
            }`}
          >
            {step.done ? <Check className="h-3 w-3" aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
            {step.label}
          </div>
          {i < steps.length - 1 && <span className="px-0.5 text-text-3">&rarr;</span>}
        </div>
      ))}
    </div>
  );
}
