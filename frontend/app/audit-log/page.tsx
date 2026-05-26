/**
 * /audit-log — immutable event stream; read-only view of audit_log table.
 * TODO (Team 9): implement — links to GET /api/v1/audit-log
 * Spec: .claude/specs/frontend.md § audit log page
 */

// Layout: paginated table of event_type | run_id | trace_id | created_at
// Filters: event_type filter (11 approved types)
// IMPORTANT: no edit/delete controls — table is INSERT ONLY by design

export default function AuditLogPage(): JSX.Element {
  throw new Error("Not implemented");
}
