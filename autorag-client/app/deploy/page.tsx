import { AppShell } from "@/components/layout/AppShell";
import { DeploymentCenter } from "@/components/deployment/DeploymentCenter";

/**
 * /deploy — Deployment Center (E-12).
 * Server component: wraps AppShell + defers all interactivity to DeploymentCenter.
 * Chapter 24 of Frontend Engineering Handbook.
 */
export default function DeployPage() {
  return (
    <AppShell title="Deployment Center">
      <DeploymentCenter />
    </AppShell>
  );
}
