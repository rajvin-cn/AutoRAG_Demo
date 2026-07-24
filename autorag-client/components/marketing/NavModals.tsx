"use client";

import { useState } from "react";
import Link from "next/link";
import {
  X,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Headphones,
  Building2,
  Stethoscope,
  Scale,
  Code2,
  BookOpen,
  Terminal,
  Mail,
  Send,
  Compass,
  Box,
  Users,
  TrendingUp,
} from "lucide-react";
import { DOMAIN_VERTICALS } from "@/lib/marketing-data";

const domainIconMap: Record<string, React.ReactNode> = {
  Headphones: <Headphones className="w-5 h-5 text-indigo-600" />,
  Building2: <Building2 className="w-5 h-5 text-blue-600" />,
  Stethoscope: <Stethoscope className="w-5 h-5 text-emerald-600" />,
  Users: <Users className="w-5 h-5 text-amber-600" />,
  Terminal: <Terminal className="w-5 h-5 text-rose-600" />,
  Scale: <Scale className="w-5 h-5 text-purple-600" />,
  Box: <Box className="w-5 h-5 text-cyan-600" />,
  BookOpen: <BookOpen className="w-5 h-5 text-teal-600" />,
  TrendingUp: <TrendingUp className="w-5 h-5 text-orange-600" />,
  Code2: <Code2 className="w-5 h-5 text-slate-600" />,
};

/* ─── SOLUTIONS MODAL ───
 * Real content: the 10 domains AutoRAG's test corpus actually exercises
 * (testing/test-corpus/), not fabricated per-industry metrics or SDK
 * integrations that don't exist. */
interface SolutionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: string;
}

export function SolutionsModal({ isOpen, onClose, initialTab = "customer_support" }: SolutionsModalProps) {
  const [activeTab, setActiveTab] = useState(initialTab);

  if (!isOpen) return null;

  const current = DOMAIN_VERTICALS.find((d) => d.id === activeTab) ?? DOMAIN_VERTICALS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-100 text-indigo-700">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">Domains We&apos;re Built For</h3>
              <p className="text-xs text-slate-500 font-medium">
                The 10 document verticals in AutoRAG&apos;s own test corpus
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-3">
          <div className="p-4 border-r border-slate-200 bg-slate-50/50 space-y-1 overflow-y-auto">
            {DOMAIN_VERTICALS.map((d) => (
              <button
                key={d.id}
                onClick={() => setActiveTab(d.id)}
                className={`w-full p-3 rounded-2xl text-left transition-all flex items-center gap-3 cursor-pointer ${
                  activeTab === d.id
                    ? "bg-white shadow-sm border border-slate-200 text-slate-900 font-bold"
                    : "text-slate-600 hover:bg-slate-100 font-medium text-xs"
                }`}
              >
                <div className="shrink-0">{domainIconMap[d.icon]}</div>
                <div className="truncate text-xs">{d.label}</div>
              </button>
            ))}
          </div>

          <div className="md:col-span-2 p-6 overflow-y-auto space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200">{domainIconMap[current.icon]}</div>
              <h4 className="text-lg font-black text-slate-900">{current.label}</h4>
            </div>

            <p className="text-sm font-medium text-slate-700 leading-relaxed">
              AutoRAG&apos;s evaluation corpus includes real {current.label.toLowerCase()} documents used to
              exercise ingestion, chunking, retrieval, and the 3-layer evaluation stack end-to-end — the same
              pipeline that runs in production.
            </p>

            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Every domain gets the same guarantees
              </div>
              <div className="space-y-2">
                {[
                  "PII masked before any content reaches an LLM",
                  "Faithfulness < 0.5 hard-blocks deployment, regardless of domain",
                  "Adversarial hallucination benchmark run on every evaluation",
                ].map((h) => (
                  <div key={h} className="flex items-center gap-2.5 text-xs font-semibold text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Self-hosted via Docker Compose or AWS ECS Fargate</span>
              <Link
                href="/login"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow-md shadow-orange-500/20"
              >
                <span>Try It</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── DOCUMENTATION MODAL ───
 * Real content only: no fabricated package names, no fake domain, no
 * invented version numbers. Points at the real Swagger UI + repo docs. */
interface DocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DocsModal({ isOpen, onClose }: DocsModalProps) {
  const [docSection, setDocSection] = useState<"quickstart" | "api" | "architecture">("quickstart");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">Documentation</h3>
              <p className="text-xs text-slate-400 font-medium">Setup, API reference, and the 9-agent architecture</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-4">
          <div className="p-4 border-r border-slate-200 bg-slate-50 space-y-1 font-medium text-xs">
            {[
              { id: "quickstart" as const, label: "Quickstart", icon: <Terminal className="w-4 h-4" /> },
              { id: "api" as const, label: "REST API", icon: <Terminal className="w-4 h-4" /> },
              { id: "architecture" as const, label: "9-Agent Architecture", icon: <Compass className="w-4 h-4" /> },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setDocSection(s.id)}
                className={`w-full p-3 rounded-xl text-left transition-all flex items-center gap-2 ${
                  docSection === s.id ? "bg-indigo-600 text-white font-bold shadow-md" : "text-slate-700 hover:bg-slate-200/60"
                }`}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </div>

          <div className="md:col-span-3 p-6 overflow-y-auto space-y-6">
            {docSection === "quickstart" && (
              <div className="space-y-4">
                <h4 className="text-lg font-extrabold text-slate-900">Local Setup</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Clone the repo, get your environment file, and start the stack.
                </p>
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-500 uppercase">1. Clone &amp; Install</div>
                  <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] overflow-x-auto">
{`git clone <repo-url>
cd PROJECT-6-AutoRAG-Architect
make setup`}
                  </pre>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-500 uppercase">2. Run the Stack</div>
                  <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] overflow-x-auto">
{`docker compose up -d redis
cd autorag-server && uv run uvicorn app.main:app --reload
npm run dev --workspace=autorag-client`}
                  </pre>
                </div>
              </div>
            )}

            {docSection === "api" && (
              <div className="space-y-4">
                <h4 className="text-lg font-extrabold text-slate-900">REST API</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  46 live endpoints under <code className="font-mono text-indigo-600">/api/v1/</code>. Full interactive
                  reference at the FastAPI Swagger UI.
                </p>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px]">GET</span>
                  <span>http://localhost:8000/docs</span>
                </div>
              </div>
            )}

            {docSection === "architecture" && (
              <div className="space-y-4">
                <h4 className="text-lg font-extrabold text-slate-900">The 9-Agent LangGraph Loop</h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["1. Ingestion", "Parse, mask PII, chunk"],
                    ["2. Query Rewriter", "Clarify ambiguous queries"],
                    ["3. Builder", "Embed + index into pgvector"],
                    ["4. Context Compressor", "Fit the token budget"],
                    ["5. Evaluator", "Unified Score + RAGAS + Adversarial"],
                    ["6. Observer", "Watch latency, cost, quality"],
                    ["7. Diagnoser", "Classify root cause (F-01–F-06)"],
                    ["8. Improver", "Generate better hyperparameter variants"],
                  ].map(([name, desc]) => (
                    <div key={name} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="text-xs font-extrabold text-slate-900">{name}</div>
                      <div className="text-[11px] text-slate-500">{desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-end">
              <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── ABOUT MODAL ───
 * Real content only: no invented developer/customer counts, no fake
 * certifications, no fabricated roadmap items. */
interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                About <span className="text-orange-500">AutoRAG Architect</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">A closed-loop, self-improving RAG platform</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="space-y-3">
            <h4 className="text-base font-extrabold text-slate-900">Why it exists</h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Manual RAG tuning is slow and unaccountable: engineers spend days tuning chunking, retrieval,
              and prompts by hand, with no objective quality bar before shipping. AutoRAG Architect closes
              that loop — a 9-agent LangGraph system that builds, evaluates, observes, diagnoses, improves,
              and deploys pipelines behind a non-bypassable Unified Score gate.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <Sparkles className="w-5 h-5 text-indigo-600 mb-2" />
              <div className="text-xs font-black text-slate-900">9 Autonomous Agents</div>
              <div className="text-[11px] text-slate-500 font-medium">Deterministic LangGraph orchestration</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-2" />
              <div className="text-xs font-black text-slate-900">3-Layer Evaluation</div>
              <div className="text-[11px] text-slate-500 font-medium">Unified Score + RAGAS + Adversarial Q&amp;A</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <Box className="w-5 h-5 text-amber-600 mb-2" />
              <div className="text-xs font-black text-slate-900">Open Source</div>
              <div className="text-[11px] text-slate-500 font-medium">Self-hosted via Docker Compose or ECS Fargate</div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── CONTACT MODAL ───
 * Keeps the form shape but drops the fake "reply within 2 hours" promise
 * and Fortune-500-style copy — this form has no backend endpoint wired up
 * yet, so the confirmation state says exactly that, honestly. */
interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", company: "", useCase: "" });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-900 to-indigo-950 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-orange-500/20 border border-orange-500/30 text-orange-400">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">Get in Touch</h3>
              <p className="text-xs text-slate-300 font-medium">Tell us about your use case</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-black text-slate-900">Thanks{formData.name ? `, ${formData.name}` : ""}!</h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto font-medium leading-relaxed">
                We&apos;ve noted your message. This form isn&apos;t wired to a live inbox yet — for now, the fastest way
                to reach the team is via the project&apos;s GitHub repository.
              </p>
              <button onClick={() => { setSubmitted(false); onClose(); }} className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-md hover:bg-slate-800 transition-colors">
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Jane Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="jane@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company (optional)</label>
                <input
                  type="text"
                  placeholder="Acme Corp"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">What are you looking to build?</label>
                <textarea
                  rows={3}
                  placeholder="Tell us about your documents, retrieval needs, and deployment target..."
                  value={formData.useCase}
                  onChange={(e) => setFormData({ ...formData, useCase: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
