"use client";

import { Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

import { LAST_STEP, WIZARD_STEPS } from "@/lib/wizard";

interface WizardShellProps {
  currentStep: number;
  /** Whether the current step's inputs are valid (Next/Finish enabled). */
  canAdvance: boolean;
  submitting: boolean;
  error: string | null;
  onBack: () => void;
  /** Fires for both Next and Finish; the parent branches on currentStep. */
  onNext: () => void;
  /** Active step content. */
  children: React.ReactNode;
}

/**
 * Wizard chrome (SOT §9): a 1–6 step indicator + Back / Next-or-Finish footer.
 * Advancing is gated on `canAdvance`; the active step body is passed as children.
 */
export function WizardShell({
  currentStep,
  canAdvance,
  submitting,
  error,
  onBack,
  onNext,
  children,
}: WizardShellProps) {
  const isLastStep = currentStep === LAST_STEP;

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <ol className="flex flex-wrap items-center gap-2" aria-label="Wizard progress">
        {WIZARD_STEPS.map((step, idx) => {
          const state =
            step.id < currentStep ? "complete" : step.id === currentStep ? "current" : "upcoming";
          return (
            <li key={step.key} className="flex items-center gap-2">
              <div
                aria-current={state === "current" ? "step" : undefined}
                className={[
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  state === "complete" && "bg-accent/15 text-accent-light",
                  state === "current" && "bg-accent text-white",
                  state === "upcoming" && "bg-bg-card text-slate-500",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span
                  className={[
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                    state === "current" ? "bg-white/20" : "bg-black/30",
                  ].join(" ")}
                >
                  {state === "complete" ? <Check className="h-3 w-3" aria-hidden="true" /> : step.id}
                </span>
                {step.title}
              </div>
              {idx < WIZARD_STEPS.length - 1 && (
                <ChevronRight className="h-4 w-4 text-slate-600" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>

      {/* Active step body */}
      <div className="animate-fade-in rounded-xl border border-line bg-bg-card p-5 sm:p-6">
        {children}
      </div>

      {error && (
        <p className="text-sm text-status-error" role="alert">
          {error}
        </p>
      )}

      {/* Footer nav */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={currentStep === 1 || submitting}
          className="inline-flex items-center gap-1 rounded-lg border border-line px-4 py-2 text-sm font-medium text-slate-300 hover:bg-bg-card-hover disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!canAdvance}
          className="inline-flex items-center gap-1 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isLastStep ? "Finish" : "Next"}
          {!isLastStep && !submitting && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
