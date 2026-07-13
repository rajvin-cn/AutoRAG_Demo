"use client";

import { useState } from "react";
import { Eye, EyeOff, RotateCcw, Trash2, Plus } from "lucide-react";
import { SettingsCard } from "./SettingsCard";

interface ApiKey {
  id: string;
  name: string;
  provider: string;
  createdBy: string;
  lastUsed: string;
  expiry: string | null;
  masked: string;
}

const DEMO_KEYS: ApiKey[] = [
  {
    id: "k1",
    name: "Gemini Production",
    provider: "Google Gemini",
    createdBy: "Mahesh Kumar",
    lastUsed: "2026-07-04",
    expiry: null,
    masked: "AIza••••••••••••••••••••••••••••XXXX",
  },
  {
    id: "k2",
    name: "Cohere Reranker",
    provider: "Cohere",
    createdBy: "Bhavesh Patel",
    lastUsed: "2026-07-03",
    expiry: "2026-12-31",
    masked: "co-••••••••••••••••••••••••YYYY",
  },
];

/** /settings/api-keys — Chapter 26.14 API Keys. Keys always remain masked. */
export function ApiKeysPanel() {
  const [keys] = useState<ApiKey[]>(DEMO_KEYS);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const toggleReveal = (id: string) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">API Keys</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Manage provider API keys. Keys are always stored masked.
        </p>
      </div>

      <SettingsCard title="Active Keys">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2 font-medium pr-4">Name</th>
                <th className="pb-2 font-medium pr-4">Provider</th>
                <th className="pb-2 font-medium pr-4">Key</th>
                <th className="pb-2 font-medium pr-4">Last Used</th>
                <th className="pb-2 font-medium pr-4">Expiry</th>
                <th className="pb-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {keys.map((k) => (
                <tr key={k.id} className="group">
                  <td className="py-3 pr-4 font-medium">{k.name}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{k.provider}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-1">
                      <code className="font-mono text-xs">
                        {revealed.has(k.id) ? k.masked : "••••••••••••••••••••"}
                      </code>
                      <button
                        onClick={() => toggleReveal(k.id)}
                        className="ml-1 text-muted-foreground hover:text-foreground"
                        aria-label={revealed.has(k.id) ? "Hide key" : "Show key"}
                      >
                        {revealed.has(k.id) ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground tabular-nums">{k.lastUsed}</td>
                  <td className="py-3 pr-4 text-muted-foreground tabular-nums">
                    {k.expiry ?? "No expiry"}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        aria-label="Rotate key"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        aria-label="Delete key"
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="mt-4 flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors">
          <Plus className="h-4 w-4" />
          Add API Key
        </button>
      </SettingsCard>
    </div>
  );
}
