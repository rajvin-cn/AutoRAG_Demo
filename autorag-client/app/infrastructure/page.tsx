import { AppShell } from "@/components/layout/AppShell";
import { InfrastructurePageClient } from "@/components/infrastructure/InfrastructurePageClient";

export default function InfrastructurePage() {
  return (
    <AppShell title="Infrastructure Dashboard">
      <InfrastructurePageClient />
    </AppShell>
  );
}
