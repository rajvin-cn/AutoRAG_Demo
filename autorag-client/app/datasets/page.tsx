import { AppShell } from "@/components/layout/AppShell";
import { DatasetsPageClient } from "@/components/datasets/DatasetsPageClient";

export default function DatasetsPage() {
  return (
    <AppShell title="Dataset Manager">
      <DatasetsPageClient />
    </AppShell>
  );
}
