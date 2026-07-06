import { ArrowRight } from "lucide-react";

interface RewrittenQueryDisplayProps {
  original: string;
  rewritten: string;
}

export function RewrittenQueryDisplay({ original, rewritten }: RewrittenQueryDisplayProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Query Rewrite
      </h3>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
        <div className="flex-1 rounded-lg border border-gray-200/60 bg-bg-main p-3">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-gray-400">
            Original
          </p>
          <p className="text-sm text-gray-600">{original}</p>
        </div>
        <ArrowRight
          className="hidden h-5 w-5 shrink-0 text-accent-light sm:block sm:mt-7"
          aria-hidden="true"
        />
        <div className="flex-1 rounded-lg border border-accent/30 bg-accent/5 p-3">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-accent-light">
            Rewritten
          </p>
          <p className="text-sm text-gray-800">{rewritten}</p>
        </div>
      </div>
    </div>
  );
}
