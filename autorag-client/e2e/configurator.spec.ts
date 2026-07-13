import { expect, test, type Page } from "@playwright/test";

/**
 * Configurator wizard golden path. Backend is mocked via route interception
 * so only the Next.js dev server is needed.
 *
 * Rewritten 12-Jul-2026: the previous version of this spec tested a
 * server-driven step API (POST /api/v1/configurator with next_step/
 * yaml_preview) and an in-wizard file upload step that no longer exist. The
 * real page (app/configurator/page.tsx) is a client-only 6-step form that
 * makes a single POST /api/v1/pipelines call on the final "Launch" click;
 * document upload happens separately on /documents. Auth middleware also
 * requires a session — the previous spec never authenticated and would have
 * been redirected to /login regardless of the above.
 */

function envelope(data: unknown) {
  return JSON.stringify({ status: "success", data, error: null, request_id: "test-req" });
}

async function addDemoSession(page: Page) {
  await page.context().addCookies([
    { name: "autorag-demo-session", value: "1", url: "http://localhost:3000" },
  ]);
}

async function mockBackend(page: Page) {
  await page.route(/\/health$/, (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify({ status: "ok", service: "autorag-api" }) }),
  );

  // POST /api/v1/pipelines — the only network call the wizard makes, fired on Launch.
  await page.route(/\/api\/v1\/pipelines$/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: envelope({
        id: "pipe-new-000001",
        organization_id: "00000000-0000-0000-0000-000000000001",
        name: "NEET-UG-Support-v1",
        status: "ready",
        chunk_strategy: "semantic",
        embedding_model: "gemini-embedding-2",
        unified_score: null,
        current_version: 1,
        created_at: "2026-07-12T00:00:00Z",
        updated_at: "2026-07-12T00:00:00Z",
      }),
    }),
  );

  // The Launch redirect lands on /pipelines/{id}/history, which fetches pipeline
  // detail + deploy history -- catch-all so those calls don't hit the real
  // backend (this spec only asserts the redirect happened, not page content).
  await page.route(/\/api\/v1\/(pipelines\/pipe-new-000001|deploy\/history)/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: envelope({ pipeline: null, latest_run: null, version_count: 1, items: [] }),
    }),
  );
}

test("walks all six steps and launches a pipeline", async ({ page }) => {
  await addDemoSession(page);
  await mockBackend(page);
  await page.goto("/configurator");

  // Step 1 — Pipeline Identity.
  await expect(page.getByRole("heading", { name: "Pipeline Identity" })).toBeVisible();
  await page.getByPlaceholder("e.g. NEET-UG-Support-v1").fill("NEET-UG-Support-v1");

  const continueBtn = page.getByRole("button", { name: /^continue$/i });
  const stepHeadings = [
    "Document Sources",
    "Chunking Strategy",
    "Retrieval Configuration",
    "Generation Configuration",
    "Review & Launch",
  ];
  for (const heading of stepHeadings) {
    await continueBtn.click();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }

  // Step 6 — Review & Launch.
  await page.getByRole("button", { name: /launch pipeline/i }).click();

  // Successful launch redirects to the new pipeline's history page.
  await expect(page).toHaveURL(/\/pipelines\/pipe-new-000001\/history/, { timeout: 10_000 });
});
