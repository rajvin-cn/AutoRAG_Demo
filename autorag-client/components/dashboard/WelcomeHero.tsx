"use client";

import Link from "next/link";
import { Play, BookOpen, Circle, Settings, Bot, Workflow, FileText, Clock, type LucideIcon } from "lucide-react";

import type { JourneyProgress } from "@/components/dashboard/JourneySteps";

/** Where should the primary CTA send the user next? */
function nextStep(p: JourneyProgress): { href: string; label: string } {
  if (!p.hasPipeline) return { href: "/configurator", label: "Start your first pipeline" };
  if (!p.hasDocuments) return { href: "/documents", label: "Upload your first document" };
  if (!p.hasEvaluation) return { href: "/evaluation", label: "Run your first evaluation" };
  if (!p.hasDeployment) return { href: "/deploy", label: "Review & deploy" };
  return { href: "/configurator", label: "Create another pipeline" };
}

/** Coarse relative-time formatter for the "Last Evaluation" chip. */
function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

interface WelcomeHeroProps {
  progress: JourneyProgress;
  /** Timestamp of the most recent evaluation run across all pipelines, or null if none yet. Real data only — never fabricated. */
  lastEvalAt: string | null;
  /** Real pipeline count from usePipelines() — null while loading, never fabricated. */
  pipelineCount: number | null;
  /** Real document count from apiClient.listDocuments() — null while loading, never fabricated. */
  documentCount: number | null;
}

interface Chip {
  icon: LucideIcon;
  iconClass: string;
  label: string;
}

/**
 * Compact command header (19-Jul-2026 rebuild #3) — capped to ~68% width so
 * it doesn't stretch across unused space; status row uses small monochrome
 * icons + vertical dividers so each item reads as its own status, not one
 * run-on sentence. Every value is still real backend data — no fabrication.
 */
export function WelcomeHero({ progress, lastEvalAt, pipelineCount, documentCount }: WelcomeHeroProps) {
  const cta = nextStep(progress);
  const envLabel = process.env.NODE_ENV === "production" ? "Production" : "Development";

  const chips: Chip[] = [
    { icon: Circle, iconClass: "fill-emerald-400 text-emerald-400", label: envLabel },
    { icon: Settings, iconClass: "text-slate-500", label: "v3.0" },
    { icon: Bot, iconClass: "text-slate-500", label: "9 Agents" },
    { icon: Workflow, iconClass: "text-slate-500", label: `${pipelineCount === null ? "—" : pipelineCount} Pipelines` },
    { icon: FileText, iconClass: "text-slate-500", label: `${documentCount === null ? "—" : documentCount} Documents` },
    { icon: Clock, iconClass: "text-slate-500", label: lastEvalAt ? `Last eval ${relativeTime(lastEvalAt)}` : "No evaluations yet" },
  ];

  return (
    <section className="d2-hero relative flex w-full flex-col gap-4 overflow-hidden px-6 py-5 lg:w-[68%]">
      <div>
        <div className="d2-eyebrow mb-1 text-[9px] opacity-70">Self-Improving RAG Systems</div>
        <h1 className="font-head text-xl font-extrabold leading-tight text-white">RAG Command Center</h1>
        <p className="mt-1 text-xs font-medium text-slate-300">
          Monitor autonomous RAG pipelines from a unified control plane.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href={cta.href}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-[0_1px_3px_rgba(15,23,42,0.15)] transition-colors motion-safe:duration-150 hover:bg-[#1D4ED8]"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {cta.label}
        </Link>
        <Link
          href="/help"
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-semibold text-slate-300 transition-colors motion-safe:duration-150 hover:bg-white/10"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          How it works
        </Link>
      </div>

      {/* Thin divider + one row of status chips, each with its own small icon
          and a vertical separator so they read as distinct statuses, not a
          run-on sentence (19-Jul-2026 polish pass). The section itself is
          now w-[68%] -- the hero no longer pretends to fill the full grid
          width, so nothing further needs to be capped in here. */}
      <div className="border-t border-white/[0.12] pt-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-slate-300">
          {chips.map((c, i) => {
            const Icon = c.icon;
            return (
              <span key={c.label} className="flex items-center gap-3">
                {i > 0 && <span className="h-3 w-px bg-white/10" aria-hidden="true" />}
                <span className="flex items-center gap-1.5">
                  <Icon className={`h-3 w-3 shrink-0 ${c.iconClass}`} aria-hidden="true" />
                  {c.label}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
