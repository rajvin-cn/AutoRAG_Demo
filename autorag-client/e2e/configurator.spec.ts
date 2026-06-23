import { expect, test, type Page } from "@playwright/test";

/**
 * Configurator wizard golden path (E-5, AC #14). Backend is mocked via route
 * interception (/ingest + /configurator) so only the Next.js dev server is needed.
 */

function envelope(data: unknown) {
  return JSON.stringify({ status: "success", data, error: null, request_id: "test-req" });
}

async function mockBackend(page: Page) {
  await page.route(/\/health$/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ status: "ok", service: "autorag-api" }),
    }),
  );

  await page.route(/\/api\/v1\/projects/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: envelope({
        projects: [
          {
            id: "proj-1",
            name: "Customer Support",
            description: "",
            owner_id: "u1",
            created_by: "u1",
            status: "active",
            created_at: "",
            updated_at: "",
          },
        ],
        total: 1,
        limit: 50,
        offset: 0,
      }),
    }),
  );

  // Step 1 upload.
  await page.route(/\/api\/v1\/ingest$/, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: envelope({
        document_id: "doc-abc-123456",
        chunk_count: 12,
        pii_detected: ["email"],
        job_id: "job-xyz-1",
        status: "completed",
      }),
    }),
  );

  // Each wizard step — drive next_step from the submitted step number.
  await page.route(/\/api\/v1\/configurator$/, async (route) => {
    const body = JSON.parse(route.request().postData() ?? "{}") as { step?: number };
    const step = body.step ?? 1;
    route.fulfill({
      contentType: "application/json",
      body: envelope({
        step,
        pipeline_id: "pipe-1-00000000",
        next_step: step >= 6 ? null : step + 1,
        yaml_preview: "name: customer-support\nversion: 1.0\nchunk_strategy: semantic",
      }),
    });
  });
}

test("walks all six steps and finishes", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/configurator");

  await expect(page.getByRole("heading", { name: "Configurator" })).toBeVisible();

  // Step 1 — upload a document, then advance.
  await page.locator('input[type="file"]').setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("hello world"),
  });
  await expect(page.getByText(/12 chunks/)).toBeVisible();

  const next = page.getByRole("button", { name: /^next$/i });
  // Steps 1→5: Next is enabled by valid defaults.
  for (let i = 0; i < 5; i += 1) {
    await expect(next).toBeEnabled();
    await next.click();
  }

  // Step 6 — Review & Deploy, then Finish.
  await expect(page.getByRole("heading", { name: /review & deploy/i })).toBeVisible();
  await page.getByRole("button", { name: /finish/i }).click();

  await expect(page.getByText(/pipeline configured/i)).toBeVisible();
});
