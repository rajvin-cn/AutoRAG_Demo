"use client";

import { useState } from "react";
import { CheckCircle2, Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  tagline: string;
  targetAudience: string;
  priceMonthly: string;
  priceAnnually: string;
  popular?: boolean;
  ctaText: string;
  features: string[];
}

const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For individual engineers evaluating AutoRAG",
    targetAudience: "Indie / Researcher",
    priceMonthly: "Free",
    priceAnnually: "Free",
    ctaText: "Start Free",
    features: ["Full 9-agent LangGraph loop", "Self-hosted (Docker Compose)", "Community support"],
  },
  {
    id: "professional",
    name: "Professional",
    tagline: "For a single production pipeline",
    targetAudience: "Solo builder",
    priceMonthly: "₹4,999",
    priceAnnually: "₹47,999",
    ctaText: "Get Started",
    features: ["Everything in Starter", "Apply Improvement / Optimizer", "Email support"],
  },
  {
    id: "team",
    name: "Team",
    tagline: "For teams running AutoRAG in production",
    targetAudience: "Growing team",
    priceMonthly: "₹14,999",
    priceAnnually: "₹1,43,999",
    popular: true,
    ctaText: "Get Started",
    features: ["Everything in Professional", "Managed updates", "SSO + RBAC", "Priority support"],
  },
  {
    id: "business",
    name: "Business",
    tagline: "For multi-team, multi-tenant deployments",
    targetAudience: "Scaling org",
    priceMonthly: "₹49,999",
    priceAnnually: "₹4,79,999",
    ctaText: "Get Started",
    features: ["Everything in Team", "Multi-tenant isolation", "Dedicated onboarding", "SLA-backed support"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Fully managed, dedicated infrastructure",
    targetAudience: "Enterprise",
    priceMonthly: "Custom",
    priceAnnually: "Custom",
    ctaText: "Talk to the Team",
    features: ["Everything in Business", "Fully managed ECS Fargate hosting", "VPC air-gap option", "Custom MSA"],
  },
];

interface PricingSectionProps {
  onOpenSandbox: () => void;
}

export function PricingSection({ onOpenSandbox }: PricingSectionProps) {
  const [annualBilling, setAnnualBilling] = useState(true);

  const getMonthlyEquivalent = (planId: string) => {
    switch (planId) {
      case "professional":
        return "₹3,999";
      case "team":
        return "₹11,999";
      case "business":
        return "₹39,999";
      default:
        return null;
    }
  };

  return (
    <section id="pricing" className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" /> Predictable Enterprise Pricing (INR)
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Scale Your RAG Stack <span className="text-gradient-primary">Without Hidden Fees</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-medium mb-8">
            Transparent SaaS plans for individual AI engineers, growing squads, and private cloud deployments.
          </p>

          <div className="inline-flex items-center gap-3 bg-slate-100 p-1.5 rounded-full border border-slate-200 shadow-inner">
            <button
              onClick={() => setAnnualBilling(false)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                !annualBilling ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setAnnualBilling(true)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                annualBilling ? "bg-orange-500 text-white shadow-md" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>Annual Billing</span>
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black uppercase">
                20% OFF
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 items-stretch">
          {PLANS.map((plan) => {
            const price = annualBilling ? plan.priceAnnually : plan.priceMonthly;
            const periodLabel = price === "Free" || price === "Custom" ? "" : annualBilling ? "/ year" : "/ month";
            const perMonthEquivalent = annualBilling ? getMonthlyEquivalent(plan.id) : null;

            return (
              <div
                key={plan.id}
                className={`p-6 rounded-3xl transition-all duration-300 flex flex-col justify-between relative hover:-translate-y-1 ${
                  plan.popular
                    ? "bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl border-2 border-orange-500 scale-105 z-10"
                    : "bg-white text-slate-900 border border-slate-200/90 shadow-md hover:shadow-xl"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-black uppercase tracking-wider shadow-md whitespace-nowrap">
                    Most Popular
                  </div>
                )}

                <div>
                  <div className={`text-[10px] font-black uppercase tracking-wider mb-2 ${plan.popular ? "text-orange-400" : "text-slate-400"}`}>
                    {plan.targetAudience}
                  </div>
                  <h3 className="text-xl font-black mb-1">{plan.name}</h3>
                  <p className={`text-[11px] font-medium mb-4 min-h-[32px] ${plan.popular ? "text-slate-300" : "text-slate-500"}`}>
                    {plan.tagline}
                  </p>

                  <div className="mb-5 pb-5 border-b border-slate-200/20">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black tracking-tight">{price}</span>
                      {periodLabel && (
                        <span className={`text-[11px] font-medium ${plan.popular ? "text-slate-400" : "text-slate-500"}`}>
                          {periodLabel}
                        </span>
                      )}
                    </div>

                    {perMonthEquivalent && (
                      <div className={`text-[10px] font-bold mt-1.5 ${plan.popular ? "text-amber-300" : "text-orange-600"}`}>
                        Equiv. to {perMonthEquivalent} / month
                      </div>
                    )}
                    {!annualBilling && price !== "Free" && price !== "Custom" && (
                      <div className={`text-[10px] font-medium mt-1.5 ${plan.popular ? "text-slate-400" : "text-slate-500"}`}>
                        Billed monthly, cancel anytime
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 mb-6">
                    {plan.features.map((feat) => (
                      <div key={feat} className="flex items-start gap-2 text-[11px] font-semibold leading-tight">
                        <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${plan.popular ? "text-orange-400" : "text-emerald-600"}`} />
                        <span className={plan.popular ? "text-slate-200" : "text-slate-700"}>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={onOpenSandbox}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                    plan.popular
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:opacity-95 shadow-orange-500/30"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-16 p-6 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            <span>All paid plans include SOC2-ready compliance documentation, encrypted vector data at rest, and a 99.9% uptime SLA guarantee.</span>
          </div>
          <button
            onClick={onOpenSandbox}
            className="shrink-0 px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 font-bold hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Request Custom MSA
          </button>
        </div>
      </div>
    </section>
  );
}
