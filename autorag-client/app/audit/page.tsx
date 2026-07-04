import { AppShell } from "@/components/layout/AppShell";
import { AuditLogsTable } from "@/components/audit/AuditLogsTable";

/**
 * /audit — Audit Logs (E-13).
 * Server component: wraps AppShell + defers all interactivity to AuditLogsTable.
 * Chapter 25 of Frontend Engineering Handbook.
 */
export default function AuditPage() {
  return (
    <AppShell title="Audit Logs">
      <AuditLogsTable />
    </AppShell>
  );
}
