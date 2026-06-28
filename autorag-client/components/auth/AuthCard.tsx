/**
 * AuthCard — shared wrapper for all auth pages (E-9).
 * Renders the AutoRAG wordmark above a centered #0F172A card.
 * Design System §6: max-w-md, rounded-2xl, border border-line, bg-bg-card.
 */
interface AuthCardProps {
  children: React.ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="w-full max-w-md animate-fade-in">
      {/* Wordmark — Rule 25 brand rule: AutoRAG in orange-500 */}
      <div className="mb-8 text-center">
        <p className="text-2xl font-semibold tracking-tight">
          <span className="font-bold text-brand">AutoRAG</span>
          <span className="text-slate-100"> Architect</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">Enterprise RAG Platform</p>
      </div>

      {/* Card */}
      <div className="rounded-2xl border border-line bg-bg-card p-8 shadow-xl shadow-black/40">
        {children}
      </div>
    </div>
  );
}
