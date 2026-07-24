"use client";

import { useState } from "react";
import { WORKFLOW_STAGES } from "@/lib/marketing-data";
import {
  Database,
  Search,
  Sliders,
  CheckCircle2,
  Send,
  Activity,
  RefreshCw,
  ArrowRight,
  Eye,
  Stethoscope,
  TrendingUp,
  Cpu,
} from "lucide-react";

const stepIconMap: Record<string, React.ReactNode> = {
  Database: <Database className="w-5 h-5 text-blue-600" />,
  Search: <Search className="w-5 h-5 text-purple-600" />,
  Sliders: <Sliders className="w-5 h-5 text-indigo-600" />,
  CheckCircle2: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
  Send: <Send className="w-5 h-5 text-orange-600" />,
  Activity: <Activity className="w-5 h-5 text-teal-600" />,
};

const LOOP_AGENTS = [
  { name: "Observer", role: "Watches production latency, cost & quality trend", icon: <Eye className="w-5 h-5 text-blue-600" /> },
  { name: "Diagnoser", role: "Classifies failures into 6 root-cause types (F-01–F-06)", icon: <Stethoscope className="w-5 h-5 text-purple-600" /> },
  { name: "Improver", role: "Generates a candidate config targeting a higher Unified Score", icon: <TrendingUp className="w-5 h-5 text-emerald-600" /> },
  { name: "Deployer", role: "Blue/Green canary promotion or rollback", icon: <RefreshCw className="w-5 h-5 text-orange-600" /> },
];

export function ArchitectureSection() {
  const [activeStepId, setActiveStepId] = useState<string>("retrieval");

  const selectedStep = WORKFLOW_STAGES.find((s) => s.id === activeStepId) ?? WORKFLOW_STAGES[1];

  return (
    <section id="architecture" className="py-24 bg-light-mesh relative overflow-hidden border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-indigo-600 shadow-sm">
            <Cpu className="w-3.5 h-3.5" />
            <span>Closed-Loop Pipeline</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Platform <br />
            <span className="text-gradient-brand">Architecture & Self-Improvement Loop</span>
          </h2>
          <p className="text-slate-600 font-medium text-base sm:text-lg">
            An end-to-end LangGraph state machine. Production telemetry automatically triggers the
            Diagnoser and Improver to propose better configurations — no human intervention required
            unless the score lands in the human-approval band.
          </p>
        </div>

        {/* 6-Stage Interactive Stepper Workflow */}
        <div className="mb-12">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {WORKFLOW_STAGES.map((st) => {
              const isActive = st.id === activeStepId;
              return (
                <button
                  key={st.id}
                  onClick={() => setActiveStepId(st.id)}
                  className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                    isActive
                      ? "bg-white border-indigo-500 ring-2 ring-indigo-500/20 shadow-md"
                      : "bg-white/70 hover:bg-white border-slate-200/80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-extrabold text-xs flex items-center justify-center border border-indigo-100">
                        0{st.stepNumber}
                      </span>
                      {stepIconMap[st.icon]}
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{st.name}</h3>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-1">{st.subtitle}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] font-mono text-indigo-600 font-bold flex items-center gap-1">
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Detail Panel */}
        <div className="glass-panel-light rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xl bg-white mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
                  {stepIconMap[selectedStep.icon]}
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Stage {selectedStep.stepNumber} of {WORKFLOW_STAGES.length}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900">{selectedStep.name}</h3>
                </div>
              </div>

              <p className="text-slate-600 text-sm leading-relaxed font-medium">{selectedStep.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                    Input
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStep.inputTypes.map((inp) => (
                      <span key={inp} className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                        {inp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                    Output
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStep.outputArtifacts.map((art) => (
                      <span key={art} className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                        {art}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 text-slate-100 space-y-4 flex flex-col justify-between shadow-lg">
              <div>
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-3">
                  Stage Metrics
                </span>
                <div className="space-y-3">
                  {selectedStep.keyMetrics.map((km) => (
                    <div key={km.label} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                      <span className="text-xs text-slate-300 font-medium">{km.label}</span>
                      <span className="text-sm font-extrabold text-emerald-400 font-mono">{km.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <span className="text-xs text-slate-400 block mb-1.5 font-medium">Active Agents</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStep.activeAgents.map((ag) => (
                    <span key={ag} className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {ag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Continuous Self-Improvement Loop */}
        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden border border-indigo-500/30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />

          <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-extrabold uppercase tracking-wider border border-indigo-500/30">
              Closed-Loop Engine
            </span>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Continuous Self-Improvement Loop</h3>
            <p className="text-slate-300 text-sm">
              Production telemetry feeds a 5-run rolling quality-drift window. When quality degrades, the
              Diagnoser classifies the root cause and the Improver proposes a better configuration — apply
              it directly, or let the bounded Optimize loop iterate for you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
            {LOOP_AGENTS.map((ag, idx) => (
              <div
                key={ag.name}
                className="bg-slate-800/80 backdrop-blur-md rounded-2xl p-5 border border-slate-700/80 flex flex-col justify-between hover:border-indigo-400 transition-all shadow-md group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-700/80 flex items-center justify-center">{ag.icon}</div>
                    <span className="text-xs font-mono text-slate-400 font-bold">Step 0{idx + 1}</span>
                  </div>
                  <h4 className="text-lg font-bold text-white mb-1 group-hover:text-indigo-300 transition-colors">
                    {ag.name}
                  </h4>
                  <p className="text-xs text-slate-300 font-medium leading-relaxed">{ag.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
