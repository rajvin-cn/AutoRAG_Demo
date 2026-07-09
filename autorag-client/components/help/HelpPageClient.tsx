"use client";

import {
  BookOpen, Zap, FlaskConical, Rocket, Shield, Activity,
  Stethoscope, Wand2, ExternalLink, HelpCircle, Code2,
  GitBranch, Database, MessageCircle,
} from "lucide-react";

const CARD: React.CSSProperties = {
  background: "linear-gradient(135deg, #0D1628 0%, #0A1020 100%)",
  border: "1px solid rgba(99,120,255,0.12)",
  borderRadius: 12,
  padding: 20,
};

const QUICK_LINKS = [
  { label: "FastAPI Swagger UI", href: "http://localhost:8000/docs", icon: Code2, color: "#60A5FA" },
  { label: "FastAPI Health Check", href: "http://localhost:8000/health", icon: Activity, color: "#34D399" },
  { label: "Supabase Dashboard", href: "https://app.supabase.com", icon: Database, color: "#3ECF8E" },
  { label: "GitHub Repository", href: "https://github.com", icon: GitBranch, color: "#A78BFA" },
];

const KEY_PAGES = [
  { route: "/workflow", label: "9-Agent Workflow", desc: "Watch the live autonomous RAG loop with animated state transitions and Unified Score tracking.", icon: Zap, color: "#7C9DFF" },
  { route: "/configurator", label: "Pipeline Configurator", desc: "6-step wizard to build a new RAG pipeline: Identity → Sources → Chunking → Retrieval → Generation → Launch.", icon: GitBranch, color: "#A78BFA" },
  { route: "/evaluation", label: "Evaluation", desc: "Unified Score, RAGAS metrics, and adversarial test results per pipeline run.", icon: FlaskConical, color: "#10B981" },
  { route: "/diagnose", label: "Diagnoser", desc: "Root cause analysis across 5 failure types (F-01 to F-05) with evidence and remediation hints.", icon: Stethoscope, color: "#F59E0B" },
  { route: "/improve", label: "Improver", desc: "Hyperparameter variant generation with side-by-side evaluation queue and deployment tracking.", icon: Wand2, color: "#8B5CF6" },
  { route: "/deploy", label: "Deployments", desc: "Blue/Green ECS Fargate deployments with auto-rollback and canary window monitoring.", icon: Rocket, color: "#F97316" },
  { route: "/audit", label: "Audit Log", desc: "INSERT-only audit trail for all platform events, PII detections, and deployment actions.", icon: Shield, color: "#EF4444" },
  { route: "/security", label: "Security Dashboard", desc: "PII detections, guardrail events, injection attempts, and adversarial benchmark results.", icon: Shield, color: "#EF4444" },
  { route: "/agent-state", label: "Agent State Viewer", desc: "Live GraphState inspection with 76-field ownership map, execution trace timeline, and state diffs.", icon: Activity, color: "#60A5FA" },
];

const FAQS = [
  {
    q: "What is the Unified Score gate?",
    a: "The Unified Score is the primary deployment gate: Score = 0.25×Recall + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost. A score ≥ 0.85 enables automatic promotion. Faithfulness < 0.5 is a hard block regardless of total score.",
  },
  {
    q: "What does 'HITL Required' mean?",
    a: "When the Unified Score falls between 0.70 and 0.84, the platform requires Human-in-the-Loop approval. Mahesh Kumar or Bhavesh Patel must approve via the email/WhatsApp notification before deployment proceeds.",
  },
  {
    q: "Why is my pipeline stuck in 'evaluating'?",
    a: "The Evaluator agent runs RAGAS metrics, Unified Score computation, and a 10-question adversarial benchmark. This typically takes 30–90 seconds. If stuck longer, check the Observer dashboard for error events or the Diagnoser for root cause classification.",
  },
  {
    q: "How do I add a new document source?",
    a: "Go to /documents and use the Upload button. The platform supports PDF, DOCX, TXT, and Markdown. The Ingestion agent will auto-detect document type, apply PII masking, and chunk using the strategy configured for your pipeline.",
  },
  {
    q: "What chunking strategies are available?",
    a: "Three strategies are supported: Semantic (sentence-transformer boundary detection), Hierarchical (parent/child chunk trees for long documents), and Late (token-level chunking for precise control). The Chunk Explorer at /chunks lets you compare strategies side-by-side.",
  },
  {
    q: "How does the LLM failover work?",
    a: "The platform uses a 3-step chain: Gemini Flash 3.5 (primary) → KiMi K2.6 (on 429/503) → Gemini 3.5 (last resort). The active provider is recorded in GraphState as llm_provider_used and visible in the Agent State Viewer.",
  },
];

export function HelpPageClient() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Header */}
      <header>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#F1F5F9", marginBottom: 4 }}>
          Help &amp; Documentation
        </h1>
        <p style={{ fontSize: 14, color: "#8899C4" }}>
          AutoRAG Architect v3.0 — 9-Agent Autonomous RAG Platform
        </p>
      </header>

      {/* Quick Links */}
      <section style={CARD}>
        <h2 style={{ fontSize: 14, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
          Quick Links
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
          {QUICK_LINKS.map(({ label, href, icon: Icon, color }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 14px", borderRadius: 8, textDecoration: "none",
                background: `${color}10`, border: `1px solid ${color}30`,
                color: "#E7ECFA", fontSize: 13, fontWeight: 500,
                transition: "background 140ms",
              }}
            >
              <Icon style={{ width: 15, height: 15, color, flexShrink: 0 }} />
              {label}
              <ExternalLink style={{ width: 11, height: 11, color: "#4A6080", marginLeft: "auto" }} />
            </a>
          ))}
        </div>
      </section>

      {/* Key Pages */}
      <section style={CARD}>
        <h2 style={{ fontSize: 14, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
          Platform Workspaces
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
          {KEY_PAGES.map(({ route, label, desc, icon: Icon, color }) => (
            <a
              key={route}
              href={route}
              style={{
                display: "flex", gap: 12, padding: "12px 14px", borderRadius: 8,
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(99,120,255,0.10)",
                textDecoration: "none", transition: "background 140ms",
              }}
            >
              <div style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: `${color}18`, border: `1px solid ${color}30`,
              }}>
                <Icon style={{ width: 15, height: 15, color }} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#E7ECFA", marginBottom: 3 }}>
                  {label}
                  <span style={{ fontSize: 11, color: "#4A6080", marginLeft: 8 }}>{route}</span>
                </div>
                <div style={{ fontSize: 12, color: "#8899C4", lineHeight: 1.5 }}>{desc}</div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section style={CARD}>
        <h2 style={{ fontSize: 14, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
          Frequently Asked Questions
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {FAQS.map(({ q, a }) => (
            <div key={q} style={{ borderBottom: "1px solid rgba(99,120,255,0.08)", paddingBottom: 16 }}>
              <div style={{ display: "flex", gap: 10, marginBottom: 6 }}>
                <HelpCircle style={{ width: 15, height: 15, color: "#60A5FA", flexShrink: 0, marginTop: 1 }} />
                <span style={{ fontSize: 14, fontWeight: 600, color: "#E7ECFA" }}>{q}</span>
              </div>
              <p style={{ fontSize: 13, color: "#8899C4", lineHeight: 1.6, marginLeft: 25 }}>{a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Governance Docs */}
      <section style={CARD}>
        <h2 style={{ fontSize: 14, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
          Engineering Governance
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
          {[
            { label: "CLAUDE.md — Master Contract", path: ".claude/CLAUDE.md" },
            { label: "18 Coding Rules", path: ".claude/rules/coding-standards.md" },
            { label: "DB Schema v1.0 (Frozen)", path: ".claude/docs/DB_SCHEMA.md" },
            { label: "API Spec v1.0 (Frozen)", path: ".claude/docs/API_SPEC.md" },
            { label: "GraphState v1.0 (Frozen)", path: ".claude/docs/GRAPH_STATE.md" },
            { label: "ADR Index", path: "architecture/adr-index.md" },
            { label: "Frontend Design System", path: ".claude/docs/frontend_design.md" },
            { label: "TASK_TRACKER", path: ".claude/TASK_TRACKER.md" },
          ].map(({ label, path }) => (
            <div
              key={path}
              style={{
                padding: "8px 12px", borderRadius: 6, fontSize: 12, color: "#8899C4",
                background: "rgba(99,120,255,0.04)", border: "1px solid rgba(99,120,255,0.08)",
              }}
            >
              <div style={{ fontWeight: 600, color: "#B0C0E0", marginBottom: 2 }}>{label}</div>
              <code style={{ fontSize: 10, color: "#4A6080" }}>{path}</code>
            </div>
          ))}
        </div>
      </section>

      {/* Support */}
      <section style={{ ...CARD, display: "flex", alignItems: "center", gap: 16 }}>
        <MessageCircle style={{ width: 28, height: 28, color: "#60A5FA", flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#E7ECFA" }}>Need help?</div>
          <div style={{ fontSize: 13, color: "#8899C4" }}>
            Contact <strong style={{ color: "#F97316" }}>Mahesh Kumar</strong> or{" "}
            <strong style={{ color: "#F97316" }}>Bhavesh Patel</strong> — project leads for AutoRAG Architect.
            For engineering queries, open a GitHub issue or message on the team Slack channel.
          </div>
        </div>
      </section>

    </div>
  );
}
