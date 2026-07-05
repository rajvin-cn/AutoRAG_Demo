"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { createSupabaseClient } from "@/lib/supabase";
import { AUTH_ERROR_MESSAGES, mapSupabaseAuthError } from "@/types/auth";
import type { AuthErrorCode } from "@/types/auth";

export function LoginForm() {
  const router = useRouter();
  const DEMO_EMAIL = "demo@autorag.dev";
  const DEMO_PASSWORD = "AutoRAG@2026";

  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrorCode(null);

    // Demo bypass — skips Supabase for team testing
    if (email.trim() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      document.cookie = "autorag-demo-session=1; path=/; max-age=86400";
      router.push("/dashboard");
      return;
    }

    const supabase = createSupabaseClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setErrorCode(mapSupabaseAuthError(error.message));
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold text-slate-50">Sign in</h2>
        <p className="mt-1 text-sm text-slate-400">
          Welcome back to <span className="font-semibold text-brand">AutoRAG</span> Architect.
        </p>
      </div>

      {/* Team demo credentials banner */}
      <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-300">
        <p className="font-semibold text-blue-200 mb-1">Team Demo Credentials</p>
        <p>Email: <span className="font-mono text-blue-100">demo@autorag.dev</span></p>
        <p>Password: <span className="font-mono text-blue-100">AutoRAG@2026</span></p>
      </div>

      {errorCode && (
        <p
          role="alert"
          className="rounded-lg border border-status-error/30 bg-status-error/10 px-4 py-3 text-sm text-red-400"
        >
          {AUTH_ERROR_MESSAGES[errorCode]}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="login-email" className="block text-sm text-slate-400">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-lg border border-line bg-bg-input px-4 py-2.5 text-sm text-slate-50 placeholder-slate-600 outline-none transition-colors focus:border-accent-border focus:ring-1 focus:ring-accent-border"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="login-password" className="block text-sm text-slate-400">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-lg border border-line bg-bg-input px-4 py-2.5 text-sm text-slate-50 placeholder-slate-600 outline-none transition-colors focus:border-accent-border focus:ring-1 focus:ring-accent-border"
        />
      </div>

      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-line bg-bg-input accent-accent"
          />
          Remember me
        </label>
        <Link
          href="/forgot-password"
          className="text-sm text-accent-light transition-colors hover:text-accent"
        >
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-accent-light transition-colors hover:text-accent">
          Create one
        </Link>
      </p>
    </form>
  );
}
