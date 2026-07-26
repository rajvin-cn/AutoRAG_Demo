import { AppShell } from "@/components/layout/AppShell";
import { AdvancedFeaturePlaceholder } from "@/components/ui/advanced-feature-placeholder";

// SecurityPageClient (components/security/) preserved untouched for future
// real wiring — see evaluation/results/DEFERRED_BACKEND_WIRING.md. Real
// guardrail-block events already live in the Audit Log.
export default function SecurityPage() {
  return (
    <AppShell title="Security Dashboard">
      <AdvancedFeaturePlaceholder
        feature="Security Dashboard"
        relatedScreens={[{ label: "Audit Log", href: "/audit" }]}
      />
    </AppShell>
  );
}
