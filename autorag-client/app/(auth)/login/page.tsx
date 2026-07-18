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
} from "lucide-react";

/* ─── Demo credentials ───────────────────────────────────────────── */
const DEMO_EMAIL = "demo@autorag.dev";
const DEMO_PASS = "AutoRAG@2026";

// Trimmed from 8 to 4 (19-Jul-2026 review: "users come to this page to sign
// in, not to read a brochure").
const FEATURES = [
  "Autonomous Pipeline Builder",
  "Multi-Agent Workflow",
  "Continuous Evaluation",
  "Enterprise Observability",
];

const STATS = [
  { value: "9", label: "Autonomous Agents" },
  { value: "50+", label: "Quality Metrics" },
  { value: "SOC 2", label: "Enterprise Security" },
  { value: "24/7", label: "Production Ready" },
];

/* ─── Inline toggle switch (functional UI element, not decorative motion) ── */
function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={[
        "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
        on ? "bg-blue-500" : "bg-white/15",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200",
          on ? "left-[calc(100%-1.125rem)]" : "left-0.5",
        ].join(" ")}
      />
    </button>
  );
}

/* ─── Static 9-node loop background (no animation) ───────────────────
 * Replaces the earlier generic network graphic (19-Jul-2026 review: "hint
 * at the 9-agent loop architecture rather than a generic network"). Nine
 * nodes on a ring, connected in a closed loop -- Ingestion through
 * Deployer -- at very low opacity, purely atmospheric, not a literal
 * diagram (that lives on /workflow). Fixed, no motion, per the earlier
 * no-animation decision for this page (18-Jul-2026). */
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
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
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
      {/* ── LEFT — brand / value proposition, 50%, static ────────────── */}
      <div className="relative hidden w-1/2 flex-col overflow-hidden px-12 py-10 xl:px-16 lg:flex">
        <WorkflowBackdrop />
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #F97316, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex h-full flex-col">
          {/* Logo — de-emphasized to a small identifier (19-Jul-2026 review:
              "brand = who made it," last in the hierarchy, not competing
              with the headline). "AutoRAG" not "AutoRAG Architect" here --
              full name stays in the browser tab, dashboard, and docs. */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/15 ring-1 ring-orange-500/30">
              <svg className="h-4 w-4 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div className="leading-tight">
              <p className="text-[15px] font-semibold text-white">AutoRAG</p>
              <p className="text-[11px] text-slate-500">Enterprise AI Platform</p>
            </div>
          </div>

          <div className="mt-8 border-t border-white/[0.06]" aria-hidden="true" />

          {/* Heading — now the largest, dominant element on the page */}
          <div className="mt-8">
            <h1 className="text-6xl xl:text-7xl font-extrabold leading-[1.05] text-white">
              Build Intelligent{" "}
              <span
                style={{
                  background: "linear-gradient(90deg,#60A5FA,#818CF8)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                RAG Systems
              </span>
              <br />
              That Learn and Improve.
            </h1>
            <p className="mt-5 max-w-md text-lg text-slate-400">
              Build, evaluate, optimize, and deploy enterprise-grade
              Retrieval-Augmented Generation pipelines with autonomous AI
              agents and complete observability.
            </p>
          </div>

          {/* Feature list — orange checkmarks, small accent only */}
          <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2 text-base text-slate-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-orange-500" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>

          {/* Stats — pinned to bottom */}
          <div className="mt-auto grid grid-cols-4 gap-4 border-t border-white/10 pt-6">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-xl font-bold text-white">{s.value}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT — login card, 50%, distinctly lighter glass surface ── */}
      <div className="relative flex w-full flex-1 flex-col items-center justify-center px-6 py-10 lg:w-1/2">
        {/* Mobile brand (left panel hidden below lg) */}
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/15 ring-1 ring-orange-500/30">
            <svg className="h-4 w-4 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="font-bold text-orange-500">AutoRAG</span>
        </div>

        {/* Login card — widened to 540px (was cramped at 400px) and lightened
            ~5% over the page canvas so it separates without reading as a
            floating white panel (19-Jul-2026 review). */}
        <div
          className="w-full max-w-[560px] rounded-2xl border border-white/10 p-8 shadow-2xl"
          style={{ background: "rgba(43,54,72,0.85)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
        >
          <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
          <p className="mt-1 text-sm text-slate-400">Sign in to continue.</p>

          <div className="mt-3 flex items-center gap-1.5">
            <FlaskConical className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
            <p className="text-[11px] text-slate-500">Demo access enabled &middot; credentials pre-filled</p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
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
            <div className="flex items-center gap-2">
              <Toggle on={remember} onToggle={() => setRemember((v) => !v)} />
              <span className="text-[12px] text-slate-400">Remember me</span>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-400" role="alert">
                {error}
              </p>
            )}

            {/* Sign in button — bright blue/indigo gradient (primary action) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all duration-150 hover:from-blue-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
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
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] text-slate-500">OR</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* SSO */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleDemoLogin()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] py-2.5 text-[13px] font-medium text-slate-200 transition-colors duration-150 hover:bg-white/[0.08] disabled:opacity-60"
            >
              <FlaskConical className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Demo Login
            </button>
          </div>

          <p className="mt-6 text-center text-[13px] text-slate-400">
            Don&apos;t have an account?{" "}
            <a href="#" className="font-medium text-blue-400 transition-colors hover:text-blue-300">
              Request Access
            </a>
          </p>
        </div>

        {/* Footer — primary line matches standard app-footer convention;
            Saffronyx demoted to a secondary credit line (19-Jul-2026). */}
        <div className="absolute bottom-4 left-0 right-0 flex flex-col items-center gap-1 px-6 text-center text-[11px] text-slate-500">
          <span className="flex flex-wrap items-center justify-center gap-x-3">
            <span>&copy; 2026 AutoRAG Architect</span>
            <span className="text-slate-700" aria-hidden="true">&bull;</span>
            <a href="#" className="transition-colors hover:text-slate-300">Privacy</a>
            <span className="text-slate-700" aria-hidden="true">&bull;</span>
            <a href="#" className="transition-colors hover:text-slate-300">Terms</a>
            <span className="text-slate-700" aria-hidden="true">&bull;</span>
            <a href="#" className="transition-colors hover:text-slate-300">Documentation</a>
          </span>
          <span className="text-[10px] text-slate-600">Powered by Saffronyx &middot; v1.0</span>
        </div>
      </div>
    </div>
  );
}
