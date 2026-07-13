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

/** Friendly welcome hero — one clear message, one primary action. */
export function WelcomeHero({ progress }: { progress: JourneyProgress }) {
  const cta = nextStep(progress);
  const isNew = !progress.hasPipeline;

  return (
    <section className="d2-hero relative flex flex-wrap items-center justify-between gap-4 overflow-hidden px-6 py-4">
      <div className="relative z-10 min-w-0">
        <div className="d2-eyebrow mb-1">Self-Improving RAG Systems</div>
        <h1 className="font-head text-xl font-extrabold leading-tight text-[#101828]">RAG Command Center</h1>
        <p className="mt-1 max-w-xl text-xs font-medium leading-relaxed text-[#475467]">
          {isNew
            ? "Build a production-grade RAG pipeline in 4 guided steps — upload a document, and nine autonomous agents handle parsing, evaluation and deployment for you."
            : "Monitor quality, autonomous execution, human approvals, and continuous improvement from one intelligent control plane."}
        </p>
      </div>
      <div className="relative z-10 flex shrink-0 flex-wrap items-center gap-2.5">
        <Link
          href={cta.href}
          className="inline-flex items-center gap-2 rounded-lg bg-[#5B5CE2] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors motion-safe:duration-150 hover:bg-[#4749C7]"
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
