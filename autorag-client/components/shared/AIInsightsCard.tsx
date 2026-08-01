"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, FileText, Search, Sparkles, ArrowRight, Check, AlertTriangle, Clock, ShieldCheck } from "lucide-react";

import type { AIInsightsProvider, AIInsightStatus } from "@/lib/ai-insights";

interface AIInsightsCardProps {
  provider: AIInsightsProvider;
  /** Which existing modules' data this page's insight was derived from, for
   * the footer disclosure (e.g. ["Evaluation", "Observer", "Diagnoser"]). */
  sources: string[];
}

const STATUS_CHIP: Record<AIInsightStatus, { label: string; className: string; dotClassName: string }> = {
  healthy: { label: "Healthy", className: "border-emerald-400/30 bg-emerald-500/10 text-emerald-600", dotClassName: "bg-emerald-500" },
  warning: { label: "Needs Attention", className: "border-amber-400/30 bg-amber-500/10 text-amber-700", dotClassName: "bg-amber-500" },
  critical: { label: "Action Required", className: "border-rose-400/30 bg-rose-500/10 text-rose-600", dotClassName: "bg-rose-500" },
  info: { label: "Informational", className: "border-sky-400/30 bg-sky-500/10 text-sky-600", dotClassName: "bg-sky-500" },
};

/**
 * Shared "💡 AI Insights" panel (v4.0, 01-Aug-2026) -- always placed at the
 * bottom of a page, after its charts/tables/metrics (users see the data
 * first, then the interpretation). Renders whatever `provider.getInsights()`
 * returns; has no opinion on whether that came from rules or a model (see
 * lib/ai-insights.ts) -- the "No LLM used, 100% deterministic" footer line is
 * a v4-specific disclosure that would change (to an "Explain with AI" action)
 * if a v5 LLM-backed provider is ever plugged in, per VERSION_5_ROADMAP.md
 * item 25 -- the card and its props stay the same either way.
 *
 * Deliberately used only where the underlying data already aggregates
 * enough signal for a summary to add value (Observer, Diagnoser, Improver,
 * Evaluation Results, Deploy, Retrieval Explorer, Audit Logs, and growing).
 */
export function AIInsightsCard({ provider, sources }: AIInsightsCardProps) {
  const [expanded, setExpanded] = useState(true);
  const insight = provider.getInsights();
  const status = insight?.status ?? "info";

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_32px_-10px_rgba(15,23,42,0.14)]">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-start justify-between gap-3 px-5 py-4 text-left"
      >
        <div>
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 ring-1 ring-inset ring-amber-400/20"
              aria-hidden="true"
            >
              💡
            </span>
            <span className="text-sm font-bold text-foreground">AI Insights</span>
            <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-700">
              Beta
            </span>
          </div>
          {expanded && (
            <p className="mt-1.5 pl-11 text-xs text-text-3">
              Intelligent summary and recommendations based on current page data.
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${STATUS_CHIP[status].className}`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${STATUS_CHIP[status].dotClassName}`} />
            {STATUS_CHIP[status].label}
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-text-3" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-text-3" aria-hidden="true" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="space-y-3 px-5 pb-5">
          {!insight ? (
            <p className="rounded-lg border border-border bg-accent/5 px-4 py-3 text-xs text-text-3">
              No AI insights available. Current data does not indicate any issues or recommendations.
            </p>
          ) : (
            <>
              <Row icon={FileText} iconClassName="bg-sky-500/10 text-sky-600" label="Summary">
                <p className="text-sm text-foreground">{insight.summary}</p>
              </Row>

              {insight.findings.length > 0 && (
                <Row
                  icon={Search}
                  iconClassName="bg-emerald-500/10 text-emerald-600"
                  label="Key Findings"
                  countLabel={`${insight.findings.length} finding${insight.findings.length === 1 ? "" : "s"}`}
                >
                  <ul className="space-y-1.5">
                    {insight.findings.map((f) => (
                      <li key={f.text} className="flex items-start gap-2 text-xs text-text-2">
                        {f.tone === "positive" ? (
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                        )}
                        {f.text}
                      </li>
                    ))}
                  </ul>
                </Row>
              )}

              {insight.recommendations.length > 0 && (
                <Row
                  icon={Sparkles}
                  iconClassName="bg-violet-500/10 text-violet-600"
                  label="Recommendations"
                  countLabel={`${insight.recommendations.length} recommendation${insight.recommendations.length === 1 ? "" : "s"}`}
                >
                  <ul className="space-y-1.5">
                    {insight.recommendations.map((r) => (
                      <li key={r} className="text-xs text-text-2">
                        • {r}
                      </li>
                    ))}
                  </ul>
                </Row>
              )}

              {insight.nextAction && (
                <Row icon={ArrowRight} iconClassName="bg-sky-500/10 text-sky-600" label="Next Best Action">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {insight.nextAction.description && (
                      <p className="text-xs text-text-2">{insight.nextAction.description}</p>
                    )}
                    <Link
                      href={insight.nextAction.href}
                      className="next-action-glow ml-auto inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent-light"
                    >
                      {insight.nextAction.label}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </Row>
              )}
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[10px] text-text-3">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              Derived from: {sources.join(" · ")}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-700"
              title="Every finding above is computed from real, already-loaded page data using fixed rules — never a model call, never invented."
            >
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              No LLM used — 100% deterministic
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({
  icon: Icon,
  iconClassName,
  label,
  countLabel,
  children,
}: {
  icon: typeof FileText;
  iconClassName: string;
  label: string;
  countLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-accent/5 p-3.5">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className={`flex h-7 w-7 items-center justify-center rounded-lg ring-1 ring-inset ring-current/15 ${iconClassName}`}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-xs font-bold text-foreground">{label}</span>
        </div>
        {countLabel && (
          <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-text-3">{countLabel}</span>
        )}
      </div>
      <div className="pl-9">{children}</div>
    </div>
  );
}
