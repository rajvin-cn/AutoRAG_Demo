import { expect, test, type Page } from "@playwright/test";

/**
 * Dashboard golden path (E-4, AC #12). Backend is mocked via route interception
 * so the test needs only the Next.js dev server (see playwright.config.ts).
 */

function envelope(data: unknown) {
  return JSON.stringify({ status: "success", data, error: null, request_id: "test-req" });
}

const PIPELINE = {
  id: "pipe-1",
  project_id: "proj-1",
  version: "1.0",
  status: "active",
  chunk_strategy: "semantic",
  scoring_weights: { recall: 0.25, quality: 0.35, faithfulness: 0.25, latency: 0.1, cost: 0.05 },
  approval_mode: "hitl",
  retrieval_config: {},
  created_at: "2026-06-01T00:00:00Z",
  updated_at: "2026-06-20T10:00:00Z",
};

async function mockBackend(page: Page) {
  await page.route(/\/health$/, (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify({ status: "ok", service: "autorag-api" }) }),
  );
  await page.route(/\/api\/v1\/projects/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: envelope({ projects: [{ id: "proj-1", name: "Customer Support", description: "", owner_id: "u1", created_by: "u1", status: "active", created_at: "", updated_at: "" }], total: 1, limit: 50, offset: 0 }),
    }),
  );
  await page.route(/\/api\/v1\/pipelines\/[^/?]+$/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: envelope({
        pipeline: PIPELINE,
        latest_run: { id: "run-1", unified_score: 0.8, faithfulness_score: 0.92, status: "completed", finished_at: "2026-06-20T10:00:00Z" },
        version_count: 1,
      }),
    }),
  );
  await page.route(/\/api\/v1\/pipelines(\?|$)/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: envelope({ pipelines: [PIPELINE], total: 1, limit: 50, offset: 0 }),
    }),
  );
}

test("dashboard loads pipelines and surfaces the HITL queue", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/dashboard");

  // KPI row + heading render.
  await expect(page.getByRole("heading", { name: "Pipelines" })).toBeVisible();
  await expect(page.getByText("Pipelines Active")).toBeVisible();

  // Pipeline row appears (name resolved from the project).
  await expect(page.getByText("Customer Support · v1.0")).toBeVisible();

  // The borderline (0.80) run shows up in the HITL queue with an Approve action.
  await expect(page.getByRole("button", { name: /Approve/ })).toBeVisible();
});

test("root redirects to the dashboard", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/");
  await expect(page).toHaveURL(/\/dashboard$/);
});
