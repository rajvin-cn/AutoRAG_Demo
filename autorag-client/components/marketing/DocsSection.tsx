"use client";

import { useState } from "react";
import { BookOpen, Terminal, Code2, Layers, ShieldCheck, Copy, Check, Sparkles, ChevronRight } from "lucide-react";

type DocsTab = "quickstart" | "sdk" | "rest" | "crag";

export function DocsSection() {
  const [activeTab, setActiveTab] = useState<DocsTab>("quickstart");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(label);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section id="docs" className="py-24 bg-slate-900 relative border-t border-slate-800">
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Developer Documentation</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Build Autonomous RAG in Minutes
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Production-grade SDKs, zero-lock-in REST APIs, and automated DAG pipeline generators ready for enterprise deployment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3 space-y-2 bg-slate-950/80 p-3 rounded-2xl border border-slate-800">
            <div className="px-3 py-2 text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider">
              Documentation Topics
            </div>

            <button
              onClick={() => setActiveTab("quickstart")}
              className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center justify-between text-xs font-bold cursor-pointer ${
                activeTab === "quickstart" ? "bg-orange-500 text-white shadow-md shadow-orange-500/20" : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4" />
                <span>Quickstart Guide</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab("sdk")}
              className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center justify-between text-xs font-bold cursor-pointer ${
                activeTab === "sdk" ? "bg-orange-500 text-white shadow-md shadow-orange-500/20" : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Code2 className="w-4 h-4" />
                <span>TypeScript / Node.js SDK</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab("rest")}
              className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center justify-between text-xs font-bold cursor-pointer ${
                activeTab === "rest" ? "bg-orange-500 text-white shadow-md shadow-orange-500/20" : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4" />
                <span>REST API Specification</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab("crag")}
              className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center justify-between text-xs font-bold cursor-pointer ${
                activeTab === "crag" ? "bg-orange-500 text-white shadow-md shadow-orange-500/20" : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Corrective RAG (CRAG)</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="px-3 text-[10px] font-mono font-bold uppercase text-slate-500">
                CLI Command
              </div>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-mono text-emerald-400">
                <span>npm i @autorag/sdk</span>
                <button
                  onClick={() => handleCopy("npm install @autorag/sdk", "cli")}
                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {copiedCode === "cli" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-9 bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
            {activeTab === "quickstart" && (
              <div className="space-y-6 animate-fade-in-marketing">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <Terminal className="w-6 h-6 text-orange-400" />
                    <span>Quickstart Initialization</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">
                    Connect your vector index, configure autonomous agent evaluation, and run your first optimized RAG query in under 3 minutes.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-400">
                    <span>1. Install SDK &amp; Initialize Pipeline</span>
                    <button
                      onClick={() => handleCopy(`npm install @autorag/sdk @google/genai`, "qs1")}
                      className="text-xs text-orange-400 hover:underline flex items-center gap-1 cursor-pointer font-mono"
                    >
                      {copiedCode === "qs1" ? "Copied!" : "Copy Code"}
                    </button>
                  </div>

                  <div className="bg-[#0f172a] rounded-2xl p-4 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto">
                    <pre><code>{`import { AutoRAG } from '@autorag/sdk';

// Initialize with environment credentials
const autorag = new AutoRAG({
  apiKey: process.env.AUTORAG_API_KEY,
  vectorStore: {
    provider: 'pgvector',
    connectionString: process.env.DATABASE_URL,
    collection: 'enterprise_knowledge'
  }
});

// Autonomous Optimization Loop
await autorag.optimizePipeline({
  targetLatencyMs: 20,
  minFaithfulness: 0.98,
  autoTuneAgents: ['QueryRewriter', 'ContextCompressor', 'Evaluator']
});`}</code></pre>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-xs text-orange-300 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Pro Tip: </span>
                    AutoRAG continuously benchmarks your retrieval accuracy against production traffic, automatically adjusting sparse vs dense hybrid weights (`alpha`) without requiring app redeploys.
                  </div>
                </div>
              </div>
            )}

            {activeTab === "sdk" && (
              <div className="space-y-6 animate-fade-in-marketing">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <Code2 className="w-6 h-6 text-blue-400" />
                    <span>TypeScript SDK Reference</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">
                    Full type safety, async streaming iterators, and built-in OpenTelemetry tracing.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="bg-[#0f172a] rounded-2xl p-4 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto">
                    <pre><code>{`// Multi-Vector Hybrid Search with Stream Response
const stream = await autorag.searchStream({
  query: "Summarize Q2 financial risk exposures across international subsidiaries",
  hybridAlpha: 0.65,
  rerankModel: "cross-encoder-v3",
  stream: true
});

for await (const chunk of stream) {
  process.stdout.write(chunk.text);
  if (chunk.citations) {
    console.log("Citations verified:", chunk.citations);
  }
}`}</code></pre>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "rest" && (
              <div className="space-y-6 animate-fade-in-marketing">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <Layers className="w-6 h-6 text-emerald-400" />
                    <span>REST API Endpoint</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">
                    Standard HTTP POST interface for non-JS environments (Python, Go, Rust, Java).
                  </p>
                </div>

                <div className="bg-[#0f172a] rounded-2xl p-4 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto">
                  <pre><code>{`POST /v1/rag/query
Host: api.autorag.dev
Authorization: Bearer ar_live_9941a82e...
Content-Type: application/json

{
  "query": "What are our compliance requirements for GDPR data deletion?",
  "pipeline_id": "pl_enterprise_v4",
  "evaluation_mode": "strict_crag",
  "max_tokens": 512
}`}</code></pre>
                </div>
              </div>
            )}

            {activeTab === "crag" && (
              <div className="space-y-6 animate-fade-in-marketing">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-indigo-400" />
                    <span>Corrective RAG (CRAG) Self-Correction</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">
                    How AutoRAG prevents hallucinations before sending response context to the generation model.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="text-xs font-mono font-bold text-orange-400">Step 1: Context Score</div>
                    <p className="text-xs text-slate-300">
                      Evaluator Agent scores retrieved vector passages against query semantic intents using cross-encoders.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="text-xs font-mono font-bold text-sky-400">Step 2: Fallback Web Search</div>
                    <p className="text-xs text-slate-300">
                      If confidence drops below threshold (0.80), system triggers real-time grounding search.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="text-xs font-mono font-bold text-emerald-400">Step 3: Verification</div>
                    <p className="text-xs text-slate-300">
                      Synthesizes verified factual claims with mandatory source URL/document citation anchors.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
