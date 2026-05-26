"""INSERT-ONLY access for audit_log table. No UPDATE or DELETE — ever."""
# TODO (Team 1): implement using Supabase Python SDK
# Spec: .claude/specs/database.md § audit_log — 11 approved event_types only

class AuditLogRepository:
    async def insert(self, event_type: str, run_id: str, org_id: str, payload: dict, trace_id: str) -> None: ...
    async def list_by_org(self, organization_id: str, event_type: str | None, limit: int, offset: int) -> list[dict]: ...
    # DO NOT add update() or delete() methods here
