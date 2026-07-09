import { AppShell } from "@/components/layout/AppShell";
import { SecurityPageClient } from "@/components/security/SecurityPageClient";

export default function SecurityPage() {
  return (
    <AppShell title="Security Dashboard">
      <SecurityPageClient />
    </AppShell>
  );
}
