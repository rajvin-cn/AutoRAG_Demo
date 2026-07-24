"use client";

import { Cpu, Server, Layout, BarChart, Layers, ShieldCheck } from "lucide-react";

const STATS = [
  { label: "Autonomous Agents", value: "9", icon: Cpu, iconColor: "text-indigo-600", desc: "LangGraph-orchestrated agent loop" },
  { label: "Live REST Endpoints", value: "46", icon: Server, iconColor: "text-blue-600", desc: "FastAPI, versioned /api/v1" },
  { label: "Retrieval Stages", value: "4", icon: Layers, iconColor: "text-amber-600", desc: "Dense + BM25, rerank, HyDE" },
  { label: "Failure Types Diagnosed", value: "6", icon: BarChart, iconColor: "text-emerald-600", desc: "F-01 through F-06" },
  { label: "Chunking Strategies", value: "3", icon: Layout, iconColor: "text-purple-600", desc: "Semantic, hierarchical, late" },
  { label: "Auto-Deploy Threshold", value: "0.85", icon: ShieldCheck, iconColor: "text-teal-600", desc: "Unified Score gate" },
];

export function StatsSection() {
  return (
    <section className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {STATS.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.label}
                className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-indigo-300 transition-all text-center flex flex-col items-center justify-center space-y-2 group shadow-sm hover:shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <Icon className={`w-5 h-5 ${st.iconColor}`} />
                </div>
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono tracking-tight group-hover:text-indigo-600 transition-colors">
                  {st.value}
                </span>
                <span className="text-xs font-bold text-slate-800 line-clamp-1">{st.label}</span>
                <span className="text-[11px] text-slate-500 font-medium line-clamp-1">{st.desc}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
