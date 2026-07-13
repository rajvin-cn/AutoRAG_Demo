"use client";

import Link from "next/link";
import { Wand2, FileText, Gauge, Rocket, ArrowRight, type LucideIcon } from "lucide-react";

import { StepBadge, type StepState } from "@/components/ui/step-badge";
import { cn } from "@/lib/utils";

export interface JourneyProgress {
  hasPipeline: boolean;
  hasDocuments: boolean;
  hasEvaluation: boolean;
  /** A real run exists but failed/was blocked before producing a score (distinct from "todo"). */
  hasBlockedEvaluation: boolean;
  hasDeployment: boolean;
}

interface StepDef {
  step: number;
  title: string;
  desc: string;
  href: string;
  icon: LucideIcon;
  doneLabel: string;
}

const STEPS: StepDef[] = [
  { step: 1, title: "Create a Pipeline",  desc: "Name your pipeline and pick a chunking strategy in the 6-step wizard.", href: "/configurator", icon: Wand2,    doneLabel: "Pipeline created" },
  { step: 2, title: "Upload Documents",   desc: "Drop in a PDF — parsing, PII masking, chunking and embedding run automatically.", href: "/documents", icon: FileText, doneLabel: "Documents uploaded" },
  { step: 3, title: "Run Evaluation",     desc: "Score your pipeline with Unified Score, RAGAS and adversarial tests.", href: "/evaluation", icon: Gauge,    doneLabel: "Evaluation scored" },
  { step: 4, title: "Approve & Deploy",   desc: "Score ≥ 0.85 deploys automatically; 0.70–0.84 waits for your approval.", href: "/deploy", icon: Rocket,   doneLabel: "Deployed" },
];

function stateFor(step: number, p: JourneyProgress): StepState {
  const done = [p.hasPipeline, p.hasDocuments, p.hasEvaluation, p.hasDeployment];
  if (done[step - 1]) return "done";
  // Step 3 only: a real run exists and genuinely failed/was blocked before
  // scoring -- distinct from "not started yet" (13-Jul-2026 fix).
  if (step === 3 && p.hasBlockedEvaluation) return "blocked";
  const firstIncomplete = done.findIndex((d) => !d) + 1;
  return step === firstIncomplete ? "active" : "todo";
}

const FAILED_LABEL: Record<number, string> = {
  3: "Evaluation blocked",
};

/** Compact guided 4-step journey — every card shows live completion state. */
export function JourneySteps({ progress }: { progress: JourneyProgress }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {STEPS.map((s) => {
        const state = stateFor(s.step, progress);
        const Icon = s.icon;
        // Design 2: active = solid primary fill, not a tint (DESIGN.md
        // "selected = primary surface" -- the current step reads as the
        // active CTA, not a passive highlighted state). Done/blocked stay
        // as bolder-than-Design-1 tints since they aren't the current
        // selection; todo uses the shared .d2-card elevation language.
        return (
          <Link
            key={s.step}
            href={s.href}
            className={cn(
              "group flex flex-col gap-2 rounded-xl border p-3.5 transition-all motion-safe:duration-200",
              state === "active"
                ? "border-[#5B5CE2] bg-[#5B5CE2] shadow-[0_4px_16px_-4px_rgba(91,92,226,0.45)] hover:bg-[#4749C7]"
                : state === "done"
                  ? "border-emerald-400 bg-emerald-50 hover:border-emerald-500"
                  : state === "blocked"
                    ? "border-rose-400 bg-rose-50 hover:border-rose-500"
                    : "d2-card hover:border-[#98A2B3] hover:bg-[#F8FAFC]",
            )}
          >
            <div className="flex items-center justify-between">
              <StepBadge
                step={s.step}
                state={state}
                className={state === "active" ? "bg-white text-[#5B5CE2] shadow-none" : undefined}
              />
              <Icon
                className={cn(
                  "h-3.5 w-3.5",
                  state === "active"
                    ? "text-white"
                    : state === "done"
                      ? "text-emerald-600"
                      : state === "blocked"
                        ? "text-rose-600"
                        : "text-[#98A2B3]",
                )}
                aria-hidden="true"
              />
            </div>
            <div>
              <h3
                className={cn(
                  "font-head text-[13px] font-bold",
                  state === "active" ? "text-white" : state === "todo" ? "text-[#475467]" : "text-[#101828]",
                )}
              >
                {s.title}
              </h3>
              <p className={cn("mt-0.5 text-[11px] font-medium leading-snug", state === "active" ? "text-white/85" : "text-[#475467]")}>
                {state === "done" ? `✓ ${s.doneLabel}` : state === "blocked" ? `⚠ ${FAILED_LABEL[s.step] ?? "Blocked"}` : s.desc}
              </p>
            </div>
            <span
              className={cn(
                "mt-auto inline-flex items-center gap-1 text-[11px] font-bold",
                state === "active"
                  ? "text-white"
                  : state === "done"
                    ? "text-emerald-700"
                    : state === "blocked"
                      ? "text-rose-700"
                      : "text-[#667085]",
              )}
            >
              {state === "done" ? "Review" : state === "active" ? "Start now" : state === "blocked" ? "Investigate" : "Open"}
              <ArrowRight className="h-3 w-3 transition-transform motion-safe:duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
