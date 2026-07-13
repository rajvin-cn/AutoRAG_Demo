import { AppShell } from "@/components/layout/AppShell";
import { AdvancedFeaturePlaceholder } from "@/components/ui/advanced-feature-placeholder";

// DatasetsPageClient (components/datasets/) preserved untouched for future
// real wiring — see testing/results/DEFERRED_BACKEND_WIRING.md.
export default function DatasetsPage() {
  return (
    <AppShell title="Dataset Manager">
      <AdvancedFeaturePlaceholder
        feature="Dataset Manager"
        relatedScreens={[{ label: "Documents", href: "/documents" }]}
      />
    </AppShell>
  );
}
