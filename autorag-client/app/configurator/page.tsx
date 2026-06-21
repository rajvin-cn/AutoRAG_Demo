import { AppShell } from "@/components/layout/AppShell";
import { ConfiguratorWizard } from "@/components/wizard/ConfiguratorWizard";

/**
 * /configurator — 6-step pipeline setup wizard (E-5).
 * Server component composing the client shell + wizard (Rule 20: server-first).
 */
export default function ConfiguratorPage() {
  return (
    <AppShell title="Configurator">
      <ConfiguratorWizard />
    </AppShell>
  );
}
