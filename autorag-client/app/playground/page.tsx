import { AppShell } from "@/components/layout/AppShell";
import { PlaygroundPageClient } from "@/components/playground/PlaygroundPageClient";

export default function PlaygroundPage() {
  return (
    <AppShell title="Pipeline Playground" hideHeaderBar>
      <PlaygroundPageClient />
    </AppShell>
  );
}
