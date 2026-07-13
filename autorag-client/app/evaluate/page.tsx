import { redirect } from "next/navigation";

interface EvaluatePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * /evaluate is consolidated into /evaluation (Redesign Phase 3).
 * Preserves query params (e.g. ?runId=…) so deep links keep working.
 */
export default async function EvaluatePage({ searchParams }: EvaluatePageProps) {
  const params = await searchParams;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") qs.set(key, value);
    else if (Array.isArray(value)) for (const v of value) qs.append(key, v);
  }
  const suffix = qs.toString();
  redirect(suffix ? `/evaluation?${suffix}` : "/evaluation");
}
