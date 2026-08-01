import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";
import type { AuditEvent } from "@/types";

/**
 * Category + Severity + human-readable description for an audit event
 * (EPIC-09 Audit Logs redesign, 02-Aug-2026). No new backend field --
 * derived deterministically from the real, unchanged `event_type` (the 14
 * approved types, `app/models/audit_log.py`) and real payload keys verified
 * against every `AuditLogRepository.insert()` call site in the backend
 * (deployment_service.py, llm_service.py, guardrail_enforcement.py,
 * ingestion.py, pipeline_service.py, approve.py, observer.py). Falls back to
 * a generic description when an expected payload key is absent rather than
 * guessing at a value that isn't there.
 */

export type AuditCategory = "Pipeline" | "Ingestion" | "Evaluation" | "Deployment" | "Security";
export type AuditSeverity = "Critical" | "Warning" | "Info";

const CATEGORY_MAP: Record<string, AuditCategory> = {
  pipeline_created: "Pipeline",
  pipeline_updated: "Pipeline",
  ingest_started: "Ingestion",
  ingest_completed: "Ingestion",
  eval_started: "Evaluation",
  eval_completed: "Evaluation",
  hitl_approved: "Evaluation",
  hitl_rejected: "Evaluation",
  evaluation_approved: "Evaluation",
  evaluation_rejected: "Evaluation",
  deploy_started: "Deployment",
  deploy_completed: "Deployment",
  rollback_triggered: "Deployment",
  guardrail_blocked: "Security",
  pii_redacted: "Security",
  cost_limit_exceeded: "Security",
};

const SEVERITY_MAP: Record<string, AuditSeverity> = {
  rollback_triggered: "Critical",
  guardrail_blocked: "Critical",
  cost_limit_exceeded: "Warning",
  hitl_rejected: "Warning",
  evaluation_rejected: "Warning",
};

export function auditCategory(eventType: string): AuditCategory {
  return CATEGORY_MAP[eventType] ?? "Pipeline";
}

export function auditSeverity(eventType: string): AuditSeverity {
  return SEVERITY_MAP[eventType] ?? "Info";
}

export const SEVERITY_BADGE_CLASSES: Record<AuditSeverity, string> = {
  Critical: "bg-rose-50 text-rose-700",
  Warning: "bg-amber-50 text-amber-700",
  Info: "bg-sky-50 text-sky-700",
};

function str(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}
function num(v: unknown): number | null {
  return typeof v === "number" ? v : null;
}

/** Human-readable description built only from verified real payload keys --
 * never invents a field a given event_type doesn't actually carry. */
export function describeAuditEvent(event: AuditEvent): string {
  const p = event.payload ?? {};
  switch (event.event_type) {
    case "pipeline_created": {
      const name = str(p.name);
      const strategy = str(p.chunk_strategy);
      return name ? `Pipeline "${name}" created${strategy ? ` (${strategy} chunking)` : ""}.` : "A new pipeline was created.";
    }
    case "rollback_triggered": {
      const reason = str(p.reason);
      return reason ? `Rollback triggered: ${reason}` : "A deployment rollback was triggered.";
    }
    case "deploy_completed":
      return "Deployment was promoted to production.";
    case "deploy_started":
      return "A candidate deployment started.";
    case "guardrail_blocked": {
      const pattern = str(p.pattern_name);
      const agent = str(p.agent_name);
      return pattern ? `Blocked by guardrail "${pattern}"${agent ? ` in ${agent}` : ""}.` : "A request was blocked by a safety guardrail.";
    }
    case "cost_limit_exceeded": {
      const cost = num(p.cost_usd);
      const ceiling = num(p.ceiling_usd);
      const node = str(p.node);
      return cost !== null && ceiling !== null
        ? `Cost limit exceeded${node ? ` in ${node}` : ""}: $${cost.toFixed(4)} over the $${ceiling.toFixed(4)} budget.`
        : "A cost budget limit was exceeded.";
    }
    case "pii_redacted": {
      const count = num(p.total_redaction_count);
      return count !== null ? `${count} PII value${count === 1 ? "" : "s"} detected and masked before storage.` : "PII was detected and masked before storage.";
    }
    case "hitl_approved":
    case "evaluation_approved":
      return "The evaluation run was approved for deployment.";
    case "hitl_rejected":
    case "evaluation_rejected": {
      const note = str(p.reviewer_note);
      return note ? `The evaluation run was rejected: ${note}` : "The evaluation run was rejected.";
    }
    case "ingest_started":
      return "Document ingestion started.";
    case "ingest_completed":
      return "Document ingestion completed.";
    case "eval_started":
      return "An evaluation run started.";
    case "eval_completed":
      return "An evaluation run completed.";
    case "pipeline_updated":
      return "Pipeline configuration was updated.";
    default:
      return "A platform event was recorded.";
  }
}

/** Audit page "AI Insights" summary -- computed from the currently-loaded
 * page of events (this endpoint has no date-range filter, so "last 24h"
 * framing is intentionally avoided -- see FilterBar.tsx's own comment on
 * that same real limitation). */
export function deriveAuditInsights(items: AuditEvent[]): AIInsight | null {
  if (items.length === 0) return null;

  const critical = items.filter((e) => auditSeverity(e.event_type) === "Critical");
  const rollbacks = items.filter((e) => e.event_type === "rollback_triggered");
  const security = items.filter((e) => auditCategory(e.event_type) === "Security");

  const findings: AIInsightFinding[] = [];
  if (rollbacks.length > 0) {
    findings.push({ text: `${rollbacks.length} rollback${rollbacks.length === 1 ? "" : "s"} in this page of events.`, tone: "warning" });
  }
  if (security.length > 0) {
    findings.push({ text: `${security.length} security-related event${security.length === 1 ? "" : "s"} (guardrail blocks, PII redactions, or cost limits).`, tone: security.some((e) => e.event_type !== "pii_redacted") ? "warning" : "positive" });
  }
  if (critical.length === 0) {
    findings.push({ text: "No critical events in this page.", tone: "positive" });
  }

  const status: AIInsight["status"] = critical.length > 0 ? "warning" : "healthy";
  const summary =
    critical.length > 0
      ? `${critical.length} critical event${critical.length === 1 ? "" : "s"} found in this page of ${items.length} audit events.`
      : `No critical events in this page of ${items.length} audit events.`;

  return {
    status,
    summary,
    findings,
    recommendations: rollbacks.length > 0 ? ["Review the rollback reason and check Diagnoser for the pipeline involved."] : [],
  };
}
