import { AppShell } from "@/components/layout/AppShell";
import { AdvancedFeaturePlaceholder } from "@/components/ui/advanced-feature-placeholder";

// AgentsHubPageClient (components/agents/) preserved untouched for future
// real wiring — see verification/qa/MVP_VALIDATION_HISTORY.md's Section 15 (Deferred Backend Wiring Matrix). Real
// per-agent status/latency/cost/tokens already lives in Pipeline Progress.
export default function AgentsPage() {
  return (
    <AppShell title="Agent Control Center">
      <AdvancedFeaturePlaceholder
        feature="Agent Control Center"
        relatedScreens={[{ label: "Pipeline Progress", href: "/dashboard" }]}
      />
    </AppShell>
  );
}
