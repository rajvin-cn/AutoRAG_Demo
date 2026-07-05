"use client";

import { useState } from "react";
import { Rocket, CheckCircle, XCircle } from "lucide-react";
import type { ExperimentRecord } from "@/lib/experiments";
import { DEPLOY_GATE } from "@/lib/experiments";

interface Props {
  selected: ExperimentRecord[];
  onPromote: (id: string) => Promise<void>;
}

/** Ch 30.12 Promotion workflow panel — shows eligible experiments and handles promotion. */
export function PromotionPanel({ selected, onPromote }: Props) {
  const [promoting, setPromoting] = useState<string | null>(null);
  const [promoted, setPromoted] = useState<Set<string>>(new Set());

  const eligible = selected.filter((r) => r.deployEligible && !promoted.has(r.id));
  const ineligible = selected.filter((r) => !r.deployEligible);

  const handlePromote = async (id: string) => {
    setPromoting(id);
    try {
      await onPromote(id);
      setPromoted((prev) => new Set(prev).add(id));
    } finally {
      setPromoting(null);
    }
  };

  if (selected.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4 text-sm text-neutral-500">
        Select experiments from the table to manage promotions.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900">
      <div className="border-b border-neutral-800 px-4 py-3">
        <h3 className="text-sm font-semibold text-neutral-200">Promotion Queue</h3>
        <p className="mt-0.5 text-xs text-neutral-500">
          Unified Score &ge; {DEPLOY_GATE} required for autonomous promotion.
        </p>
      </div>

      <ul className="divide-y divide-neutral-800">
        {eligible.map((rec) => (
          <li key={rec.id} className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <span className="text-sm text-neutral-200">
                {rec.pipelineName} v{rec.version}
              </span>
              <span className="rounded bg-green-900/30 px-1.5 py-0.5 text-xs text-green-400">
                {rec.unifiedScore?.toFixed(3)}
              </span>
            </div>
            <button
              onClick={() => handlePromote(rec.id)}
              disabled={promoting === rec.id}
              className="flex items-center gap-1.5 rounded bg-orange-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-500 disabled:opacity-50 transition-colors"
            >
              <Rocket className="h-3.5 w-3.5" />
              {promoting === rec.id ? "Promoting…" : "Promote"}
            </button>
          </li>
        ))}

        {promoted.size > 0 &&
          [...promoted].map((id) => {
            const rec = selected.find((r) => r.id === id);
            if (!rec) return null;
            return (
              <li key={`done-${id}`} className="flex items-center gap-3 px-4 py-3">
                <CheckCircle className="h-4 w-4 text-purple-400" />
                <span className="text-sm text-neutral-400">
                  {rec.pipelineName} v{rec.version} — promoted
                </span>
              </li>
            );
          })}

        {ineligible.map((rec) => (
          <li key={`ineligible-${rec.id}`} className="flex items-center gap-3 px-4 py-3">
            <XCircle className="h-4 w-4 text-red-400" />
            <span className="text-sm text-neutral-500">
              {rec.pipelineName} v{rec.version} — score{" "}
              <span className="text-red-400">{rec.unifiedScore?.toFixed(3) ?? "n/a"}</span> below gate
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
