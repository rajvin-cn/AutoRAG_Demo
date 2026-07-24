"use client";

import { FEATURES_DATA } from "@/lib/marketing-data";
import { Layers, Cpu, ShieldCheck, Activity, GitCommit, Lock, CheckCircle2, ArrowUpRight, Zap } from "lucide-react";

const featureIconMap: Record<string, React.ReactNode> = {
  Layers: <Layers className="w-6 h-6 text-blue-600" />,
  Cpu: <Cpu className="w-6 h-6 text-indigo-600" />,
  ShieldCheck: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
  Activity: <Activity className="w-6 h-6 text-amber-600" />,
  GitCommit: <GitCommit className="w-6 h-6 text-purple-600" />,
  Lock: <Lock className="w-6 h-6 text-rose-600" />,
};

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700">
            <Zap className="w-3.5 h-3.5" />
            <span>Production-Grade Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Built for Reliability, <br />
            <span className="text-gradient-primary">Not Just Demos</span>
          </h2>
          <p className="text-slate-600 font-medium text-base sm:text-lg">
            From 4-stage hybrid retrieval to a non-bypassable evaluation gate, AutoRAG is engineered around
            one rule: nothing reaches production without proving it&apos;s grounded.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES_DATA.map((feat) => (
            <div
              key={feat.id}
              className="glass-panel-interactive rounded-2xl p-7 flex flex-col justify-between border border-slate-200/90 hover:border-indigo-300 transition-all bg-white shadow-sm group"
            >
              <div>
                {/* Icon & Category Header */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-200/80 shadow-sm group-hover:scale-105 transition-transform">
                    {featureIconMap[feat.icon]}
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 uppercase tracking-wider">
                    {feat.category}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
                  {feat.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed font-medium mb-6">{feat.description}</p>

                {/* Highlights list */}
                <div className="space-y-2 mb-6">
                  {feat.highlights.map((hl) => (
                    <div key={hl} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Metric Card Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
                    {feat.metricLabel}
                  </span>
                  <span className="text-lg font-extrabold text-indigo-600 font-mono">{feat.metricValue}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
