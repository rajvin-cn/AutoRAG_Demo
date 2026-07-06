"use client";

import { CheckCircle2 } from "lucide-react";

import type { WizardState } from "@/lib/wizard";

interface Step6DeployProps {
  state: WizardState;
}

/** Step 6 — read-only review of every choice + the backend yaml_preview. "Finish" finalizes. */
export function Step6_Deploy({ state }: Step6DeployProps) {
  const { upload, chunkStrategy, retrieval, generation, evaluation, yamlPreview, complete } = state;

  const rows: [string, string][] = [
    ["Document", upload.result ? `${upload.fileName} · ${upload.result.chunk_count} chunks` : "—"],
    ["Chunking", chunkStrategy],
    ["Retrieval", `top-k ${retrieval.retrieval_k}, dense ${retrieval.dense_weight.toFixed(2)}, reranker ${retrieval.reranker_enabled ? "on" : "off"}`],
    ["Generation", `${generation.provider}, ${generation.max_tokens} tok, temp ${generation.temperature.toFixed(2)}`],
    ["Score gate", evaluation.unified_score_gate.toFixed(2)],
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">Review &amp; deploy</h2>
        <p className="mt-1 text-sm text-gray-500">
          Confirm the pipeline configuration. Finish persists the final step.
        </p>
      </div>

      {complete && (
        <div className="flex items-center gap-2 rounded-lg border border-status-success/40 bg-status-success/10 px-4 py-3 text-sm font-medium text-status-success">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Pipeline configured{state.pipelineId ? ` · ${state.pipelineId.slice(0, 12)}` : ""}
        </div>
      )}

      <dl className="divide-y divide-line/60 rounded-lg border border-gray-200 bg-gray-50">
        {rows.map(([label, val]) => (
          <div key={label} className="flex items-start justify-between gap-4 px-4 py-2.5">
            <dt className="text-xs uppercase tracking-wide text-gray-400">{label}</dt>
            <dd className="text-right text-sm text-gray-700">{val}</dd>
          </div>
        ))}
      </dl>

      {yamlPreview && (
        <div>
          <p className="mb-1 text-xs uppercase tracking-wide text-gray-400">Pipeline YAML</p>
          <pre className="max-h-72 overflow-auto rounded-lg border border-gray-200 bg-gray-50 p-4 font-mono text-xs leading-relaxed text-gray-600">
            {yamlPreview}
          </pre>
        </div>
      )}
    </div>
  );
}
