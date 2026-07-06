"use client";

import { Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

import { LAST_STEP, WIZARD_STEPS } from "@/lib/wizard";

interface WizardShellProps {
  currentStep: number;
  canAdvance: boolean;
  submitting: boolean;
  error: string | null;
  onBack: () => void;
  onNext: () => void;
  children: React.ReactNode;
}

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
    <div className="space-y-5">
      {/* Step progress — numbered circles + connecting line (matches reference) */}
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center gap-0 overflow-x-auto" aria-label="Wizard progress" role="list">
          {WIZARD_STEPS.map((step, idx) => {
            const status =
              step.id < currentStep ? "done" : step.id === currentStep ? "active" : "pending";
            return (
              <div key={step.key} className="flex flex-1 min-w-0 items-center" role="listitem">
                {/* Node */}
                <div className="flex flex-col items-center gap-1.5 shrink-0">
                  <div
                    aria-current={status === "active" ? "step" : undefined}
                    className={[
                      "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ring-2 transition-all",
                      status === "done" && "bg-accent ring-accent text-white",
                      status === "active" && "bg-accent ring-accent/40 text-white shadow-md shadow-accent/30",
                      status === "pending" && "bg-bg-main ring-line text-gray-400",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {status === "done" ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      step.id
                    )}
                  </div>
                  <span
                    className={[
                      "text-[10px] font-medium whitespace-nowrap",
                      status === "active" ? "text-accent-light" : "text-gray-300",
                    ].join(" ")}
                  >
                    {step.title}
                  </span>
                </div>
                {/* Connector line */}
                {idx < WIZARD_STEPS.length - 1 && (
                  <div
                    className={[
                      "flex-1 h-px mx-2 transition-colors",
                      step.id < currentStep ? "bg-accent/50" : "bg-gray-200",
                    ].join(" ")}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step body */}
      <div className="animate-fade-in rounded-xl border border-gray-200 bg-white">
        <div className="p-5 sm:p-6">{children}</div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-2.5" role="alert">
          <span className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {/* Footer nav */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={currentStep === 1 || submitting}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!canAdvance || submitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40 transition-all shadow-md shadow-blue-600/20 hover:shadow-blue-500/30"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isLastStep ? "Finish" : "Next"}
          {!isLastStep && !submitting && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
