"use client";

import Link from "next/link";
import { Play, BookOpen } from "lucide-react";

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
}

/** Friendly welcome hero — clear message + real platform state, one primary action. */
export function WelcomeHero({ progress, lastEvalAt }: WelcomeHeroProps) {
  const cta = nextStep(progress);
  const isNew = !progress.hasPipeline;
  // NODE_ENV is Next.js's real runtime mode, not a fabricated label -- coarse
  // (dev/prod) but honest to what's actually running.
  const envLabel = process.env.NODE_ENV === "production" ? "Production" : "Development";

  const stats: Array<{ label: string; value: string }> = [
    { label: "Environment", value: envLabel },
    { label: "Version", value: "v3.0" },
    { label: "Agents", value: "9 Autonomous" },
    { label: "Last Evaluation", value: lastEvalAt ? relativeTime(lastEvalAt) : "—" },
  ];

  return (
    <section className="d2-hero relative flex flex-col gap-4 overflow-hidden px-6 py-4">
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="d2-eyebrow mb-1 text-[9px] opacity-70">Self-Improving RAG Systems</div>
          <h1 className="font-head text-xl font-extrabold leading-tight text-[#0F172A]">RAG Command Center</h1>
          <p className="mt-1 max-w-xl text-xs font-medium leading-relaxed text-[#475569]">
            {isNew
              ? "Build a production-grade RAG pipeline in 4 guided steps — upload a document, and nine autonomous agents handle parsing, evaluation and deployment for you."
              : "Monitor quality, autonomous execution, human approvals, and continuous improvement from one intelligent control plane."}
          </p>
        </div>

        {/* Real platform state -- replaces the previously-empty right side. */}
        <dl className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="min-w-[92px]">
              <dt className="text-[9px] font-bold uppercase tracking-wider text-[#94A3B8]">{s.label}</dt>
              <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#0F172A]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-2.5">
        <Link
          href={cta.href}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-[0_1px_3px_rgba(15,23,42,0.15)] transition-colors motion-safe:duration-150 hover:bg-[#1D4ED8]"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {cta.label}
        </Link>
        <Link
          href="/help"
          className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-semibold text-[#344054] transition-colors motion-safe:duration-150 hover:bg-[#F3F6FA]"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          How it works
        </Link>
      </div>
    </section>
  );
}
