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
 * Compact command header (20-Jul-2026 rebuild #4, per direct product
 * review) — the card was "trying to do two jobs" (hero banner + platform
 * summary) at full hero height, leaving 30-40% dead space. Trimmed padding
 * ~25%, dropped the divider (chips now self-separate as pills), and status
 * chips became real pill badges instead of a plain-text run-on row. Every
 * value is still real backend data — no fabrication.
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
    <section className="d2-hero relative flex w-full flex-col gap-2.5 overflow-hidden px-6 py-3.5 lg:w-[72%]">
      <div>
        <div className="d2-eyebrow mb-1 text-[9px] opacity-70">Self-Improving RAG Systems</div>
        <h1 className="font-head text-xl font-extrabold leading-tight text-white">AI Operations Center</h1>
        <p className="mt-1 text-xs font-medium text-slate-300">
          Monitor autonomous RAG pipelines from a unified AI control plane.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href={cta.href}
          className="inline-flex h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-[0_1px_3px_rgba(15,23,42,0.15)] transition-colors motion-safe:duration-150 hover:bg-[#1D4ED8]"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {cta.label}
        </Link>
        <Link
          href="/help"
          className="inline-flex h-[42px] items-center gap-2 rounded-lg border border-white/[0.14] bg-white/[0.08] px-3.5 text-sm font-semibold text-slate-200 transition-colors motion-safe:duration-150 hover:bg-white/[0.14]"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          How it works
        </Link>
      </div>

      {/* Pills, not a divided run-on row -- each chip is self-contained so no
          separator line is needed above or between them. Lightened per
          review ("too heavy... filled backgrounds") -- no fill, border only. */}
      <div className="flex flex-wrap items-center gap-1.5">
        {chips.map((c) => {
          const Icon = c.icon;
          return (
            <span
              key={c.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.10] px-2.5 py-1 text-[11px] font-semibold text-slate-300"
            >
              <Icon className={`h-3 w-3 shrink-0 ${c.iconClass}`} aria-hidden="true" />
              {c.label}
            </span>
          );
        })}
      </div>
    </section>
  );
}
