import { AppShell } from "@/components/layout/AppShell";
import { AdvancedFeaturePlaceholder } from "@/components/ui/advanced-feature-placeholder";

// InfrastructurePageClient (components/infrastructure/) preserved untouched
// for future real wiring — see verification/qa/MVP_VALIDATION_HISTORY.md's Section 15 (Deferred Backend Wiring Matrix).
export default function InfrastructurePage() {
  return (
    <AppShell title="Infrastructure Dashboard">
      <AdvancedFeaturePlaceholder
        feature="Infrastructure Dashboard"
        relatedScreens={[{ label: "System Health", href: "/health" }]}
      />
    </AppShell>
  );
}
