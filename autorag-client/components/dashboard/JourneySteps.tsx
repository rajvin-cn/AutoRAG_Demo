"use client";

import Link from "next/link";
import { Wand2, FileText, Gauge, Rocket, ArrowRight, Check, type LucideIcon } from "lucide-react";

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

type StepState = "done" | "active" | "pending" | "blocked" | "todo";

function stateFor(step: number, p: JourneyProgress): StepState {
  const done = [p.hasPipeline, p.hasDocuments, p.hasEvaluation, p.hasDeployment];
  if (done[step - 1]) return "done";
  // Step 3 only: a real run exists and genuinely failed/was blocked before
  // scoring -- distinct from "not started yet" (13-Jul-2026 fix).
  if (step === 3 && p.hasBlockedEvaluation) return "blocked";
  const firstIncomplete = done.findIndex((d) => !d) + 1;
  if (step !== firstIncomplete) return "todo";
  // Step 4 (Approve & Deploy) gets its own "pending" state, purple accent,
  // when it's the current step -- action genuinely requires human approval
  // (19-Jul-2026 review: "purple only when action is required," not a
  // permanent color for the whole step regardless of state).
  return step === 4 ? "pending" : "active";
}

const FAILED_LABEL: Record<number, string> = {
  3: "Evaluation blocked",
};

/* Accent-tinted palette on a shared KPI-tile base tone (19-Jul-2026 review
 * pass): each non-neutral state gets a genuine ~5% status-color background
 * tint layered over the base, not just a colored border -- "completed
 * cards ... 5% blue tint or 5% green tint depending on status." "pending"
 * (purple) is reserved for the Approve & Deploy step specifically when it's
 * current -- action genuinely requires human approval, not a permanent
 * step color. */
const CARD_STATE_CLASSES: Record<StepState, string> = {
  // Each non-neutral tone is the #182235 base pre-blended with ~5% of its
  // status color (Tailwind's bg-* utilities all set background-color, so
  // two of them can't actually layer -- computed as a single hex instead).
  done:    "bg-[#182A39] border-emerald-500/25 hover:border-emerald-500/40",
  active:  "bg-[#1A273F] border-blue-500/40 shadow-[0_0_0_1px_rgba(59,130,246,0.15)] hover:border-blue-500/55",
  pending: "bg-[#1E253F] border-violet-500/40 shadow-[0_0_0_1px_rgba(139,92,246,0.15)] hover:border-violet-500/55",
  blocked: "bg-[#232337] border-rose-500/30 hover:border-rose-500/45",
  todo:    "bg-[#182235] border-white/10 hover:border-white/20",
};

const BADGE_STATE_CLASSES: Record<StepState, string> = {
  done: "bg-emerald-500/15 text-emerald-400 ring-1 ring-inset ring-emerald-500/25",
  active: "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30",
  pending: "bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-500/30",
  blocked: "bg-rose-500/15 text-rose-400 ring-1 ring-inset ring-rose-500/25",
  todo: "bg-white/[0.06] text-slate-400 ring-1 ring-inset ring-white/10",
};

const ICON_STATE_CLASSES: Record<StepState, string> = {
  done: "text-emerald-400",
  active: "text-blue-400",
  pending: "text-violet-400",
  blocked: "text-rose-400",
  todo: "text-slate-500",
};

const LABEL_STATE_CLASSES: Record<StepState, string> = {
  done: "text-emerald-400",
  active: "text-blue-400",
  pending: "text-violet-400",
  blocked: "text-rose-400",
  todo: "text-slate-500",
};

/** Compact guided 4-step journey — every card shows live completion state,
 * connected by a thin progress line to read as one workflow, not four
 * separate feature cards (18-Jul-2026 review pass). */
export function JourneySteps({ progress }: { progress: JourneyProgress }) {
  const states = STEPS.map((s) => stateFor(s.step, progress));

  return (
    <div className="relative">
      {/* Connecting progress line — fills as steps complete, sits behind badges */}
      <div className="pointer-events-none absolute left-0 right-0 top-[27px] hidden h-px bg-white/10 sm:block" aria-hidden="true">
        <div
          className="h-full bg-emerald-500/50 transition-all duration-500"
          style={{ width: `${(states.filter((s) => s === "done").length / (STEPS.length - 1)) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((s, i) => {
          const state = states[i];
          const Icon = s.icon;
          return (
            <Link
              key={s.step}
              href={s.href}
              className={cn(
                "group relative flex flex-col gap-2 rounded-xl border p-3.5 transition-all motion-safe:duration-200",
                CARD_STATE_CLASSES[state],
              )}
            >
              <div className="flex items-center justify-between">
                <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold", BADGE_STATE_CLASSES[state])}>
                  {state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : s.step}
                </span>
                <Icon className={cn("h-3.5 w-3.5", ICON_STATE_CLASSES[state])} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-head text-[13px] font-bold text-white">
                  {s.title}
                </h3>
                <p className="mt-0.5 text-[11px] font-medium leading-snug text-slate-400">
                  {state === "done" ? `✓ ${s.doneLabel}` : state === "blocked" ? `⚠ ${FAILED_LABEL[s.step] ?? "Blocked"}` : s.desc}
                </p>
              </div>
              <span className={cn("mt-auto inline-flex items-center gap-1 text-[11px] font-bold", LABEL_STATE_CLASSES[state])}>
                {state === "done" ? "Review" : state === "pending" ? "Review & Approve" : state === "active" ? "Start now" : state === "blocked" ? "Investigate" : "Open"}
                <ArrowRight className="h-3 w-3 transition-transform motion-safe:duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
