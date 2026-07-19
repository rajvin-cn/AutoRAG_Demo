"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  FlaskConical,
  CheckCircle2,
  ChevronRight,
  Database,
  UploadCloud,
  Search,
  LayoutGrid,
  Gauge,
  Rocket,
  Server,
} from "lucide-react";

/* ─── Demo credentials ───────────────────────────────────────────── */
const DEMO_EMAIL = "demo@autorag.dev";
const DEMO_PASS = "AutoRAG@2026";

// 20-Jul-2026 enterprise redesign refinement pass -- these 6 map to real
// platform capabilities, not generic marketing copy (9-Agent = the actual
// LangGraph loop, Hybrid Retrieval + Reranking = the real 4-stage retrieval
// stack, Unified Evaluation Score = the actual deployment gate formula).
const FEATURES = [
  "Autonomous 9-Agent Workflow",
  "Hybrid Retrieval + Reranking",
  "Enterprise Guardrails",
  "Unified Evaluation Score",
  "Advanced Chunking",
  "Production Observability",
];

// Sourced from project documentation (CLAUDE.md / API_SPEC / frontend_design.md)
// rather than invented marketing numbers.
const STATS = [
  { value: "9", label: "Autonomous Agents" },
  { value: "25+", label: "REST APIs" },
  { value: "36", label: "Enterprise Screens" },
  { value: "50+", label: "Evaluation Metrics" },
  { value: "3", label: "Chunking Strategies" },
];

// One-line identity strip, shown as a badge + inline list above the diagram.
const IDENTITY_ITEMS = [
  "9 AI Agents",
  "Hybrid Retrieval",
  "Advanced Chunking",
  "Unified Score",
  "Enterprise Guardrails",
];

/* Real pipeline stages, left to right -- not a decorative graphic. Renamed
 * 20-Jul-2026 to match the platform's actual architecture vocabulary
 * (CLAUDE.md's ingestion -> retrieval -> orchestration -> evaluation ->
 * deployment flow) instead of generic infra terms like "Vector DB"/"LLM". */
const PIPELINE_STAGES = [
  { label: "Knowledge Sources", icon: Database },
  { label: "Ingestion Agent", icon: UploadCloud },
  { label: "Retrieval Pipeline", icon: Search },
  { label: "9-Agent Orchestrator", icon: LayoutGrid, accent: true },
  { label: "Evaluation Engine", icon: Gauge },
  { label: "Deployment", icon: Rocket },
  { label: "Production", icon: Server },
];

// The actual 9 LangGraph nodes (CLAUDE.md §1) -- shown as a compact chip
// row under the orchestrator stage so the platform's real differentiator
// (9 named, specialized agents, not a black box) is legible at a glance.
// Grouped by lifecycle stage per 20-Jul-2026 feedback ("users understand
// grouping instantly") -- Ingest -> Build/Retrieve -> Evaluate/Observe ->
// Diagnose/Improve -> Deploy, mirroring the sidebar's own 5-section IA
// (lib/nav.ts: Build/Retrieve/Quality/Release/Platform).
const NINE_AGENTS = [
  { label: "Ingestion", color: "emerald" },
  { label: "Query Rewriter", color: "emerald" },
  { label: "Builder", color: "blue" },
  { label: "Context Compressor", color: "blue" },
  { label: "Evaluator", color: "violet" },
  { label: "Observer", color: "violet" },
  { label: "Diagnoser", color: "amber" },
  { label: "Improver", color: "amber" },
  { label: "Deployer", color: "rose" },
] as const;

const AGENT_COLOR_CLASSES: Record<string, string> = {
  emerald: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  blue: "border-blue-500/25 bg-blue-500/10 text-blue-400",
  violet: "border-violet-500/25 bg-violet-500/10 text-violet-400",
  amber: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  rose: "border-rose-500/25 bg-rose-500/10 text-rose-400",
};

// Small, low-key line -- enterprise buyers scan for these (20-Jul-2026 feedback).
const TRUST_INDICATORS = ["SOC 2 Ready", "PII Protected", "99.9% Uptime", "25+ APIs"];

/* ─── Architecture strip — compact horizontal pipeline diagram ───────
 * Enterprise-SaaS "how it works" summary (Stripe/Linear-style connected
 * node strip), not a literal isometric render -- restrained per the
 * "no cyberpunk, no glow" brief. The 9-Agent Platform node carries the
 * one accent color; everything else is neutral. */
// 20-Jul-2026: explicit override of this page's earlier no-animation
// decision -- user asked directly for a glow that travels the pipeline in
// a continuous loop ("the platform is alive"). Pure-CSS keyframe, staggered
// per node via animationDelay -- one shared 14s cycle (7 stages x 2s each),
// no JS interval/state needed. Respects prefers-reduced-motion.
const FLOW_CYCLE_SECONDS = PIPELINE_STAGES.length * 2;

function ArchitectureStrip() {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-3">
      <style>{`
        @keyframes autorag-flow-pulse {
          0% { opacity: 0; transform: scale(1); }
          3% { opacity: 1; transform: scale(1.18); }
          11% { opacity: 1; transform: scale(1.05); }
          16% { opacity: 0; transform: scale(1); }
          100% { opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .autorag-flow-glow { animation: none !important; opacity: 0 !important; }
        }
      `}</style>
      <div className="flex items-start">
        {PIPELINE_STAGES.map((s, i) => (
          <div key={s.label} className="flex flex-1 items-start last:flex-none">
            <div className="flex w-[72px] flex-col items-center gap-2 text-center">
              <div
                className={[
                  "relative flex shrink-0 items-center justify-center rounded-full border shadow-sm",
                  s.accent
                    ? "h-11 w-11 border-orange-500/50 bg-orange-500/15 text-orange-400 shadow-[0_0_16px_2px_rgba(249,115,22,0.35)] ring-2 ring-orange-500/20"
                    : "h-9 w-9 border-white/10 bg-white/[0.04] text-slate-400",
                ].join(" ")}
              >
                {/* Traveling glow -- one pulse per 14s loop, offset 2s per stage */}
                <span
                  className="autorag-flow-glow pointer-events-none absolute inset-[-4px] rounded-full"
                  style={{
                    animation: `autorag-flow-pulse ${FLOW_CYCLE_SECONDS}s ease-in-out infinite`,
                    animationDelay: `${i * 2}s`,
                    boxShadow: s.accent
                      ? "0 0 20px 5px rgba(249,115,22,0.55)"
                      : "0 0 14px 3px rgba(96,165,250,0.45)",
                  }}
                  aria-hidden="true"
                />
                <s.icon className={["relative", s.accent ? "h-5 w-5" : "h-4 w-4"].join(" ")} aria-hidden="true" />
              </div>
              <span className={s.accent ? "text-[9px] font-semibold leading-tight text-orange-400/90" : "text-[9px] font-medium leading-tight text-slate-500"}>
                {s.label}
              </span>
            </div>
            {i < PIPELINE_STAGES.length - 1 && (
              <div className="mt-[18px] flex flex-1 items-center">
                <div className="h-px flex-1 bg-white/[0.08]" aria-hidden="true" />
                <ChevronRight className="h-3 w-3 shrink-0 text-white/20" aria-hidden="true" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* The real 9 agents behind "9-Agent Orchestrator" above -- the
          differentiator, made legible rather than left as one abstract box.
          Color-coded by lifecycle stage (see AGENT_COLOR_CLASSES) so the
          grouping reads instantly, not as one undifferentiated grey list. */}
      <div className="mt-2.5 border-t border-white/[0.06] pt-2">
        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
          9 specialized agents
        </p>
        <div className="flex flex-wrap gap-1.5">
          {NINE_AGENTS.map((a) => (
            <span
              key={a.label}
              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${AGENT_COLOR_CLASSES[a.color]}`}
            >
              {a.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Checkbox — matches spec ("Checkbox: Remember me"), not a toggle ── */
function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 select-none">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={onChange}
        className={[
          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors duration-150",
          checked
            ? "border-blue-500 bg-blue-500"
            : "border-white/25 bg-white/[0.04] hover:border-white/40",
        ].join(" ")}
      >
        {checked && (
          <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2 6l2.5 2.5L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <span className="text-[12px] text-slate-400">{label}</span>
    </label>
  );
}

/* ─── Static 9-node loop background ───────────────────────────────────
 * Replaces the earlier generic network graphic (19-Jul-2026 review: "hint
 * at the 9-agent loop architecture rather than a generic network"). Nine
 * nodes on a ring, connected in a closed loop -- Ingestion through
 * Deployer -- at very low opacity, purely atmospheric, not a literal
 * diagram (that lives on /workflow). This decorative backdrop stays static;
 * the page's original 18-Jul-2026 no-animation decision was explicitly
 * overridden 20-Jul-2026 for the ArchitectureStrip's traveling glow only
 * (see FLOW_CYCLE_SECONDS above) -- not a blanket reversal. */
function WorkflowBackdrop() {
  const CENTER = 300;
  const CY = 420;
  const RADIUS = 210;
  const NODE_COUNT = 9;
  const nodes = Array.from({ length: NODE_COUNT }, (_, i) => {
    const angle = (i / NODE_COUNT) * 2 * Math.PI - Math.PI / 2;
    return { x: CENTER + RADIUS * Math.cos(angle), y: CY + RADIUS * Math.sin(angle) };
  });

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.05]"
      viewBox="0 0 600 800"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#F97316" strokeWidth="1">
        {nodes.map((n, i) => {
          const next = nodes[(i + 1) % NODE_COUNT];
          return <line key={i} x1={n.x} y1={n.y} x2={next.x} y2={next.y} />;
        })}
      </g>
      <g fill="#F97316">
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={i === 0 ? 5 : 3.5} />
        ))}
        <circle cx={CENTER} cy={CY} r="3" opacity="0.6" />
      </g>
    </svg>
  );
}

/* ─── Static hexagon texture (no animation) ───────────────────────────
 * 20-Jul-2026 feedback: "background still a little empty." Considered
 * animated particles / a moving glow, but this page has a deliberate,
 * documented no-motion decision (18-Jul-2026) -- keeping this static,
 * ~4% opacity, tiling behind everything. Echoes the hexagon logo mark. */
function HexTexture() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04]" aria-hidden="true">
      <defs>
        <pattern id="hex-grid" width="56" height="97" patternUnits="userSpaceOnUse" patternTransform="scale(1)">
          <path
            d="M28 0L56 16v32L28 64 0 48V16z"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1"
          />
          <path
            d="M28 64l28 16v32L28 96 0 80V64z"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hex-grid)" />
    </svg>
  );
}

/* ─── Main page ──────────────────────────────────────────────────── */
export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASS);
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(useEmail: string, usePass: string) {
    setError(null);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    if (useEmail === DEMO_EMAIL && usePass === DEMO_PASS) {
      document.cookie = "autorag-demo-session=1; path=/; max-age=86400";
      router.push("/dashboard");
      return;
    }
    setError("Invalid credentials. Demo credentials are pre-filled above.");
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submit(email, password);
  }

  async function handleDemoLogin() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    await submit(DEMO_EMAIL, DEMO_PASS);
  }

  return (
    /* Single continuous dark canvas (18-Jul-2026, ~10-15% lighter than the
     * first dark pass) — left and right read as one space, not a hard
     * dark/white split. The login card is a distinctly lighter glass
     * surface floating on top, not a separate white panel. */
    <div
      className="relative flex h-screen w-screen overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0B0F1A 0%, #131B2E 55%, #1E293B 100%)",
      }}
    >
      {/* ── LEFT — brand / value proposition, 65%, static, no scroll ──── */}
      <div className="relative hidden w-[65%] flex-col overflow-hidden px-12 py-5 xl:px-16 lg:flex">
        <HexTexture />
        <WorkflowBackdrop />
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #F97316, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex h-full flex-col justify-center">
          {/* Logo — simple hexagon mark (20-Jul-2026 enterprise redesign brief).
              "AutoRAG" not "AutoRAG Architect" here -- full name stays in the
              browser tab, dashboard, and docs. */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 ring-1 ring-orange-500/30">
              <svg className="h-5 w-5 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5v-10z" />
              </svg>
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <p className="text-xl font-bold tracking-tight text-white">AutoRAG</p>
                <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-1.5 py-[1px] text-[10px] font-semibold text-orange-400">
                  v3.0
                </span>
              </div>
              <p className="text-[13px] font-medium text-slate-400">Enterprise AI Platform</p>
            </div>
          </div>

          <div className="mt-4 border-t border-white/[0.06]" aria-hidden="true" />

          {/* Heading — now the largest, dominant element on the page */}
          <div className="mt-4">
            <h1 className="text-3xl xl:text-4xl font-extrabold leading-[1.12] text-white">
              Build Autonomous{" "}
              <span
                style={{
                  background: "linear-gradient(90deg,#60A5FA,#818CF8)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Enterprise RAG Systems
              </span>
              .
            </h1>
            <p className="mt-2.5 max-w-lg text-[14px] leading-snug text-slate-400">
              Design, evaluate, continuously improve, and deploy enterprise
              Retrieval-Augmented Generation systems with autonomous AI
              agents, advanced retrieval, enterprise guardrails, and
              production observability.
            </p>
          </div>

          {/* Identity badge — "what makes AutoRAG unique," at a glance */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-orange-400">
              Autonomous RAG Platform
            </span>
            <span className="text-slate-700" aria-hidden="true">&bull;</span>
            {IDENTITY_ITEMS.map((item, i) => (
              <span key={item} className="flex items-center gap-2 text-[12px] text-slate-400">
                {item}
                {i < IDENTITY_ITEMS.length - 1 && <span className="text-slate-700" aria-hidden="true">&bull;</span>}
              </span>
            ))}
          </div>

          {/* Center illustration — real pipeline stages, not decorative */}
          <div className="mt-3">
            <ArchitectureStrip />
          </div>

          {/* Feature grid — 6 items, 2 columns */}
          <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2 text-[13px] text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-orange-500" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>

          {/* Stats — 5 real numbers sourced from project documentation */}
          <div className="mt-3 grid grid-cols-5 gap-3 border-t border-white/10 pt-2.5">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-xl font-bold text-white">{s.value}</p>
                <p className="mt-0.5 text-[9px] leading-tight text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Trust indicators — small, low-key, enterprise buyers scan for these */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            {TRUST_INDICATORS.map((t, i) => (
              <span key={t} className="flex items-center gap-2 text-[10px] text-slate-600">
                {t}
                {i < TRUST_INDICATORS.length - 1 && <span aria-hidden="true">&bull;</span>}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT — login card, 35%, distinctly lighter glass surface ──
          Footer moved into normal flow below the card (was `absolute
          bottom-*`) -- at the narrower 35% width, "Privacy Policy" /
          "Terms of Service" spelled out in full wrapped to 2 lines and
          clipped against the fixed-height, non-scrolling column. Normal
          flow can never clip; overflow-y-auto is a pure safety net now,
          not load-bearing. */}
      <div className="relative flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-8 py-5 lg:w-[35%]">
        {/* Mobile brand (left panel hidden below lg) */}
        <div className="mb-4 flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/15 ring-1 ring-orange-500/30">
            <svg className="h-4 w-4 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5v-10z" />
            </svg>
          </div>
          <span className="font-bold text-orange-500">AutoRAG</span>
        </div>

        {/* Login card — 16px rounded corners, extremely subtle glass surface. */}
        <div
          className="w-full max-w-[480px] rounded-2xl border border-white/10 p-7 shadow-2xl"
          style={{ background: "rgba(43,54,72,0.85)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
        >
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
            <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-1.5 py-[1px] text-[9px] font-semibold text-orange-400">
              Enterprise Edition &middot; v3.0
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-slate-400">Sign in to continue to your AutoRAG workspace.</p>

          <div className="mt-2 flex items-center gap-1.5">
            <FlaskConical className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
            <p className="text-[11px] text-slate-500">Enterprise AI Workspace</p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3">
            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="block text-[11px] font-semibold uppercase tracking-widest text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-white/15 bg-white/[0.06] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 outline-none transition-all duration-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/25"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-[11px] font-semibold uppercase tracking-widest text-slate-300">
                  Password
                </label>
                <button type="button" className="text-[11px] text-blue-400 transition-colors hover:text-blue-300">
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-white/[0.06] py-2.5 pl-9 pr-10 text-sm text-white placeholder-slate-400 outline-none transition-all duration-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-slate-300"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember */}
            <Checkbox checked={remember} onChange={() => setRemember((v) => !v)} label="Remember me" />

            {error && (
              <p className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-400" role="alert">
                {error}
              </p>
            )}

            {/* Sign in button — bright blue/indigo gradient (primary action) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all duration-150 hover:from-blue-500 hover:to-indigo-500 hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in&hellip;
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* OR divider */}
          <div className="my-3.5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] text-slate-500">OR</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* SSO -- reordered 20-Jul-2026: Demo Workspace (the one real,
              functional secondary action) is now the visually primary
              secondary button; Google is intentionally de-emphasized to a
              plain text-link style below it -- "since this is an enterprise
              platform, Google login should probably be secondary." It's
              also presentational (no OAuth wired up in this build). */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleDemoLogin()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] py-2.5 text-[13px] font-medium text-slate-200 transition-colors duration-150 hover:bg-white/[0.08] disabled:opacity-60"
            >
              <FlaskConical className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Use Demo Workspace
            </button>
            <button
              type="button"
              disabled
              title="Google sign-in is not connected in this build"
              className="flex w-full items-center justify-center gap-1.5 py-1 text-[12px] font-medium text-slate-500 opacity-70 cursor-not-allowed"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11A12 12 0 0 0 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.11C6.22 6.86 8.87 4.75 12 4.75z" />
              </svg>
              Continue with Google
            </button>
          </div>

          <p className="mt-4 text-center text-[13px] text-slate-400">
            Don&apos;t have an account?{" "}
            <a href="#" className="font-medium text-blue-400 transition-colors hover:text-blue-300">
              Request Access
            </a>
          </p>
        </div>

        {/* Footer — normal document flow (was `absolute bottom-*`, which
            clipped at this narrower 35% width -- see comment above). Primary
            line matches standard app-footer convention; Saffronyx demoted to
            a secondary credit line (19-Jul-2026). */}
        <div className="mt-4 flex flex-col items-center gap-1 px-6 text-center text-[11px] text-slate-500">
          <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>&copy; 2026 AutoRAG Architect</span>
            <span className="text-slate-700" aria-hidden="true">&bull;</span>
            <a href="#" className="transition-colors hover:text-slate-300">Privacy Policy</a>
            <span className="text-slate-700" aria-hidden="true">&bull;</span>
            <a href="#" className="transition-colors hover:text-slate-300">Terms of Service</a>
            <span className="text-slate-700" aria-hidden="true">&bull;</span>
            <a href="#" className="transition-colors hover:text-slate-300">Documentation</a>
          </span>
          <span className="text-[10px] leading-relaxed text-slate-500">
            Powered by Saffronyx AI Engineering
          </span>
          <span className="text-[9px] leading-relaxed text-slate-700">
            Enterprise AI Platform &middot; Version 3.0
          </span>
        </div>
      </div>
    </div>
  );
}
