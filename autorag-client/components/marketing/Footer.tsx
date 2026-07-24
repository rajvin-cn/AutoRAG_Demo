"use client";

import Image from "next/image";
import { Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <Image
                src="/AutoRAG_logo.png"
                alt="AutoRAG Architect"
                width={220}
                height={220}
                className="w-10 h-10 rounded-xl object-cover object-[50%_28%] shadow-sm ring-1 ring-slate-700"
              />
              <div>
                <div className="font-extrabold text-xl text-white tracking-tight">
                  <span className="text-orange-500">AutoRAG</span> Architect
                </div>
                <div className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest">
                  Autonomous RAG Platform
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-medium max-w-sm mb-6">
              A closed-loop platform that builds, evaluates, observes, diagnoses, improves, and deploys
              Retrieval-Augmented Generation pipelines with 9 specialized autonomous agents.
            </p>

            <div className="flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Platform</h4>
            <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
              <li><a href="#architecture" className="hover:text-white transition-colors">Architecture</a></li>
              <li><a href="#agents" className="hover:text-white transition-colors">9-Agent Loop</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Hybrid Retrieval</a></li>
              <li><a href="#screens" className="hover:text-white transition-colors">Platform Screens</a></li>
              <li><a href="#sandbox" className="hover:text-white transition-colors">RAG Simulator</a></li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Resources</h4>
            <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
              <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
              <li><a href="#" className="hover:text-white transition-colors">MLflow Benchmarks</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Company</h4>
            <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
              <li><a href="#" className="hover:text-white transition-colors">About</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Stack Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-mono pt-4">
          <div>© 2026 <span className="text-orange-500 font-bold">AutoRAG Architect</span>. All rights reserved.</div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400">Built with:</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">Next.js 15</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">FastAPI</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">LangGraph</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">Supabase</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">MLflow</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">AWS ECS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
