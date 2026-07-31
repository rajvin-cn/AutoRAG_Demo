import { AppShell } from "@/components/layout/AppShell";
import { WorkspaceHero } from "@/components/layout/WorkspaceHero";
import { SettingsSidebar } from "@/components/settings/SettingsSidebar";

/**
 * Settings shell — shared layout for all /settings/* sub-routes (E-14).
 * "Platform Configuration" right panel is intentionally thin -- Members/API
 * Keys have no real backend (see SettingsSidebar.tsx), so there is no real
 * user/org/integration count to show; every metric here is either a fixed
 * architectural fact (LLM providers, visible settings sections -- kept in
 * sync with SettingsSidebar.tsx's own SETTINGS_TABS by hand, both are small
 * and change rarely) or real runtime config (environment).
 */
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell hideHeaderBar>
      <div className="space-y-6">
        <WorkspaceHero
          category="System"
          title="Settings & Administration"
          description="Manage your profile, organization, notifications, and platform appearance."
          snapshotTitle="Platform Configuration"
          metrics={[
            { label: "Environment", value: process.env.NODE_ENV === "production" ? "Production" : "Development" },
            { label: "Version", value: "v4.0" },
            { label: "LLM Providers", value: 3 },
            { label: "Settings Sections", value: 4 },
          ]}
        />
        <div className="flex gap-6 min-h-[calc(100vh-8rem)]">
          <SettingsSidebar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </AppShell>
  );
}
