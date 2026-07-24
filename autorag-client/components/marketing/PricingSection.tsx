"use client";

import { PRICING_PLANS } from "@/lib/marketing-data";
import { CheckCircle2, Sparkles, ArrowRight } from "lucide-react";

interface PricingSectionProps {
  onOpenContact: () => void;
}

export function PricingSection({ onOpenContact }: PricingSectionProps) {
  return (
    <section id="pricing" className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Open Source, With a Path to Managed
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Start Free, <span className="text-gradient-primary">Scale When You&apos;re Ready</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-medium mb-2">
            The full 9-agent platform is open source and self-hostable today. Managed and dedicated-support
            tiers are in early access.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`p-8 rounded-3xl transition-all duration-300 flex flex-col justify-between relative ${
                plan.popular
                  ? "bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl border-2 border-indigo-500 scale-105 z-10"
                  : "bg-white text-slate-900 border border-slate-200 shadow-lg"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-900 text-xs font-black uppercase tracking-wider shadow-md">
                  Early Access
                </div>
              )}

              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider mb-2 text-indigo-400">
                  {plan.targetAudience}
                </div>
                <h3 className="text-2xl font-black mb-2">{plan.name}</h3>
                <p className={`text-xs font-medium mb-6 ${plan.popular ? "text-slate-300" : "text-slate-500"}`}>
                  {plan.tagline}
                </p>

                <div className="mb-6 pb-6 border-b border-slate-200/20">
                  <span className="text-2xl font-black">{plan.priceLabel}</span>
                </div>

                <div className="space-y-3 mb-8">
                  {plan.features.map((feat) => (
                    <div key={feat} className="flex items-center gap-2.5 text-xs font-semibold">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${plan.popular ? "text-emerald-400" : "text-emerald-600"}`} />
                      <span className={plan.popular ? "text-slate-200" : "text-slate-700"}>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {plan.id === "open-source" ? (
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3.5 px-6 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md bg-slate-900 text-white hover:bg-slate-800"
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  onClick={onOpenContact}
                  className={`w-full py-3.5 px-6 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                    plan.popular
                      ? "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white hover:opacity-95 shadow-indigo-500/30"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
