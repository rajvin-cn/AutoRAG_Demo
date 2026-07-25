"use client";

import { Layers, Cpu, ShieldCheck, Activity, GitCommit, Lock, CheckCircle2, ArrowUpRight, Zap } from "lucide-react";

interface Feature {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: string;
  metricLabel: string;
  metricValue: string;
  highlights: string[];
}

const FEATURES: Feature[] = [
  {
    id: "hybrid-retrieval",
    title: "Hybrid Retrieval Engine",
    category: "RETRIEVAL CORE",
    description: "Fuses Sparse BM25 keyword matching with Dense Vector embeddings and Cohere cross-encoder reranking for pinpoint context extraction.",
    icon: "Layers",
    metricLabel: "MRR Score",
    metricValue: "0.948",
    highlights: ["Multi-Vector Indexing", "Reciprocal Rank Fusion (RRF)", "HyDE Expansion"],
  },
  {
    id: "multi-llm",
    title: "Multi-LLM Orchestration",
    category: "MODEL AGNOSTIC",
    description: "Seamlessly route requests between Gemini 1.5 Pro, Claude 3.5 Sonnet, GPT-4o, and self-hosted Llama 3 based on cost, latency, or compliance.",
    icon: "Cpu",
    metricLabel: "Supported LLMs",
    metricValue: "20+ Models",
    highlights: ["Automatic Failover", "Token Cost Routing", "Private VPC LLM Support"],
  },
  {
    id: "eval-engine",
    title: "Unified Evaluation Engine",
    category: "ACCURACY GUARANTEE",
    description: "Continuous automated benchmarking calculating Faithfulness, Context Recall, Answer Relevance, and Hallucination Risk out of the box.",
    icon: "ShieldCheck",
    metricLabel: "Accuracy Guardrail",
    metricValue: "99.4%",
    highlights: ["Ragas & TruLens Integration", "Synthetic Gold Dataset Builder", "Real-time Hallucination Blocking"],
  },
  {
    id: "observability",
    title: "Deep Observability & OTEL",
    category: "TELEMETRY",
    description: "Full-stack OpenTelemetry tracing across vector DB lookups, reranking latencies, token consumption, and model response times.",
    icon: "Activity",
    metricLabel: "Trace Granularity",
    metricValue: "1ms Spans",
    highlights: ["MLflow Experiment Sync", "Prometheus Metrics Export", "Cost-per-Query Heatmaps"],
  },
  {
    id: "pipeline-versioning",
    title: "Pipeline Versioning & Rollback",
    category: "GOVERNANCE",
    description: "Version every chunking strategy, vector index configuration, and prompt template with instant 1-click git-like rollback capability.",
    icon: "GitCommit",
    metricLabel: "Rollback Speed",
    metricValue: "< 500ms",
    highlights: ["Diff & Compare Pipeline DAGs", "Canary Rollout Engine", "Audit Trail Compliance"],
  },
  {
    id: "enterprise-security",
    title: "Zero-Trust Enterprise Security",
    category: "COMPLIANCE",
    description: "SOC 2-ready architecture with document-level Role-Based Access Control (RBAC), automatic PII masking, and end-to-end encryption.",
    icon: "Lock",
    metricLabel: "Security Rating",
    metricValue: "SOC2 Ready",
    highlights: ["PII Scrubbing at Ingest", "Document RBAC Sync", "Isolated VPC Deployment"],
  },
];

const featureIconMap: Record<string, React.ReactNode> = {
  Layers: <Layers className="w-6 h-6 text-orange-500" />,
  Cpu: <Cpu className="w-6 h-6 text-amber-500" />,
  ShieldCheck: <ShieldCheck className="w-6 h-6 text-indigo-500" />,
  Activity: <Activity className="w-6 h-6 text-purple-500" />,
  GitCommit: <GitCommit className="w-6 h-6 text-emerald-500" />,
  Lock: <Lock className="w-6 h-6 text-rose-500" />,
};

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-orange-700">
            <Zap className="w-3.5 h-3.5 text-orange-500" />
            <span>Production-Grade Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Enterprise Features Engineered for <br />
            <span className="text-gradient-primary">Scale &amp; Zero Hallucinations</span>
          </h2>
          <p className="text-slate-600 font-medium text-base sm:text-lg">
            From multi-vector hybrid retrieval to document-level access control, AutoRAG delivers the reliability, compliance, and speed required by enterprise engineering teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feat) => (
            <div
              key={feat.id}
              className="group rounded-3xl p-7 flex flex-col justify-between border border-slate-200/90 hover:border-orange-500/70 transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-2xl bg-white shadow-md cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-200/80 shadow-xs group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                    {featureIconMap[feat.icon]}
                  </div>
                  <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 uppercase tracking-wider">
                    {feat.category}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 mb-2 group-hover:text-orange-600 transition-colors">
                  {feat.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed font-medium mb-6">{feat.description}</p>

                <div className="space-y-2 mb-6">
                  {feat.highlights.map((hl) => (
                    <div key={hl} className="flex items-center gap-2 text-xs font-bold text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    {feat.metricLabel}
                  </span>
                  <span className="text-lg font-black text-orange-600 font-mono">{feat.metricValue}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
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
