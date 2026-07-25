"use client";

import { useState, useEffect } from "react";
import {
  Activity,
  Database,
  Sparkles,
  Cpu,
  FileCheck,
  Award,
  ShieldAlert,
  Zap,
  GitBranch,
} from "lucide-react";
import { AGENTS_DATA } from "@/lib/marketing-data";

// Same icon-mapping pattern as AgentsSection.tsx, keyed by the real
// AgentInfo.iconName — no second/duplicate icon map introduced.
const iconMap: Record<string, React.ReactNode> = {
  Database: <Database className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
  Cpu: <Cpu className="w-4 h-4" />,
  FileCheck: <FileCheck className="w-4 h-4" />,
  Award: <Award className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  ShieldAlert: <ShieldAlert className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  GitBranch: <GitBranch className="w-4 h-4" />,
};

export function AgentOrchestratorWheel() {
  const [activeAgentIndex, setActiveAgentIndex] = useState(0);
  const agentCount = AGENTS_DATA.length;

  // Rotate active agent every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveAgentIndex((prev) => (prev + 1) % agentCount);
    }, 5000);
    return () => clearInterval(interval);
  }, [agentCount]);

  const activeAgent = AGENTS_DATA[activeAgentIndex];

  return (
    <div className="relative w-full max-w-[460px] aspect-square flex items-center justify-center mx-auto">
      {/* SVG Connecting Rays & Orbital Circle */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 460 460">
        <circle cx="230" cy="230" r="175" fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="230" cy="230" r="175" fill="none" stroke="rgba(249, 115, 22, 0.15)" strokeWidth="1" />

        {AGENTS_DATA.map((_, idx) => {
          const angle = (idx * (360 / agentCount)) * (Math.PI / 180);
          const x2 = 230 + Math.cos(angle) * 175;
          const y2 = 230 + Math.sin(angle) * 175;
          const isActive = activeAgentIndex === idx;

          return (
            <line
              key={idx}
              x1="230"
              y1="230"
              x2={x2}
              y2={y2}
              stroke={isActive ? "rgba(245, 158, 11, 0.7)" : "rgba(255, 255, 255, 0.05)"}
              strokeWidth={isActive ? "1.5" : "1"}
            />
          );
        })}
      </svg>

      {/* Center Active Orchestrator Core */}
      <div className="relative z-20 w-40 h-40 rounded-full bg-[#0f172a] border-2 border-amber-400/90 shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-pulse-gold flex flex-col items-center justify-center text-center p-3">
        <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-400/40 flex items-center justify-center text-amber-400 mb-1">
          <Activity className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-[9px] font-black tracking-widest text-amber-400 uppercase">
          ACTIVE ORCHESTRATOR
        </div>
        <div className="text-xs font-black text-white truncate max-w-[120px] mt-0.5">
          {activeAgent.name}
        </div>
        <div className="text-[9px] text-amber-200/80 font-mono mt-0.5 truncate max-w-[130px]">
          {activeAgent.shortDesc}
        </div>

        <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 text-[9px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Executing DAG</span>
        </div>
      </div>

      {/* 9 Geometrically Positioned Cards */}
      {AGENTS_DATA.map((agent, idx) => {
        const angle = (idx * (360 / agentCount)) * (Math.PI / 180);
        const radius = 175;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const isActive = activeAgentIndex === idx;

        return (
          <div
            key={agent.id}
            className="absolute z-30 transition-all duration-500 cursor-pointer"
            style={{ transform: `translate(${x}px, ${y}px)` }}
            onClick={() => setActiveAgentIndex(idx)}
          >
            <div
              className={`w-[90px] p-2 rounded-xl border transition-all duration-300 flex flex-col justify-between ${
                isActive
                  ? "bg-[#11182C] border-2 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.4)] animate-pulse-gold scale-[1.06] z-40"
                  : "bg-[#0f172a]/90 border-slate-800 shadow-xs scale-100 opacity-75 hover:opacity-100 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className={`w-5 h-5 rounded-md flex items-center justify-center ${
                  isActive ? "text-amber-400 bg-amber-500/20" : "text-slate-400 bg-slate-800/80"
                }`}>
                  {iconMap[agent.iconName]}
                </div>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
              </div>

              <div className={`text-[9px] font-black uppercase tracking-wider truncate ${isActive ? "text-amber-400" : "text-slate-300"}`}>
                {agent.name}
              </div>

              <div className={`text-[8px] font-medium truncate mt-0.5 ${isActive ? "text-amber-200/80" : "text-slate-400"}`}>
                {agent.shortDesc}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
