"use client";

import { Compass, Rocket, ShieldCheck, Zap } from "lucide-react";

export function AboutSection() {
  return (
    <section id="about" className="py-24 bg-slate-950 relative border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-mono font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>Our Mission &amp; Vision</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Pioneering Autonomous Retrieval Engineering
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            We built AutoRAG because traditional naive RAG pipelines are brittle, prone to hallucinations, and require tedious manual chunk tuning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800/90 space-y-4 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Autonomous Self-Tuning</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Rather than guessing chunk sizes or vector top-K parameters, AutoRAG deploys multi-agent reinforcement learning loops that evaluate and re-weight retrieval topology live in production.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800/90 space-y-4 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Zero-Hallucination CRAG</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Our Corrective RAG engine evaluates context relevance before generation occurs, guaranteeing exact document citations and eliminating unverified model assertions.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800/90 space-y-4 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Rocket className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Sub-20ms Engine Speed</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Built on Rust vector primitives and speculative caching, AutoRAG delivers ultra-fast retrieval latency without sacrificing precision or data privacy.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-white font-mono">10B+</div>
            <div className="text-xs font-bold text-slate-400">Monthly Vector Queries</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-white font-mono">99.8%</div>
            <div className="text-xs font-bold text-slate-400">Benchmark Accuracy</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-white font-mono">SOC2 &amp; HIPAA</div>
            <div className="text-xs font-bold text-slate-400">Readiness-Aligned Governance</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-white font-mono">14ms</div>
            <div className="text-xs font-bold text-slate-400">Median Query Latency</div>
          </div>
        </div>
      </div>
    </section>
  );
}
