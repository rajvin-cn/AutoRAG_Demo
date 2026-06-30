"use client";

import { Search, X } from "lucide-react";

interface QueryInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  isLoading: boolean;
}

export function QueryInput({ value, onChange, onSubmit, onClear, isLoading }: QueryInputProps) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !isLoading) onSubmit();
  }

  return (
    <div className="space-y-3">
      <label
        htmlFor="retrieval-query"
        className="block text-xs font-semibold uppercase tracking-wide text-slate-400"
      >
        Query
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            id="retrieval-query"
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter a natural language query…"
            className="w-full rounded-md border border-line bg-bg-input py-2.5 pl-9 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30"
          />
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear query"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 motion-safe:transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!value.trim() || isLoading}
          className="rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors"
        >
          {isLoading ? "Running…" : "Run"}
        </button>
      </div>
    </div>
  );
}
