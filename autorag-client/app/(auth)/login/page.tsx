"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, FlaskConical, ShieldCheck, Cloud, Users, ScrollText, UserCheck } from "lucide-react";

import { Aurora } from "@/components/auth/login/Aurora";
import { ParticleNetwork } from "@/components/auth/login/ParticleNetwork";
import { AgentLoop } from "@/components/auth/login/AgentLoop";
import { FloatingOrbs } from "@/components/auth/login/FloatingOrbs";

/* ─── Demo credentials ───────────────────────────────────────────── */
const DEMO_EMAIL = "demo@autorag.dev";
const DEMO_PASS  = "AutoRAG@2026";

/* ─── Animation variants ─────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0 },
};
const stagger = { show: { transition: { staggerChildren: 0.08 } } };

/* ─── Inline toggle switch ───────────────────────────────────────── */
function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={[
        "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
        on ? "bg-blue-600" : "bg-slate-700",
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

/* ─── Main page ──────────────────────────────────────────────────── */
export default function LoginPage() {
  const router = useRouter();

  /* Form state */
  const [email,    setEmail]    = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASS);
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(false);

  /* Mouse glow */
  const [mousePos, setMousePos] = useState({ x: "50%", y: "50%" });
  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: `${((e.clientX - rect.left) / rect.width) * 100}%`,
      y: `${((e.clientY - rect.top) / rect.height) * 100}%`,
    });
  }, []);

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

  /** Distinct from Sign In: resets whatever is currently typed and signs in
   * as the demo user in one click, regardless of prior edits to the form. */
  async function handleDemoLogin() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    await submit(DEMO_EMAIL, DEMO_PASS);
  }

  return (
    /* Full-viewport container — no scroll */
    <div
      className="relative flex h-screen w-screen overflow-hidden"
      style={{
        background: "radial-gradient(circle at 25% 18%, #172554 0%, #0f172a 28%, #020617 60%, #000814 100%)",
      }}
      onMouseMove={onMouseMove}
    >
      {/* Engineering grid — extremely faint */}
      <div className="engineering-grid pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

      {/* Vignette */}
      <div className="vignette pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

      {/* Mouse glow layer */}
      <div
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(700px circle at ${mousePos.x} ${mousePos.y}, rgba(37,99,235,0.07), transparent 60%)`,
        }}
        aria-hidden="true"
      />

      {/* ── LEFT PANEL ─────────────────────────────────────────────── */}
      <div className="relative hidden lg:flex lg:w-[54%] xl:w-[56%] flex-col overflow-hidden">
        <Aurora />
        <FloatingOrbs />
        <ParticleNetwork />

        {/* Content — flex column, padded, fits in viewport */}
        <div className="relative z-10 flex flex-col h-full px-10 py-8 xl:px-14">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 shrink-0"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/20 ring-1 ring-blue-500/30">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div className="leading-none">
              <p className="text-sm font-bold text-orange-400">AutoRAG Architect</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Enterprise AI Platform v3.0</p>
            </div>
          </motion.div>

          {/* Hero text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-4 shrink-0"
          >
            <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-400 mb-1.5">
              Autonomous 9-Agent Loop
            </p>
            <h1 className="text-2xl xl:text-3xl font-bold leading-tight text-white">
              Build.{" "}
              <span style={{ background: "linear-gradient(90deg,#60A5FA,#818CF8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Evaluate.
              </span>{" "}
              <span style={{ background: "linear-gradient(90deg,#818CF8,#34D399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Improve.
              </span>{" "}
              Deploy.{" "}
              <span className="text-xl xl:text-2xl font-medium text-slate-500">Continuously.</span>
            </h1>

            {/* Architecture summary -- not a live status line */}
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-slate-600" />
              <span className="text-[10px] text-slate-600">
                LangGraph Orchestration · Unified Evaluation · Closed-Loop Improvement
              </span>
            </div>
          </motion.div>

          {/* Agent ring — fills all remaining vertical space */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden py-2"
          >
            <AgentLoop />
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex items-center gap-5 shrink-0 pb-1"
          >
            {[
              { icon: ShieldCheck, label: "PII Redaction" },
              { icon: Cloud, label: "Guardrail Protected" },
              { icon: Users, label: "Audit Logs" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-1.5 text-slate-500">
                <Icon className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                <span className="text-[11px] font-medium">{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 sm:px-8 pb-10">
        {/* ambient glow behind card */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(600px circle at 50% 50%, rgba(37,99,235,0.09), transparent 70%)" }}
          aria-hidden="true"
        />
        {/* Vertical divider (desktop) */}
        <div
          className="absolute left-0 top-1/2 hidden h-2/3 w-px -translate-y-1/2 lg:block"
          style={{ background: "linear-gradient(180deg, transparent, rgba(99,102,241,0.35), transparent)" }}
          aria-hidden="true"
        />

        {/* Glassmorphism login card with animated border */}
        <div className="login-card-float w-full max-w-[460px]">
          {/* Animated border wrapper */}
          <div className="relative rounded-2xl p-[1px]">
            <div className="animated-border absolute inset-0 rounded-2xl opacity-60" />

            {/* Card body */}
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="relative rounded-2xl px-8 py-7"
              style={{
                background: "rgba(17,26,46,0.78)",
                backdropFilter: "blur(40px)",
                WebkitBackdropFilter: "blur(40px)",
              }}
            >
              {/* Mobile brand */}
              <motion.div variants={fadeUp} className="mb-5 flex items-center gap-2 lg:hidden">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/20 ring-1 ring-blue-500/30">
                  <svg className="h-4 w-4 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <p className="text-sm font-bold text-orange-400">AutoRAG Architect</p>
              </motion.div>

              {/* Heading */}
              <motion.div variants={fadeUp}>
                <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
                <p className="mt-1 text-[13px] text-slate-500">Sign in to your AI Command Center</p>
              </motion.div>

              {/* Demo hint — small, informational, doesn't compete with the form */}
              <motion.div variants={fadeUp} className="mt-3 flex items-center gap-1.5">
                <FlaskConical className="h-3 w-3 text-slate-600 shrink-0" aria-hidden="true" />
                <p className="text-[10px] text-slate-600">Demo access enabled &middot; credentials pre-filled</p>
              </motion.div>

              {/* Form */}
              <motion.form
                variants={fadeUp}
                onSubmit={(e) => void handleSubmit(e)}
                className="mt-5 space-y-4"
              >
                {/* Email */}
                <div className="space-y-1">
                  <label htmlFor="email" className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" aria-hidden="true" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-lg py-2.5 pl-9 pr-3 text-sm text-slate-200 placeholder-slate-700 outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500/40"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                      onFocus={(e) => { e.currentTarget.style.border = "1px solid rgba(59,130,246,0.5)"; }}
                      onBlur={(e) => { e.currentTarget.style.border = "1px solid rgba(255,255,255,0.08)"; }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                      Password
                    </label>
                    <button type="button" className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors">
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" aria-hidden="true" />
                    <input
                      id="password"
                      type={showPass ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg py-2.5 pl-9 pr-10 text-sm text-slate-200 placeholder-slate-700 outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500/40"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                      onFocus={(e) => { e.currentTarget.style.border = "1px solid rgba(59,130,246,0.5)"; }}
                      onBlur={(e) => { e.currentTarget.style.border = "1px solid rgba(255,255,255,0.08)"; }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300 transition-colors"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Toggle on={remember} onToggle={() => setRemember((v) => !v)} />
                    <span className="text-[12px] text-slate-500">Remember me</span>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-[12px] text-red-400"
                    role="alert"
                  >
                    {error}
                  </motion.p>
                )}

                {/* Sign in button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gradient relative w-full overflow-hidden rounded-lg py-2.5 text-sm font-bold text-white disabled:opacity-60 disabled:cursor-not-allowed"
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
                    "Sign In →"
                  )}
                </button>
              </motion.form>

              {/* OR divider */}
              <motion.div variants={fadeUp} className="my-4 flex items-center gap-3">
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
                <span className="text-[11px] text-slate-700">OR</span>
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
              </motion.div>

              {/* Demo login */}
              <motion.button
                variants={fadeUp}
                type="button"
                disabled={loading}
                onClick={() => void handleDemoLogin()}
                className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-[13px] font-medium text-indigo-300 transition-all duration-200 hover:text-indigo-200 disabled:opacity-60"
                style={{
                  border: "1px solid rgba(99,102,241,0.25)",
                  background: "rgba(99,102,241,0.05)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.12)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.05)"; }}
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                Demo Login
              </motion.button>

              {/* Trust badges */}
              <motion.div variants={fadeUp} className="mt-5 grid grid-cols-2 gap-2">
                {[
                  { icon: ShieldCheck, label: "PII Redaction" },
                  { icon: ScrollText,  label: "Audit Logging" },
                  { icon: Cloud,       label: "Guardrail Protected" },
                  { icon: UserCheck,   label: "Human Approval" },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-2"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
                  >
                    <Icon className="h-3.5 w-3.5 text-blue-500/60 shrink-0" aria-hidden="true" />
                    <span className="text-[10px] text-slate-600">{label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Footer — pinned to bottom of right panel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="absolute bottom-3 left-0 right-0 flex flex-col items-center gap-1"
        >
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy</a>
            <span className="text-slate-700">&bull;</span>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms</a>
            <span className="text-slate-700">&bull;</span>
            <a href="#" className="hover:text-slate-300 transition-colors">Docs</a>
            <span className="text-slate-700">&bull;</span>
            <a href="#" className="hover:text-slate-300 transition-colors">Status</a>
          </div>
          <p className="text-[10px] text-slate-600">
            Powered by LangGraph &nbsp;&middot;&nbsp; Supabase &nbsp;&middot;&nbsp; Gemini &nbsp;&middot;&nbsp; Cohere
          </p>
        </motion.div>
      </div>
    </div>
  );
}
