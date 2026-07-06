"use client";

import { useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, FlaskConical, ShieldCheck, Cloud, Users, Zap } from "lucide-react";

/* ─── Demo credentials ──────────────────────────────────────────── */
const DEMO_EMAIL = "demo@autorag.dev";
const DEMO_PASS = "AutoRAG@2026";

/* ─── 9-Agent loop SVG diagram ──────────────────────────────────── */
function NineAgentDiagram() {
  const cx = 120;
  const cy = 120;
  const r = 90;
  const agents = [
    { label: "Ingest", short: "I" },
    { label: "Rewrite", short: "RW" },
    { label: "Build", short: "B" },
    { label: "Compress", short: "C" },
    { label: "Evaluate", short: "E" },
    { label: "Observe", short: "O" },
    { label: "Diagnose", short: "D" },
    { label: "Improve", short: "Im" },
    { label: "Deploy", short: "Dp" },
  ];

  return (
    <svg viewBox="0 0 240 240" className="w-full max-w-[240px] mx-auto" aria-hidden="true">
      {/* Orbit ring */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#3730a3" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
      {/* Center core */}
      <circle cx={cx} cy={cy} r={22} fill="#1e1b4b" stroke="#6d28d9" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={16} fill="#2e1065" opacity="0.8" />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="#a78bfa" fontSize="7" fontWeight="700" fontFamily="Inter,sans-serif">
        AutoRAG
      </text>
      {/* Agent nodes */}
      {agents.map((agent, i) => {
        const angle = (i / agents.length) * 2 * Math.PI - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        const isActive = i === 0 || i === 4;
        return (
          <g key={agent.label}>
            {isActive && (
              <circle cx={x} cy={y} r={14} fill="#6d28d9" opacity="0.2">
                <animate attributeName="r" values="14;18;14" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.2;0.05;0.2" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle
              cx={x}
              cy={y}
              r={12}
              fill={isActive ? "#4c1d95" : "#1e1b4b"}
              stroke={isActive ? "#7c3aed" : "#3730a3"}
              strokeWidth="1.2"
            />
            <text x={x} y={y + 3} textAnchor="middle" fill={isActive ? "#c4b5fd" : "#6d28d9"} fontSize="5.5" fontWeight="600" fontFamily="Inter,sans-serif">
              {agent.short}
            </text>
          </g>
        );
      })}
      {/* Arrow connectors (shortened arcs) */}
      {agents.map((_, i) => {
        const a1 = (i / agents.length) * 2 * Math.PI - Math.PI / 2;
        const a2 = ((i + 1) / agents.length) * 2 * Math.PI - Math.PI / 2;
        const x1 = cx + (r + 14) * Math.cos(a1);
        const y1 = cy + (r + 14) * Math.sin(a1);
        const x2 = cx + (r + 14) * Math.cos(a2);
        const y2 = cy + (r + 14) * Math.sin(a2);
        return (
          <path
            key={i}
            d={`M${x1} ${y1} A${r + 14} ${r + 14} 0 0 1 ${x2} ${y2}`}
            fill="none"
            stroke="#4c1d95"
            strokeWidth="0.8"
            opacity="0.4"
            markerEnd="url(#arr)"
          />
        );
      })}
      <defs>
        <marker id="arr" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0,0 L0,4 L4,2 z" fill="#7c3aed" opacity="0.6" />
        </marker>
      </defs>
    </svg>
  );
}

/* ─── Trust badge ────────────────────────────────────────────────── */
function TrustBadge({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2 text-slate-400">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
        <Icon className="h-3.5 w-3.5 text-violet-400" />
      </div>
      <span className="text-[11px] font-medium">{label}</span>
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────────────── */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASS);
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function fillDemo() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));

    if (email === DEMO_EMAIL && password === DEMO_PASS) {
      document.cookie = "autorag-demo-session=1; path=/; max-age=86400";
      router.push("/dashboard");
      return;
    }
    setError("Invalid credentials. Use the Demo Login button to explore.");
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen">
      {/* ── LEFT PANEL — marketing ────────────────────────────────── */}
      <div
        className="relative hidden lg:flex lg:w-[55%] xl:w-[58%] flex-col justify-between overflow-hidden px-12 py-10"
        style={{ background: "linear-gradient(135deg, #050818 0%, #0a0f2e 40%, #0e0a24 100%)" }}
      >
        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(109,40,217,0.18) 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%)" }}
        />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/20 ring-1 ring-violet-500/30">
            <svg className="h-5 w-5 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="leading-none">
            <p className="text-sm font-bold text-orange-400">AutoRAG</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Enterprise RAG Platform</p>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-violet-400 mb-3">Autonomous 9-Agent Loop</p>
            <h1 className="text-4xl font-bold leading-tight text-slate-50">
              Build.{" "}
              <span style={{ background: "linear-gradient(90deg, #a78bfa, #60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Evaluate.
              </span>
              <br />
              <span style={{ background: "linear-gradient(90deg, #60a5fa, #34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Improve.
              </span>{" "}
              Deploy.
            </h1>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-sm">
              AutoRAG Architect is the only platform that autonomously builds, evaluates, and self-improves RAG pipelines — no manual hyperparameter tuning required.
            </p>
          </div>

          {/* 9-Agent diagram */}
          <div className="flex justify-center">
            <NineAgentDiagram />
          </div>

          {/* Trust indicators */}
          <div className="grid grid-cols-3 gap-3">
            <TrustBadge icon={ShieldCheck} label="Enterprise Grade" />
            <TrustBadge icon={Cloud} label="Cloud Native" />
            <TrustBadge icon={Zap} label="AI Powered" />
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-[11px] text-slate-600">
            &copy; 2026 <span className="font-semibold text-orange-500">AutoRAG Architect</span> &mdash; All rights reserved
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL — form ────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center bg-[#030712] px-6 py-12 sm:px-10">
        {/* Mobile brand */}
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600/20 ring-1 ring-violet-500/30">
            <svg className="h-4 w-4 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <p className="text-sm font-bold text-orange-400">AutoRAG Architect</p>
        </div>

        <div className="w-full max-w-[400px] space-y-6">
          {/* Heading */}
          <div>
            <h2 className="text-2xl font-bold text-slate-50">Welcome Back</h2>
            <p className="mt-1 text-sm text-slate-500">Sign in to your enterprise RAG platform</p>
          </div>

          {/* Demo credentials hint */}
          <div className="flex items-start gap-2.5 rounded-lg border border-violet-500/20 bg-violet-500/5 px-3 py-2.5">
            <FlaskConical className="h-3.5 w-3.5 text-violet-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-[11px] text-slate-400 leading-relaxed">
              <span className="font-semibold text-violet-300">Demo credentials pre-filled.</span>
              {" "}Click <span className="font-semibold text-slate-200">Sign In</span> to explore the platform, or use the Demo Login button below.
            </div>
          </div>

          {/* Form */}
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wide text-slate-400">
                Email Address
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                  <Mail className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-line bg-bg-card py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wide text-slate-400">
                  Password
                </label>
                <button
                  type="button"
                  className="text-[11px] text-violet-400 hover:text-violet-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                  <Lock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </div>
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full rounded-lg border border-line bg-bg-card py-2.5 pl-10 pr-10 text-sm text-slate-200 placeholder-slate-600 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="checkbox"
                aria-checked={remember}
                onClick={() => setRemember((v) => !v)}
                className={[
                  "h-4 w-4 rounded border transition-colors shrink-0",
                  remember
                    ? "bg-violet-600 border-violet-600"
                    : "bg-transparent border-line hover:border-violet-500",
                ].join(" ")}
              >
                {remember && (
                  <svg viewBox="0 0 12 12" className="h-full w-full p-0.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 6l3 3 5-5" />
                  </svg>
                )}
              </button>
              <span className="text-xs text-slate-400">Remember me for 30 days</span>
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-400" role="alert">
                {error}
              </p>
            )}

            {/* Sign in */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : null}
              Sign In &rarr;
            </button>
          </form>

          {/* OR divider */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-line" />
            <span className="text-[11px] text-slate-600">OR</span>
            <div className="flex-1 border-t border-line" />
          </div>

          {/* Demo login */}
          <button
            type="button"
            onClick={fillDemo}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/5 py-2.5 text-sm font-medium text-violet-300 transition hover:bg-violet-500/10 hover:border-violet-500/50"
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            Demo Login
          </button>

          {/* Sign up link */}
          <p className="text-center text-xs text-slate-500">
            {"Don't have an account? "}
            <a href="#" className="text-violet-400 hover:text-violet-300 transition-colors font-medium">
              Request Access
            </a>
          </p>

          {/* Trust badges */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            {[
              { icon: ShieldCheck, label: "SOC 2 Compliant" },
              { icon: Lock, label: "Enterprise Security" },
              { icon: Users, label: "RBAC Access Control" },
              { icon: Zap, label: "99.9% Uptime SLA" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 rounded-lg border border-line bg-bg-card px-3 py-2">
                <Icon className="h-3.5 w-3.5 text-violet-400 shrink-0" aria-hidden="true" />
                <span className="text-[11px] text-slate-500">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 flex items-center gap-4 text-[11px] text-slate-600">
          <a href="#" className="hover:text-slate-400 transition-colors">Privacy Policy</a>
          <span>&bull;</span>
          <a href="#" className="hover:text-slate-400 transition-colors">Terms of Service</a>
          <span>&bull;</span>
          <a href="#" className="hover:text-slate-400 transition-colors">Contact Support</a>
        </div>
      </div>
    </div>
  );
}
