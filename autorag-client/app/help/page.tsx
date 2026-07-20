import { AppShell } from "@/components/layout/AppShell";
import { HelpPageClient } from "@/components/help/HelpPageClient";

export default function HelpPage() {
  return (
    <AppShell title="Help & Docs" hideHeaderBar>
      <HelpPageClient />
    </AppShell>
  );
}
