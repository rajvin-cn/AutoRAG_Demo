"use client";

/**
 * Help & Documentation (07-Aug-2026: standardized on this name everywhere --
 * the sidebar nav previously said "Help & Learning" while this page's own
 * title/hero said "Help & Documentation," a real click-through label
 * mismatch) — redesigned 19-Jul-2026 to separate audiences that were
 * previously mixed on one page (product users vs. engineers/contributors).
 * Reviewer feedback: "This page currently looks like an internal engineering
 * wiki, not product help... two different audiences." Structure:
 *   Help Center       -> default tab, for platform users (onboarding, guides,
 *                         plain-language reference, troubleshooting, FAQ)
 *   Developer Portal   -> Swagger/health/GitHub/DB links + architecture pages
 *   Internal Governance -> CLAUDE.md/ADRs/GraphState/DB Schema/etc., explicitly
 *                         labelled as contributor-only, not for end users
 */

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  GitBranch, Upload, FlaskConical, Rocket as Deploy,
  LayoutDashboard, Wrench, FolderOpen, BookOpen, Search,
  Activity, Stethoscope, Wand2, Shield, ExternalLink, HelpCircle,
  FileText, Layers, Gauge, ListChecks, AlertTriangle, XCircle,
  Clock, Code2, GitPullRequest, Lock, BarChart3, ChevronDown,
  MessageCircle, Github, Mail, Users, BookMarked,
} from "lucide-react";
import { UserGuideViewer } from "@/components/help/UserGuideViewer";

// 07-Aug-2026 professional-polish pass: added a subtle shadow so sections
// read as raised cards (matching the rest of the redesigned app's card
// treatment) rather than flat bordered boxes -- direct feedback that the
// page "looks boring and disorganized."
const CARD: React.CSSProperties = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  padding: 20,
  boxShadow: "0 1px 2px rgba(15,23,42,0.03), 0 4px 12px -6px rgba(15,23,42,0.06)",
};

// 07-Aug-2026: previously 14px all-caps amber -- an eyebrow-label treatment
// applied to a real section H2, which read as loud/unbalanced next to the
// rest of the redesigned app's neutral-ink section headings. Sized/colored
// to match .text-section-heading (frontend_design.md SOT), sentence case.
const SECTION_TITLE: React.CSSProperties = {
  fontSize: 20, fontWeight: 600, color: "var(--text-1)", marginBottom: 16,
};

type Tab = "help" | "guide" | "developer" | "governance";

// ─────────────────────────────────────────────────────────────────────────────
// Help Center content
// ─────────────────────────────────────────────────────────────────────────────

/** Real, checkable steps -- each one names the exact page and the exact
 * signal that tells you the step actually worked, not just "go here." */
const QUICK_START_STEPS = [
  {
    step: "1. Create a pipeline",
    route: "/configurator",
    action: "Open the 6-step Configurator, name your pipeline, and pick a chunking strategy (Semantic is the safe default).",
    check: "The pipeline appears on /dashboard with status Draft.",
  },
  {
    step: "2. Upload documents",
    route: "/documents",
    action: "Drag in your files (PDF, DOCX, TXT, Markdown, HTML, or CSV — 50MB max per file).",
    check: "Each document's status moves to Indexed. If it shows Failed, open it to see the error and see Troubleshooting → Upload Problems below.",
  },
  {
    step: "3. Run an evaluation",
    route: "/evaluation",
    action: "From Evaluation Center, ask a real question about your documents' content, or run a full batch against a Golden Dataset.",
    check: "You'll see Unified Score, Recall, Faithfulness, and Quality. Watch the gate result — it will say Deploy Eligible, Human Approval Required, or Hard Block.",
  },
  {
    step: "4. Deploy or fix",
    route: "/deploy",
    action: "If the score cleared the gate, deploy directly here. If it needs approval or scored low, open /diagnose first to see the specific reason.",
    check: "Deployment status changes to Live, and the run shows up in /audit.",
  },
];

/**
 * Every real sidebar item (lib/nav.ts — the single source of truth for what's
 * actually in primary navigation), grouped into the same product-area
 * sections as the sidebar itself (Core -> Pipeline Studio -> Knowledge ->
 * Retrieval -> Evaluation -> Optimization -> Deployment -> Platform, per the
 * 24-Jul-2026 nav restructuring — "Navigation is a contract with the user"),
 * each with a real "what to do" and "what to check" — not just a one-line
 * blurb. Deliberately excludes pages still hidden from nav for showing
 * fabricated data with no real backend (see verification/qa/releases/v4.0/DEFERRED_BACKEND_
 * WIRING.md) — Agent Hub, Agent State, Workflow, Chunk Explorer, Embedding
 * Explorer, AI Chat, Cost Analytics, Security, Infrastructure, Prompt Studio.
 * Guiding users to those would point them at an honest "not connected in
 * this build" placeholder.
 */
const PLATFORM_GUIDES: {
  section: string;
  items: { route: string; label: string; icon: React.ComponentType<{ style?: React.CSSProperties }>; color: string; doThis: string; check: string }[];
}[] = [
  {
    section: "Core",
    items: [
      { route: "/dashboard", label: "Dashboard", icon: LayoutDashboard, color: "#0EA5E9", doThis: "Land here first — see every pipeline's status, pending approvals, and platform health at a glance.", check: "Pipeline cards show real status badges: Draft, Running, Ready, Failed, or Archived." },
    ],
  },
  {
    section: "Pipeline Studio",
    items: [
      { route: "/configurator", label: "Pipeline Studio", icon: Wrench, color: "#EA580C", doThis: "Walk through the 6 steps — Identity, Sources, Chunking, Retrieval, Generation, Launch.", check: "After Launch, the new pipeline shows on Dashboard with status Draft, then Running as ingestion starts." },
      { route: "/pipelines", label: "Pipeline History", icon: GitBranch, color: "#EA580C", doThis: "Browse every past pipeline version and its outcome.", check: "Each version lists its Unified Score and deployment status." },
    ],
  },
  {
    section: "Knowledge",
    items: [
      { route: "/knowledge", label: "Knowledge Base", icon: BookOpen, color: "#EA580C", doThis: "Check the Health tab for a unified view of storage, index status, collection health, and failed documents — retry a failed document right from there.", check: "The Health tab's status badge reads Healthy, Warning, or Critical, matching the real indexed/failed document counts." },
      { route: "/documents", label: "Documents", icon: FolderOpen, color: "#0EA5E9", doThis: "Pick a pipeline, then upload or manage its source files.", check: "Each file's status moves to Indexed. A Failed row is clickable and shows the exact error." },
    ],
  },
  {
    section: "Retrieval",
    items: [
      { route: "/retrieve", label: "Retrieval Explorer", icon: Search, color: "#06B6D4", doThis: "Type a test query against a pipeline before running a full evaluation, to see which chunks come back.", check: "A ranked list of retrieved chunks appears with relevance scores." },
      { route: "/playground", label: "Query Playground", icon: FlaskConical, color: "#10B981", doThis: "Freeform space to try queries and prompt variations against a pipeline without starting a formal evaluation run.", check: "Responses stream back with the provider and latency shown." },
    ],
  },
  {
    section: "Evaluation",
    items: [
      { route: "/evaluation", label: "Evaluation Center", icon: Gauge, color: "#F59E0B", doThis: "The full workspace: Run Evaluation (quick, ad hoc single-question sanity-check), Batch Runs, Live Monitor, Results, Failed Questions (with human review), Compare Runs, and Settings for reusable evaluation configs.", check: "The Overview tab's recent-runs list and per-pipeline leaderboard populate with real batch run history, not placeholders." },
      { route: "/datasets", label: "Golden Datasets", icon: ListChecks, color: "#F59E0B", doThis: "Create a versioned set of golden questions (with reference answers, so Answer Correctness and Recall get fully measured, not just diagnostic), then run it as a batch against a pipeline. Use the Import/Export tab to bulk-load questions from CSV/JSON/JSONL or export a version as CSV/JSON/XLSX.", check: "A dataset version must be marked Published before it's selectable for a batch run — draft versions are rejected with a clear error." },
      { route: "/experiments", label: "Experiments", icon: FlaskConical, color: "#10B981", doThis: "Track evaluation runs and configurations across a pipeline's history in one place.", check: "Summary cards show real totals — active, completed, and best Unified Score." },
    ],
  },
  {
    section: "Optimization",
    items: [
      { route: "/observe", label: "Observer", icon: Activity, color: "#F59E0B", doThis: "Monitor production latency, cost, and quality trends over time, across runs — including the Evaluation Trends panel sourced from real batch-run history.", check: "Charts populate with real run history, not placeholder data." },
      { route: "/diagnose", label: "Diagnoser", icon: Stethoscope, color: "#EF4444", doThis: "Open this when a run scores low or hard-blocks, to see the specific root cause. The Failed Question Analysis panel drills into a batch run's worst-scoring questions.", check: "A specific failure type and remediation hint is shown — not a generic \"failed\" message." },
      { route: "/improve", label: "Improver", icon: Wand2, color: "#EC4899", doThis: "Review Diagnoser's findings, the proposed configuration change, and an AI summary of what's blocking deployment, then queue the change for a real evaluation.", check: "The Configuration Comparison shows what would change (or \"Not Generated\" if no failure was found), and the Expected Outcome card states a direction, never a fabricated target score — the real number only comes from re-evaluating." },
      { route: "/evolution", label: "Evolution History", icon: GitBranch, color: "#EC4899", doThis: "See the full version history of applied improvements, what configuration actually changed between versions, and roll back to an earlier version if a change made things worse.", check: "Each version lists the real score it achieved, the Configuration Changes section shows the real diff between the two most recent versions, and rollback is a single click." },
    ],
  },
  {
    section: "Deployment",
    items: [
      { route: "/deploy", label: "Deployment Center", icon: Deploy, color: "#F97316", doThis: "Approve a run that needs Human-in-the-Loop sign-off, or release one that already cleared the gate.", check: "Status changes to Live, and a rollback option becomes available." },
      { route: "/audit", label: "Audit Logs", icon: Shield, color: "var(--text-3)", doThis: "Review the immutable history of platform events — deployments, approvals, PII detections.", check: "Every action has a timestamp and cannot be edited or deleted (insert-only by design)." },
    ],
  },
  {
    section: "System",
    items: [
      { route: "/health", label: "System Health", icon: Activity, color: "#34D399", doThis: "Check overall platform uptime, API latency, and active alerts.", check: "An overall status badge reads Healthy, Degraded, or Down." },
      { route: "/settings/profile", label: "Settings", icon: Wrench, color: "var(--text-3)", doThis: "Manage your profile, organization, and integration settings.", check: "Changes save immediately and persist on reload." },
    ],
  },
];

const CHUNKING_STRATEGIES = ["Semantic", "Hierarchical", "Late Chunking"];
const RETRIEVAL_PIPELINE = ["Query Rewriting", "Hybrid Search", "Reranking", "Context Compression"];
const FILE_TYPES = ["PDF", "DOCX", "TXT", "Markdown", "HTML", "CSV"];

const TROUBLESHOOTING = [
  {
    title: "Upload Problems", icon: Upload, color: "#0EA5E9",
    items: ["File upload failed", "Unsupported file format", "OCR issues on scanned pages"],
  },
  {
    title: "Evaluation Issues", icon: AlertTriangle, color: "#F59E0B",
    items: ["Low Unified Score", "Faithfulness check failed", "Evaluation timed out"],
  },
  {
    title: "Deployment Issues", icon: XCircle, color: "#EF4444",
    items: ["Waiting for approval", "Deployment blocked", "Rollback triggered"],
  },
  {
    title: "Pipeline Status Glossary", icon: ListChecks, color: "var(--text-3)",
    items: ["Draft", "Running", "Ready", "Failed", "Archived"],
  },
];

const FAQS = [
  {
    q: "What is the Unified Score?",
    a: "The Unified Score combines retrieval quality, answer quality, faithfulness, latency, and cost into a single number from 0 to 1. Scores of 0.85 or higher deploy automatically. Scores between 0.70 and 0.84 require a human to approve. Below 0.70, the pipeline needs improvement before it can deploy.",
  },
  {
    q: "Why is deployment blocked?",
    a: "One of two reasons. If the Unified Score is between 0.70 and 0.84, it needs a human to approve it before it can go live. If it's below 0.70, or if the Faithfulness score is below 0.70 regardless of the Unified Score, deployment is blocked outright and the pipeline needs improvement first — Faithfulness below 0.70 is a hard, non-bypassable rule, since it means the answer wasn't well-grounded in your documents.",
  },
  {
    q: "How do I improve my score?",
    a: "Start with the Diagnoser page — it identifies the specific reason a run scored low and suggests a fix. Common improvements include trying a different chunking strategy, adjusting retrieval settings, or refining the prompt used for generation.",
  },
  {
    q: "Which LLM providers are supported?",
    a: "The platform supports multiple providers with automatic failover — if one is unavailable or rate-limited, the platform automatically retries on the next configured provider so your evaluation still completes.",
  },
  {
    q: "How does PII protection work?",
    a: "Every document is automatically scanned for personal information (emails, phone numbers, addresses, and more) and masked before it's stored or sent to any AI model — this happens automatically during upload, with no setup required.",
  },
  {
    q: "What's the difference between Evaluation Center and Golden Datasets?",
    a: "Evaluation Center is the full workspace for running, monitoring, and reviewing evaluations — from a quick, ad hoc single-question check to a full batch run at scale. Golden Datasets is where you build the reusable, versioned question set that a batch run executes: create questions with reference answers (so metrics like Answer Correctness and Recall are fully measured, not just diagnostic), get them reviewed and approved, publish a version, then run it as a batch from Evaluation Center.",
  },
  {
    q: "Why can't I start a batch run against my dataset version?",
    a: "Only a Published dataset version can be selected for a batch run — a version still in Draft or Under Review is rejected, so a benchmark can never run against a question set that's still being edited. Publish the version from the Datasets page first.",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Developer Portal content
// ─────────────────────────────────────────────────────────────────────────────

const DEVELOPER_TOOLS = [
  { label: "API Documentation (Swagger)", desc: "REST API reference.", href: "http://localhost:8000/docs", icon: Code2, color: "#0EA5E9" },
  { label: "API Health", desc: "Platform health endpoint.", href: "http://localhost:8000/health", icon: Activity, color: "#34D399" },
  { label: "Database (Supabase)", desc: "Postgres + Vector + Storage dashboard.", href: "https://app.supabase.com", icon: Layers, color: "#3ECF8E" },
  { label: "GitHub Repository", desc: "Source code and issue tracking.", href: "https://github.com", icon: Github, color: "#EA580C" },
];

// 19-Jul-2026: /workflow, /agent-state, and /security were removed from here --
// all three are on the 11-page deferred-fabrication list (verification/qa/releases/v4.0/
// DEFERRED_BACKEND_WIRING.md): hidden from primary nav because they render
// hardcoded/Math.random() data with no real backend, showing an honest
// "not connected in this build" placeholder if visited directly. Pointing
// engineers at them as "architecture" resources would be misleading them
// with fake data. /observe is real (it's in the actual sidebar) and stays.
const ARCHITECTURE_PAGES = [
  { route: "/observe", label: "Observer (real metrics)", desc: "The one live observability page — real production latency, cost, and quality trends, logs, and traces.", icon: BarChart3, color: "#F59E0B" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Internal Governance content (contributors only)
// ─────────────────────────────────────────────────────────────────────────────

const GOVERNANCE_DOCS = [
  { label: "CLAUDE.md — Master Contract", path: ".claude/CLAUDE.md" },
  { label: "18 Coding Rules", path: ".claude/rules/coding-standards.md" },
  { label: "DB Schema v1.0 (Frozen)", path: ".claude/docs/DB_SCHEMA.md" },
  { label: "API Spec v1.0 (Frozen)", path: ".claude/docs/API_SPEC.md" },
  { label: "GraphState v1.0 (Frozen)", path: ".claude/docs/GRAPH_STATE.md" },
  { label: "Architectural Decision Records", path: "architecture/adr-index.md" },
  { label: "Frontend Design System", path: ".claude/docs/frontend_design.md" },
  { label: "Task Tracker", path: ".claude/TASK_TRACKER.md" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Shared building blocks
// ─────────────────────────────────────────────────────────────────────────────

function LinkCard({ route, label, desc, icon: Icon, color }: {
  route: string; label: string; desc: string;
  icon: React.ComponentType<{ style?: React.CSSProperties }>; color: string;
}) {
  return (
    <a
      href={route}
      style={{
        display: "flex", gap: 12, padding: "12px 14px", borderRadius: 8,
        background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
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
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 3 }}>{label}</div>
        <div style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.5 }}>{desc}</div>
      </div>
    </a>
  );
}

function ExternalLinkCard({ label, href, icon: Icon, color }: {
  label: string; href: string;
  icon: React.ComponentType<{ style?: React.CSSProperties }>; color: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 14px", borderRadius: 8, textDecoration: "none",
        background: `${color}10`, border: `1px solid ${color}30`,
        color: "var(--text-1)", fontSize: 13, fontWeight: 500,
      }}
    >
      <Icon style={{ width: 15, height: 15, color, flexShrink: 0 }} />
      {label}
      <ExternalLink style={{ width: 11, height: 11, color: "var(--text-3)", marginLeft: "auto" }} />
    </a>
  );
}

const TAB_META: Record<Tab, { label: string; icon: React.ComponentType<{ style?: React.CSSProperties }> }> = {
  help: { label: "Help Center", icon: HelpCircle },
  guide: { label: "User Guide", icon: BookMarked },
  developer: { label: "Developer Portal", icon: Code2 },
  governance: { label: "Architecture & Governance", icon: FileText },
};

interface HelpPageClientProps {
  /** Real content of project_docs/7_UserGuide/AutoRAG_User_Guide_v1_0.md,
   * read server-side by app/help/page.tsx -- null if the file couldn't be
   * read (never fabricated). */
  userGuideContent: string | null;
}

const VALID_TABS: Tab[] = ["help", "guide", "developer", "governance"];

export function HelpPageClient({ userGuideContent }: HelpPageClientProps) {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const initialTab: Tab = VALID_TABS.includes(requestedTab as Tab) ? (requestedTab as Tab) : "help";
  const [tab, setTab] = useState<Tab>(initialTab);

  // Real client-side search across the actual content already on this page
  // (Redesign Phase 6, 07-Aug-2026) -- no external search index, just a
  // case-insensitive filter over the same static arrays every section
  // already renders from. Narrows Quick Start / Platform Guides /
  // Troubleshooting / FAQ in place rather than hiding sections outright, so
  // "no matches" is always an honest, visible state.
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = (...fields: string[]) => q === "" || fields.some((f) => f.toLowerCase().includes(q));

  // Small, static arrays -- filtered directly on every render rather than
  // memoized; no real perf need, and it sidesteps churning `matches`'s
  // identity through a dependency array for no benefit.
  const filteredQuickStart = QUICK_START_STEPS.filter((s) => matches(s.step, s.action, s.check));
  const filteredGuides = PLATFORM_GUIDES.map((section) => ({
    ...section,
    items: section.items.filter((i) => matches(i.label, i.doThis, i.check)),
  })).filter((section) => section.items.length > 0);
  const filteredFaqs = FAQS.filter((f) => matches(f.q, f.a));
  const filteredTroubleshooting = TROUBLESHOOTING.filter((t) => matches(t.title, ...t.items));
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, borderBottom: "1px solid hsl(var(--border))" }}>
        {(Object.keys(TAB_META) as Tab[]).map((key) => {
          const { label, icon: Icon } = TAB_META[key];
          const active = tab === key;
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "10px 16px", fontSize: 13, fontWeight: 600,
                background: "transparent", border: "none", cursor: "pointer",
                color: active ? "var(--text-1)" : "var(--text-3)",
                borderBottom: active ? "2px solid #F97316" : "2px solid transparent",
                marginBottom: -1,
              }}
            >
              <Icon style={{ width: 15, height: 15 }} />
              {label}
            </button>
          );
        })}
      </div>

      {tab === "help" && (
        <>
          {/* Search Documentation -- real client-side filter over the content
              below, not an external search index (Redesign Phase 6,
              07-Aug-2026). */}
          <div style={{ position: "relative" }}>
            <Search style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", width: 15, height: 15, color: "var(--text-3)" }} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documentation… (e.g. &quot;deploy&quot;, &quot;unified score&quot;, &quot;upload failed&quot;)"
              aria-label="Search documentation"
              style={{
                width: "100%", padding: "12px 14px 12px 38px", borderRadius: 10,
                border: "1px solid hsl(var(--border))", background: "hsl(var(--card))",
                fontSize: 13, color: "var(--text-1)", outline: "none",
              }}
            />
          </div>

          {/* Section jump-nav -- added per direct feedback that the page felt
              disorganized. Each anchor scrolls to a real section id below;
              no new content, just a map of what's already here. */}
          <nav
            aria-label="Jump to section"
            style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "10px 14px", borderRadius: 10, background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
          >
            {[
              { href: "#help-getting-started", label: "🚀 Getting Started" },
              { href: "#help-platform-guides", label: "📚 Platform Guides" },
              { href: "#help-platform-reference", label: "📖 Reference" },
              { href: "#help-troubleshooting", label: "❓ Troubleshooting" },
              { href: "#help-faq", label: "❔ FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                style={{
                  fontSize: 12, fontWeight: 600, color: "var(--text-2)", textDecoration: "none",
                  padding: "5px 10px", borderRadius: 8, background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))",
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Getting Started */}
          <section id="help-getting-started" style={{ ...CARD, scrollMarginTop: 16 }}>
            <h2 style={SECTION_TITLE}>🚀 Getting Started</h2>

            {/* Quick Start — the actual step-by-step, with what to check at each step */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
              {q !== "" && filteredQuickStart.length === 0 && (
                <p style={{ fontSize: 12, color: "var(--text-3)" }}>No Quick Start steps match &quot;{query}&quot;.</p>
              )}
              {filteredQuickStart.map(({ step, route, action, check }) => (
                <a
                  key={step}
                  href={route}
                  style={{
                    display: "flex", gap: 14, padding: "14px 16px", borderRadius: 10,
                    background: "rgba(249,115,22,0.05)", border: "1px solid rgba(249,115,22,0.2)",
                    textDecoration: "none",
                  }}
                >
                  <div style={{
                    fontSize: 12, fontWeight: 700, color: "#F97316", flexShrink: 0,
                    width: 22, height: 22, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "rgba(249,115,22,0.12)", border: "1px solid rgba(249,115,22,0.3)",
                  }}>
                    {step.split(".")[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 3 }}>
                      {step.replace(/^\d+\.\s*/, "")}
                      <span style={{ fontSize: 11, color: "var(--text-3)", marginLeft: 8, fontWeight: 400 }}>{route}</span>
                    </div>
                    <p style={{ fontSize: 12, color: "var(--text-2)", lineHeight: 1.5, margin: "0 0 4px" }}>{action}</p>
                    <p style={{ fontSize: 11, color: "var(--text-3)", lineHeight: 1.5, margin: 0 }}>
                      <span style={{ color: "#34D399", fontWeight: 600 }}>Check: </span>{check}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* Platform Guides — every real sidebar item, grouped exactly like the sidebar itself */}
          <section id="help-platform-guides" style={{ ...CARD, scrollMarginTop: 16 }}>
            <h2 style={SECTION_TITLE}>📚 Platform Guides</h2>
            <p style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 16 }}>
              Every item in the sidebar, grouped the same way — what to do on each page, and what tells you it worked.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {q !== "" && filteredGuides.length === 0 && (
                <p style={{ fontSize: 12, color: "var(--text-3)" }}>No pages match &quot;{query}&quot;.</p>
              )}
              {filteredGuides.map(({ section, items }) => (
                <div key={section}>
                  <div style={{ ...SECTION_TITLE, fontSize: 11, color: "var(--text-3)", marginBottom: 10 }}>{section}</div>
                  {/* Divided list, not a card grid (07-Aug-2026: the previous
                      auto-fill(minmax(300px,1fr)) grid packed a different
                      card count per row depending on viewport width, and
                      each card's height varied with its description length
                      -- adjacent cards in the same row rarely lined up,
                      reading as "boxy gaps." A single-column list with row
                      dividers has no row-packing to go ragged and reads
                      cleaner for reference content besides. */}
                  <div style={{ borderRadius: 8, border: "1px solid hsl(var(--border))", overflow: "hidden" }}>
                    {items.map(({ route, label, icon: Icon, color, doThis, check }, i) => (
                      <a
                        key={route}
                        href={route}
                        style={{
                          display: "flex", gap: 12, padding: "12px 14px",
                          background: "hsl(var(--card))",
                          borderTop: i === 0 ? "none" : "1px solid hsl(var(--border))",
                          textDecoration: "none",
                        }}
                      >
                        <div style={{
                          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          background: `${color}18`, border: `1px solid ${color}30`,
                        }}>
                          <Icon style={{ width: 15, height: 15, color }} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 3 }}>
                            {label}
                            <span style={{ fontSize: 11, color: "var(--text-3)", marginLeft: 8, fontWeight: 400 }}>{route}</span>
                          </div>
                          <p style={{ fontSize: 12, color: "var(--text-2)", lineHeight: 1.5, margin: "0 0 4px" }}>{doThis}</p>
                          <p style={{ fontSize: 11, color: "var(--text-3)", lineHeight: 1.5, margin: 0 }}>
                            <span style={{ color: "#34D399", fontWeight: 600 }}>Check: </span>{check}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Platform Reference */}
          <section id="help-platform-reference" style={{ ...CARD, scrollMarginTop: 16 }}>
            <h2 style={SECTION_TITLE}>📖 Platform Reference</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 8 }}>Unified Score</div>
                <p style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.6, marginBottom: 8 }}>
                  Combines retrieval quality, answer quality, faithfulness, latency, and cost into one deployment decision.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 11 }}>
                  <div><span style={{ color: "#34D399", fontWeight: 700 }}>≥ 0.85</span> <span style={{ color: "var(--text-3)" }}>— Automatic Deployment</span></div>
                  <div><span style={{ color: "#FBBF24", fontWeight: 700 }}>0.70–0.84</span> <span style={{ color: "var(--text-3)" }}>— Human Approval</span></div>
                  <div><span style={{ color: "#F87171", fontWeight: 700 }}>&lt; 0.70</span> <span style={{ color: "var(--text-3)" }}>— Improvement Required</span></div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 8 }}>Chunking Strategies</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {CHUNKING_STRATEGIES.map((s) => (
                    <div key={s} style={{ fontSize: 12, color: "var(--text-3)" }}>• {s}</div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 8 }}>Retrieval Pipeline</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {RETRIEVAL_PIPELINE.map((s) => (
                    <div key={s} style={{ fontSize: 12, color: "var(--text-3)" }}>• {s}</div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 8 }}>Supported File Types</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {FILE_TYPES.map((f) => (
                    <span key={f} style={{
                      fontSize: 11, color: "var(--text-2)", background: "rgba(15,23,42,0.06)",
                      border: "1px solid hsl(var(--border))", borderRadius: 6, padding: "3px 8px",
                    }}>{f}</span>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 8 }}>Deployment Workflow</div>
                <p style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.6 }}>
                  Development → Evaluation → Human Approval → Production
                </p>
              </div>
            </div>
          </section>

          {/* Troubleshooting */}
          <section id="help-troubleshooting" style={{ ...CARD, scrollMarginTop: 16 }}>
            <h2 style={SECTION_TITLE}>❓ Troubleshooting</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              {q !== "" && filteredTroubleshooting.length === 0 && (
                <p style={{ fontSize: 12, color: "var(--text-3)", gridColumn: "1 / -1" }}>No topics match &quot;{query}&quot;.</p>
              )}
              {filteredTroubleshooting.map(({ title, icon: Icon, color, items }) => (
                <div key={title}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <Icon style={{ width: 14, height: 14, color }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)" }}>{title}</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {items.map((it) => (
                      <div key={it} style={{ fontSize: 12, color: "var(--text-3)" }}>• {it}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section id="help-faq" style={{ ...CARD, scrollMarginTop: 16 }}>
            <h2 style={SECTION_TITLE}>❔ Frequently Asked Questions</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {q !== "" && filteredFaqs.length === 0 && (
                <p style={{ fontSize: 12, color: "var(--text-3)" }}>No questions match &quot;{query}&quot;.</p>
              )}
              {/* Accordion, not always-open paragraphs (Redesign Phase 6,
                  07-Aug-2026) -- same 7 real questions/answers, collapsed by
                  default so the page doesn't render all 7 full answers at
                  once. */}
              {filteredFaqs.map(({ q: question, a }) => {
                const isOpen = openFaq === question;
                return (
                  <div key={question} style={{ borderBottom: "1px solid hsl(var(--border))" }}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : question)}
                      aria-expanded={isOpen}
                      style={{
                        width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
                        padding: "12px 0", background: "transparent", border: "none", cursor: "pointer", textAlign: "left",
                      }}
                    >
                      <span style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                        <HelpCircle style={{ width: 15, height: 15, color: "#0EA5E9", flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
                        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-1)" }}>{question}</span>
                      </span>
                      <ChevronDown
                        style={{ width: 15, height: 15, color: "var(--text-3)", flexShrink: 0, transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 150ms" }}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p style={{ fontSize: 13, color: "var(--text-3)", lineHeight: 1.6, margin: "0 0 14px 25px" }}>{a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {tab === "guide" && <UserGuideViewer content={userGuideContent} />}

      {tab === "developer" && (
        <>
          <section style={CARD}>
            <h2 style={SECTION_TITLE}>🛠 Developer Tools</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
              {DEVELOPER_TOOLS.map((item) => <ExternalLinkCard key={item.href} {...item} />)}
            </div>
          </section>

          <section style={CARD}>
            <h2 style={SECTION_TITLE}>🏗 Architecture</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
              {ARCHITECTURE_PAGES.map((item) => <LinkCard key={item.route} {...item} />)}
            </div>
          </section>

          <section style={{ ...CARD, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={SECTION_TITLE}>📞 Support</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Users style={{ width: 15, height: 15, color: "#0EA5E9" }} />
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>Engineering Team — internal Slack/Teams</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <GitPullRequest style={{ width: 15, height: 15, color: "#EA580C" }} />
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>Report an Issue — GitHub Issues</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Mail style={{ width: 15, height: 15, color: "#34D399" }} />
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>Email — engineering support</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <MessageCircle style={{ width: 15, height: 15, color: "#F59E0B" }} />
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>Community — team workspace</span>
              </div>
            </div>
          </section>
        </>
      )}

      {tab === "governance" && (
        <section style={CARD}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10, marginBottom: 16,
            padding: "10px 14px", borderRadius: 8,
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
          }}>
            <Lock style={{ width: 15, height: 15, color: "#F87171", flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: "#FCA5A5" }}>
              Internal engineering documentation — for contributors and administrators, not end users.
            </span>
          </div>
          <h2 style={SECTION_TITLE}>Engineering Governance</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
            {GOVERNANCE_DOCS.map(({ label, path }) => (
              <div
                key={path}
                style={{
                  padding: "8px 12px", borderRadius: 6, fontSize: 12, color: "var(--text-3)",
                  background: "rgba(15,23,42,0.04)", border: "1px solid hsl(var(--border))",
                }}
              >
                <div style={{ fontWeight: 600, color: "var(--text-1)", marginBottom: 2 }}>{label}</div>
                <code style={{ fontSize: 10, color: "var(--text-3)" }}>{path}</code>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Timestamp footer */}
      <p style={{ fontSize: 11, color: "var(--text-3)", textAlign: "center" }}>
        <Clock style={{ width: 11, height: 11, display: "inline", marginRight: 4, verticalAlign: "-1px" }} />
        Last updated 31-Jul-2026
      </p>
    </div>
  );
}
