"use client";

import { useState } from "react";
import { ArrowRight, Play, ShieldCheck, Sparkles, Cpu, Layers, CheckCircle2, RefreshCw } from "lucide-react";

interface HeroSectionProps {
  onOpenSandbox: () => void;
}

const HERO_STEPS = [
  { label: "1. Query Rewriter", detail: "Query clarified" },
  { label: "2. Hybrid Search", detail: "Dense + BM25 fused" },
  { label: "3. Context Compressor", detail: "Trimmed to token budget" },
  { label: "4. Evaluator Agent", detail: "Unified Score computed" },
];

export function HeroSection({ onOpenSandbox }: HeroSectionProps) {
  const [heroQuery, setHeroQuery] = useState("How does multi-head attention work in the Transformer?");
  const [simulating, setSimulating] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const handleQuickRun = () => {
    setSimulating(true);
    setActiveStep(1);
    setTimeout(() => setActiveStep(2), 500);
    setTimeout(() => setActiveStep(3), 1000);
    setTimeout(() => setActiveStep(4), 1500);
    setTimeout(() => setSimulating(false), 2000);
  };

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-light-mesh">
      <div className="absolute inset-0 bg-grid-light opacity-60 pointer-events-none" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-tr from-blue-300/30 via-indigo-300/20 to-purple-300/30 blur-3xl rounded-full pointer-events-none -z-10 animate-float-glow" />
      <div className="absolute top-1/3 -left-32 w-96 h-96 bg-sky-200/40 blur-3xl rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -right-32 w-96 h-96 bg-purple-200/40 blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-indigo-200/80 shadow-sm text-xs font-semibold text-slate-800 backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-ping" />
            <span className="text-indigo-600 font-bold">AutoRAG Architect</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-600">Autonomous 9-Agent RAG Platform</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-500 ml-1" />
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Build Self-Improving <br />
            <span className="text-gradient-brand">Enterprise RAG Pipelines</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 font-medium max-w-3xl mx-auto leading-relaxed">
            A closed-loop platform that builds, evaluates, observes, diagnoses, improves, and deploys
            Retrieval-Augmented Generation pipelines — governed end-to-end by a non-bypassable Unified
            Score deployment gate.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a
              href="#pricing"
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl shadow-md hover:shadow-indigo-500/20 transition-all group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

            <button
              onClick={onOpenSandbox}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl shadow-sm transition-all hover:border-indigo-300"
            >
              <Play className="w-4 h-4 text-indigo-600 fill-indigo-600" />
              <span>See a Pipeline Run</span>
            </button>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>PII masked before every LLM call</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-indigo-600" />
              <span>Gemini Flash 3.5 → KiMi K2.6 failover</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Supabase pgvector</span>
            </div>
          </div>
        </div>

        {/* Embedded illustrative pipeline preview */}
        <div className="mt-12 max-w-5xl mx-auto">
          <div className="glass-panel-light rounded-2xl p-4 sm:p-6 shadow-xl border border-slate-200/90 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs font-mono font-semibold text-slate-500 ml-2">
                  autorag :: illustrative preview
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200/60">
                <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                <span>9-Agent Loop</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    className="w-full px-4 py-3 bg-white text-slate-900 text-sm font-medium border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
                    placeholder="Enter a query..."
                  />
                </div>
                <button
                  onClick={handleQuickRun}
                  disabled={simulating}
                  className="px-5 py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
                >
                  {simulating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Run Pipeline</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {HERO_STEPS.map((st, idx) => {
                  const isActive = activeStep >= idx + 1 || !simulating;
                  return (
                    <div
                      key={st.label}
                      className={`p-3 rounded-xl border transition-all text-left ${
                        isActive ? "bg-white border-indigo-200 shadow-sm" : "bg-slate-50/60 border-slate-200/60 opacity-60"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-800">{st.label}</span>
                        {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      </div>
                      <p className="text-[11px] text-slate-500 font-mono font-medium">{st.detail}</p>
                    </div>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold text-[10px]">ILLUSTRATIVE</span>
                  <span className="text-slate-300 truncate max-w-md">
                    A real run also shows page-level citations and a live Unified Score.
                  </span>
                </div>
                <button onClick={onOpenSandbox} className="text-xs text-indigo-400 hover:text-indigo-300 font-bold underline shrink-0">
                  See Full Walkthrough &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
