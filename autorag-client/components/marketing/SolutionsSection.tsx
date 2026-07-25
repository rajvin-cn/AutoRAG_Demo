"use client";

import { useState } from "react";
import {
  Search,
  FileText,
  Headphones,
  Building2,
  Stethoscope,
  Scale,
  Code2,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  Sparkles,
  Shield,
} from "lucide-react";

interface Solution {
  id: string;
  name: string;
  icon: React.ReactNode;
  tagline: string;
  metrics: string;
  highlights: string[];
  sampleCode: string;
}

const SOLUTIONS: Solution[] = [
  {
    id: "search",
    name: "Enterprise Search",
    icon: <Search className="w-5 h-5 text-indigo-500" />,
    tagline: "Unified semantic search across Confluence, Google Drive, Slack, and Notion.",
    metrics: "99.4% Precision @ K=5",
    highlights: [
      "Cross-repository vector indexing with automated schema mapping",
      "ACL & Role-Based Access Enforcement (Google Workspace, SAML SSO)",
      "Sub-50ms Hybrid BM25 + Dense Re-ranking with Cross-Encoder",
    ],
    sampleCode: `// AutoRAG Enterprise Search API
import { AutoRAG } from '@autorag/sdk';

const autorag = new AutoRAG({ apiKey: process.env.AUTORAG_KEY });

const results = await autorag.search({
  query: "Q3 SOC2 Audit Remediation Policy",
  filters: { department: "Security", year: 2026 },
  hybridAlpha: 0.7, // 70% dense vector, 30% keyword
  maxResults: 5
});

console.log(results.documents);`,
  },
  {
    id: "qa",
    name: "Documentation QA",
    icon: <FileText className="w-5 h-5 text-blue-500" />,
    tagline: "Self-correcting, hallucination-free QA for internal specs & developer docs.",
    metrics: "0.00% Unverified Hallucinations",
    highlights: [
      "Automated CRAG (Corrective RAG) validation loop",
      "Exact line-number source citations with deep links",
      "Auto-sync with GitHub / GitLab & OpenAPI 3.1 definitions",
    ],
    sampleCode: `// Documentation QA Agent Query
const answer = await autorag.qa.ask({
  question: "How do we handle rate-limiting backoff in v2 APIs?",
  strictCitations: true,
  repositories: ["docs-api-v2", "developer-portal"]
});

console.log(\`Answer: \${answer.text}\`);
console.log(\`Sources: \${answer.citations.map(c => c.url).join(', ')}\`);`,
  },
  {
    id: "support",
    name: "Customer Support",
    icon: <Headphones className="w-5 h-5 text-emerald-500" />,
    tagline: "Autonomous Level-2 support agents with direct ticket resolution capabilities.",
    metrics: "78% First Contact Resolution",
    highlights: [
      "Zendesk, Jira, Salesforce & Intercom bi-directional sync",
      "Multi-turn conversation memory with semantic state compression",
      "Human-in-the-loop escalation triggers on low confidence (<0.85)",
    ],
    sampleCode: `// Auto-routing Support Escalation
const resolution = await autorag.agents.support.resolveTicket({
  ticketId: "TICK-8849",
  customerTier: "Enterprise",
  autoEscalateThreshold: 0.85
});

if (resolution.escalated) {
  console.log("Ticket routed to Tier-3 Security Engineer");
}`,
  },
  {
    id: "financial",
    name: "Financial Services",
    icon: <Building2 className="w-5 h-5 text-amber-500" />,
    tagline: "Audit-ready compliance analysis across SEC filings, M&A docs, and quarterly reports.",
    metrics: "100% Data Sovereignty",
    highlights: [
      "FINRA & SEC regulatory compliance verification",
      "VPC Air-Gapped deployment option with private embeddings",
      "Table-aware vector chunking preserving financial statement alignment",
    ],
    sampleCode: `// Financial Statement Extraction
const auditReport = await autorag.financial.analyze({
  documentUrl: "s3://finance/sec-10k-2025.pdf",
  extractMetrics: ["EBITDA", "CapEx", "Liabilities"],
  auditTrail: true
});`,
  },
  {
    id: "healthcare",
    name: "Healthcare & Clinical",
    icon: <Stethoscope className="w-5 h-5 text-rose-500" />,
    tagline: "HIPAA-compliant medical research & patient record semantic intelligence.",
    metrics: "HIPAA-Ready Architecture",
    highlights: [
      "Automatic PII / PHI redaction prior to vector embedding",
      "PubMed & PubMed Central grounding with MeSH ontology expansion",
      "Clinical trial eligibility matching algorithm",
    ],
    sampleCode: `// HIPAA PHI Redacted Retrieval
const clinicalData = await autorag.healthcare.query({
  query: "Patient protocol #409 exclusion criteria",
  maskPHI: true,
  complianceTier: "HIPAA_STRICT"
});`,
  },
  {
    id: "legal",
    name: "Legal Tech",
    icon: <Scale className="w-5 h-5 text-purple-500" />,
    tagline: "Contract clause comparison, risk scoring, and precedent discovery.",
    metrics: "10x Faster Due Diligence",
    highlights: [
      "Multi-document clause comparison matrix",
      "Risk severity auto-flagging based on corporate playbook",
      "Verifiable statutory reference citations with jurisdiction filtering",
    ],
    sampleCode: `// Contract Clause Risk Analyzer
const riskAssessment = await autorag.legal.auditContract({
  contractFile: "msa_vendor_agreement.docx",
  standardPolicy: "standard_corporate_terms_v4",
  riskTolerance: "conservative"
});`,
  },
  {
    id: "developer",
    name: "Developer Copilot",
    icon: <Code2 className="w-5 h-5 text-cyan-500" />,
    tagline: "Context-aware code snippet retrieval and automated API client generation.",
    metrics: "420ms Time-to-First-Token",
    highlights: [
      "AST-aware code chunking for Tree-sitter supported languages",
      "IDE extensions for VS Code, JetBrains, and Cursor",
      "Automated regression check on retrieved code samples",
    ],
    sampleCode: `// Developer Copilot Context Provider
const codeContext = await autorag.copilot.getContext({
  currentFile: "src/controllers/auth.ts",
  cursorLine: 142,
  language: "typescript"
});`,
  },
];

export function SolutionsSection() {
  const [activeTab, setActiveTab] = useState("search");
  const [copiedCode, setCopiedCode] = useState(false);

  const currentSolution = SOLUTIONS.find((s) => s.id === activeTab) ?? SOLUTIONS[0];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <section id="solutions" className="py-24 bg-slate-950 relative border-t border-slate-800">
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Enterprise Solutions</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Tailored RAG Solutions for Every Industry
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Explore domain-specific autonomous pipeline architectures pre-tuned for high precision, compliance, and enterprise throughput.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-mono font-bold uppercase text-slate-500 px-3 pb-2">
              Select Use Case Architecture
            </div>
            {SOLUTIONS.map((sol) => {
              const isActive = activeTab === sol.id;
              return (
                <button
                  key={sol.id}
                  onClick={() => setActiveTab(sol.id)}
                  className={`w-full text-left p-4 rounded-2xl transition-all duration-200 flex items-center justify-between group cursor-pointer border ${
                    isActive
                      ? "bg-slate-900 border-orange-500/60 shadow-lg shadow-orange-500/10 text-white"
                      : "bg-slate-900/40 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900/70 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl transition-colors ${
                      isActive ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" : "bg-slate-800/60 text-slate-400"
                    }`}>
                      {sol.icon}
                    </div>
                    <div>
                      <div className="text-sm font-extrabold tracking-tight text-white group-hover:text-orange-400 transition-colors">
                        {sol.name}
                      </div>
                      <div className="text-xs text-slate-400 line-clamp-1 font-medium">
                        {sol.metrics}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 transition-transform duration-200 ${
                    isActive ? "text-orange-400 translate-x-1" : "text-slate-600 opacity-0 group-hover:opacity-100"
                  }`} />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
                  {currentSolution.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-2xl font-black text-white">{currentSolution.name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {currentSolution.metrics}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    {currentSolution.tagline}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                Key Architectural Advantages
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {currentSolution.highlights.map((hl) => (
                  <div key={hl} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-medium text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-orange-400" />
                  Integration Code Snippet
                </span>
                <button
                  onClick={() => handleCopyCode(currentSolution.sampleCode)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-[#0f172a] rounded-2xl p-4 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto shadow-inner">
                <pre><code>{currentSolution.sampleCode}</code></pre>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-indigo-400" />
                <span>Includes Automated Hallucination Guardrails &amp; OpenTelemetry Monitoring</span>
              </div>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                <span>Deploy {currentSolution.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
