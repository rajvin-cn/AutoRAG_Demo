"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  FlaskConical,
  ArrowLeft,
  Bot,
  Network,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Database,
  Sparkles,
  Cpu,
  FileCheck,
  Award,
  Activity,
  ShieldAlert,
  Zap,
  GitBranch,
} from "lucide-react";

/* ─── Demo-mode authentication (deliberate, documented — 20-Jul-2026) ───
 * This page intentionally does NOT call Supabase auth. It's a fixed-string
 * comparison against DEMO_EMAIL/DEMO_PASS below, setting a plain
 * `autorag-demo-session` cookie on match, which `middleware.ts` explicitly
 * honors as a demo-team bypass. Typing a real, Supabase-registered
 * email/password here will NOT authenticate — only these two exact values
 * work.
 *
 * A fully real, tested `LoginForm.tsx` component exists
 * (`components/auth/LoginForm.tsx`, calls `supabase.auth.signInWithPassword`)
 * and is NOT used here — Signup and Forgot Password both wire to real
 * Supabase (`SignupForm`, `ForgotPasswordForm`), making this page the one
 * intentional exception.
 *
 * 25-Jul-2026: redesigned to match the public landing page's (then-light)
 * theme. 31-Jul-2026: the landing page itself was converted to a dark theme
 * (bg-dark-mesh, slate-950 cards) after this page was built, leaving this
 * page's light styling stale/inconsistent — re-synced to match here. The
 * auth logic below is unchanged throughout both passes. A left info panel
 * was reintroduced (static, no animation, real facts only) after the
 * card-only version read as too sparse.
 */
const DEMO_EMAIL = "demo@autorag.dev";
const DEMO_PASS = "AutoRAG@2026";

// Real facts, matching lib/marketing-data.ts's STATS_DATA — no invented numbers.
const STATS = [
  { value: "9", label: "Autonomous Agents", desc: "Automate ingestion, evaluation, and deployment", icon: Bot },
  { value: "46", label: "REST Endpoints", desc: "Integrate AutoRAG into your applications", icon: Network },
  { value: "4", label: "Retrieval Stages", desc: "Dense, hybrid, reranked, and HyDE retrieval", icon: Layers },
  { value: "0.85", label: "Auto-Deploy Gate", desc: "Minimum score for automatic production deployment", icon: ShieldCheck },
];

const NINE_AGENTS = [
  { label: "Ingestion", icon: Database },
  { label: "Query Rewriter", icon: Sparkles },
  { label: "Builder", icon: Cpu },
  { label: "Context Compressor", icon: FileCheck },
  { label: "Evaluator", icon: Award },
  { label: "Observer", icon: Activity },
  { label: "Diagnoser", icon: ShieldAlert },
  { label: "Improver", icon: Zap },
  { label: "Deployer", icon: GitBranch },
];

const TRUST_INDICATORS = [
  "PII masked before every LLM call",
  "Faithfulness < 0.70 hard-blocks deployment",
  "INSERT-only audit trail",
];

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
          checked ? "border-amber-500 bg-amber-500" : "border-slate-300 bg-white hover:border-slate-400",
        ].join(" ")}
      >
        {checked && (
          <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2 6l2.5 2.5L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <span className="text-[12px] text-slate-600">{label}</span>
    </label>
  );
}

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
    <div className="relative flex min-h-screen w-full items-center justify-center bg-dark-mesh px-4 pb-8 pt-14 lg:px-12 lg:pt-10">
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

      <Link
        href="/"
        className="absolute left-6 top-6 z-10 flex items-center gap-1.5 text-[13px] font-semibold text-stone-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Back to AutoRAG Architect landing page</span>
      </Link>

      <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_minmax(0,420px)] lg:gap-16">
        {/* ── LEFT — static info panel, real facts only, no animation ── */}
        <div className="hidden lg:block">
          <Image
            src="/AutoRAG_logo.png"
            alt="AutoRAG Architect"
            width={220}
            height={220}
            className="h-16 w-16 rounded-2xl object-cover object-[50%_28%] shadow-sm ring-1 ring-slate-700"
          />
          <span className="mt-3 block text-xl font-extrabold tracking-tight">
            <span className="text-orange-500">AutoRAG</span> <span className="text-white">Architect</span>
          </span>

          <h1 className="mt-4 text-2xl xl:text-3xl font-extrabold leading-[1.15] text-white">
            Your Pipelines, <br />
            <span className="text-gradient-primary">Watched Around the Clock</span>
          </h1>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-stone-300">
            Monitor, evaluate, improve, and deploy Retrieval-Augmented Generation pipelines with
            autonomous AI agents.
          </p>

          {/* Stats — compact, single row, no scroll */}
          <div className="mt-5 grid grid-cols-4 gap-2.5">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <s.icon className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <p className="mt-1 text-lg font-bold text-white">{s.value}</p>
                <p className="mt-0.5 text-[9.5px] leading-tight text-stone-400">{s.label}</p>
              </div>
            ))}
          </div>

          {/* 9 agents — one compact wrapped row, not a tall grid */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {NINE_AGENTS.map((a) => (
              <span
                key={a.label}
                className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[10.5px] font-medium text-amber-300"
              >
                <a.icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                {a.label}
              </span>
            ))}
          </div>

          {/* Trust indicators — compact inline row */}
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-white/10 pt-4">
            {TRUST_INDICATORS.map((t) => (
              <div key={t} className="flex items-center gap-1.5 text-[11px] font-medium text-stone-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT — login card ── */}
        <div className="w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
          <div
            className="h-1 w-full"
            style={{ background: "linear-gradient(90deg,#F97316,#F59E0B)" }}
            aria-hidden="true"
          />
          <div className="p-8 text-center">
            {/* Mobile-only logo (left panel hidden below lg) */}
            <Link href="/" className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
              <Image
                src="/AutoRAG_logo.png"
                alt=""
                width={220}
                height={220}
                className="h-9 w-9 rounded-lg object-cover object-[50%_28%] shadow-sm ring-1 ring-slate-700"
              />
              <span className="text-lg font-extrabold tracking-tight">
                <span className="text-orange-500">AutoRAG</span> <span className="text-white">Architect</span>
              </span>
            </Link>

            <h2 className="text-section-heading text-white">Welcome back</h2>
            <p className="mt-1 text-[13px] text-stone-400">Sign in to continue to your AutoRAG workspace.</p>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4 text-center">
              {/* Email */}
              <div className="space-y-1">
                <label htmlFor="email" className="block text-center text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" aria-hidden="true" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 pl-9 pr-3 text-center text-sm text-white placeholder-stone-500 outline-none transition-all duration-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="relative flex items-center justify-center">
                  <label htmlFor="password" className="block text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                    Password
                  </label>
                  <button type="button" className="absolute right-0 text-[11px] text-amber-400 transition-colors hover:text-amber-300">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" aria-hidden="true" />
                  <input
                    id="password"
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 pl-9 pr-10 text-center text-sm text-white placeholder-stone-500 outline-none transition-all duration-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 transition-colors hover:text-stone-300"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-center">
                <Checkbox checked={remember} onChange={() => setRemember((v) => !v)} label="Remember me" />
              </div>

              {error && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-center text-[12px] text-rose-300" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 py-2.5 text-sm font-bold text-white shadow-md shadow-amber-500/20 transition-all duration-150 hover:from-orange-600 hover:to-amber-600 hover:shadow-lg hover:shadow-amber-500/30 disabled:cursor-not-allowed disabled:opacity-60"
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

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-[11px] text-stone-500">OR</span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleDemoLogin()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 py-2.5 text-[13px] font-medium text-stone-300 transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60"
            >
              <FlaskConical className="h-4 w-4 text-stone-400" aria-hidden="true" />
              Explore Demo Workspace
            </button>
            {/* Copy deliberately doesn't claim "preconfigured pipelines/documents/datasets" --
                the one seeded pipeline (SEEDED_DEMO_PIPELINE_ID) is explicitly excluded from
                every user-facing count in DashboardView.tsx, so a fresh demo login is
                realistically an empty workspace the user builds in, not a populated showcase. */}
            <div className="mt-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-left">
              <p className="text-[11px] font-semibold text-stone-300">Demo Environment</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">
                Explore AutoRAG in a guided demo workspace — no account required. You&apos;ll create
                your first knowledge base, upload a sample document, build a retrieval pipeline, and
                evaluate the results just as you would in a real workspace.
              </p>
            </div>

            <p className="mt-5 text-center text-[13px] text-stone-400">
              New to AutoRAG?{" "}
              <Link href="/signup" className="font-medium text-amber-400 transition-colors hover:text-amber-300">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
