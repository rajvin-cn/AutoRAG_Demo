"use client";

import Image from "next/image";
import {
  Github,
  Linkedin,
  Twitter,
  Youtube,
  ArrowRight,
  ShieldCheck,
  Rocket,
  Layers,
  Zap,
  Award,
  Lock,
} from "lucide-react";

const TRUST_INDICATORS = [
  { label: "Enterprise Ready", icon: ShieldCheck },
  { label: "Production Deployments", icon: Rocket },
  { label: "Hybrid Retrieval", icon: Layers },
  { label: "Autonomous Optimization", icon: Zap },
  { label: "AI Evaluation", icon: Award },
  { label: "Governance & Audit", icon: Lock },
];

// Every href below resolves to a real section on this page (this is a
// single-page site — no separate Blog/Changelog/Status/Community pages
// exist yet). Adding "#" placeholders for pages that don't exist would
// repeat the same fabrication issue already fixed elsewhere on this page.
const FOOTER_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Architecture", href: "#architecture" },
      { label: "Solutions", href: "#solutions" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "Technology Stack", href: "#techstack" },
    ],
  },
  {
    title: "Trust & Legal",
    links: [
      { label: "Security & Governance", href: "#security" },
      { label: "Responsible AI", href: "#security" },
    ],
  },
];

const TECH_BADGES = ["Next.js 15", "FastAPI", "LangGraph", "Supabase", "MLflow", "AWS ECS"];

const SOCIAL_LINKS = [
  { label: "GitHub", icon: Github, href: "https://github.com" },
  { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com" },
  { label: "X", icon: Twitter, href: "https://x.com" },
  { label: "YouTube", icon: Youtube, href: "https://youtube.com" },
];

export function Footer() {
  return (
    <>
      {/* Final CTA — closing banner before the footer proper */}
      <section className="bg-dark-mesh py-16 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-orange-500/10 via-amber-500/10 to-orange-600/10 blur-3xl rounded-full pointer-events-none -z-10" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to Build <span className="text-gradient-primary">Autonomous RAG</span>?
          </h2>
          <p className="text-slate-400 font-medium text-sm sm:text-base max-w-xl mx-auto">
            Deploy enterprise-grade retrieval pipelines with continuous evaluation, autonomous
            optimization, and production-ready governance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href="#pricing"
              className="group w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 text-sm font-extrabold text-white rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/30 hover:shadow-lg hover:shadow-orange-500/40 transition-all"
            >
              <span>Request Demo</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#docs"
              className="w-full sm:w-auto flex items-center justify-center px-6 py-3 text-sm font-bold text-white bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl transition-colors"
            >
              View Documentation
            </a>
          </div>
        </div>
      </section>

      {/* Intentional transition line between the CTA and the footer proper */}
      <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

      <footer className="bg-slate-950 text-slate-300 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-y-10 gap-x-8 mb-12">
            {/* Brand Col */}
            <div className="sm:col-span-2 md:col-span-2">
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

              <p className="text-xs text-slate-400 leading-relaxed font-medium max-w-sm">
                An enterprise platform for building, evaluating, optimizing, and deploying autonomous
                RAG systems with production-grade governance and continuous improvement.
              </p>
            </div>

            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-100 mb-5">{col.title}</h4>
                <ul className="space-y-3 text-xs text-slate-400 font-medium">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="hover:text-white hover:underline underline-offset-4 transition-colors">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-3 py-8 mb-2 border-t border-slate-800/80">
            {TRUST_INDICATORS.map((t) => (
              <div key={t.label} className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <t.icon className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{t.label}</span>
              </div>
            ))}
          </div>

          {/* Tech stack badges — deliberately monochrome, no colored logos,
              to stay consistent with an enterprise-restrained aesthetic */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 py-8 mb-2 border-t border-slate-800/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1">Built with</span>
            {TECH_BADGES.map((tech) => (
              <span key={tech} className="px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800 text-slate-400 text-[11px] font-semibold">
                {tech}
              </span>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 pt-8 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-1 text-center md:text-left">
              <span>© 2026 Saffronyx. All rights reserved.</span>
              <span className="text-slate-700">•</span>
              <span className="font-mono">Version 4.0</span>
              <span className="text-slate-700">•</span>
              <span>
                Designed &amp; Engineered in Bengaluru, India by{" "}
                <a
                  href="https://saffronyx.in"
                  target="_blank"
                  rel="noreferrer"
                  className="text-orange-500 hover:text-orange-400 transition-colors font-semibold"
                >
                  Saffronyx AI
                </a>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <s.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
