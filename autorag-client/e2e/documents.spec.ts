/**
 * E2E Tests: Documents Management — Phase 3
 * Playwright end-to-end tests for F-17 Phase 2 features
 *
 * Scenarios:
 * 1. Upload document and track processing status
 * 2. Bulk operations: select multiple, delete with confirm
 * 3. PDF preview with zoom controls
 */

import { test, expect } from "@playwright/test";

test.describe("Documents Management E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000/documents");
  });

  test("Upload document and track processing status", async ({ page }) => {
    // Navigate to documents page
    await expect(page.locator("h1")).toContainText("Documents");

    // Locate upload panel
    const uploadPanel = page.locator('[data-testid="upload-panel"]');
    await expect(uploadPanel).toBeVisible();

    // Upload a file
    const fileInput = uploadPanel.locator('input[type="file"]');
    await fileInput.setInputFiles("./fixtures/sample.pdf");

    // Click submit
    await page.getByRole("button", { name: /upload/i }).click();

    // Wait for processing status to appear
    await expect(page.getByText("Processing Status")).toBeVisible({
      timeout: 10000,
    });

    // Verify pipeline stages are visible
    await expect(page.getByText("Uploaded")).toBeVisible();
    await expect(page.getByText("Validating")).toBeVisible();
    await expect(page.getByText("Chunking")).toBeVisible();

    // Verify progress bar exists
    await expect(page.getByRole("progressbar")).toBeVisible();

    // Wait for status to update (polling every 5s)
    await page.waitForTimeout(6000);

    // Verify auto-refresh indicator
    await expect(
      page.getByText(/auto-refreshing every 5 seconds/i)
    ).toBeVisible();
  });

  test("Bulk operations: select, delete, confirm", async ({ page }) => {
    // Wait for documents table
    await expect(page.getByRole("table")).toBeVisible();

    // Check that no bulk operations panel is visible initially
    await expect(page.getByText(/documents selected/)).not.toBeVisible();

    // Select first document
    const firstCheckbox = page
      .getByRole("row")
      .nth(1)
      .getByRole("checkbox");
    await firstCheckbox.click();

    // Verify bulk operations panel appears
    await expect(page.getByText("1 document selected")).toBeVisible();

    // Select second document
    const secondCheckbox = page
      .getByRole("row")
      .nth(2)
      .getByRole("checkbox");
    await secondCheckbox.click();

    // Verify count updates
    await expect(page.getByText("2 documents selected")).toBeVisible();

    // Click delete button
    await page.getByRole("button", { name: "Delete" }).click();

    // Verify confirm dialog opens
    await expect(page.getByText("Delete Documents")).toBeVisible();
    await expect(
      page.getByText(/are you sure you want to delete 2 document/i)
    ).toBeVisible();

    // Verify warning icon present
    await expect(page.locator(".lucide-alert-triangle")).toBeVisible();

    // Click cancel
    await page.getByRole("button", { name: "Cancel" }).click();

    // Dialog should close, selection preserved
    await expect(page.getByText("Delete Documents")).not.toBeVisible();
    await expect(page.getByText("2 documents selected")).toBeVisible();

    // Clear selection
    await page.getByRole("button", { name: "Clear" }).click();

    // Bulk panel should disappear
    await expect(page.getByText(/documents selected/)).not.toBeVisible();
  });

  test("PDF preview with zoom controls", async ({ page }) => {
    // Wait for table
    await expect(page.getByRole("table")).toBeVisible();

    // Find first document row with PDF
    const pdfRow = page.getByRole("row").filter({ hasText: /\.pdf/i }).first();

    // Click actions dropdown
    await pdfRow.getByRole("button", { name: "" }).click(); // MoreVertical icon

    // Click preview
    await page.getByTestId("preview-button").click();

    // Wait for preview panel to open
    await expect(page.getByTestId("preview-panel")).toBeVisible();

    // Verify document metadata shown
    await expect(page.getByText(/\.pdf/i)).toBeVisible();

    // Verify zoom controls visible
    const zoomInButton = page.getByRole("button", { name: /zoom.*in/i });
    const zoomOutButton = page.getByRole("button", { name: /zoom.*out/i });

    await expect(zoomInButton).toBeVisible();
    await expect(zoomOutButton).toBeVisible();

    // Click zoom in 2 times
    await zoomInButton.click();
    await page.waitForTimeout(500);
    await zoomInButton.click();

    // Verify zoom dropdown shows increased value
    const zoomSelect = page.getByRole("combobox");
    await expect(zoomSelect).toContainText("150"); // 1.0 + 0.25 + 0.25 = 1.5 = 150%

    // Test zoom preset
    await zoomSelect.click();
    await page.getByRole("option", { name: "200%" }).click();

    // Verify preset applied
    await expect(zoomSelect).toContainText("200");

    // Zoom out
    await zoomOutButton.click();
    await zoomOutButton.click();

    // Verify page navigation (if multi-page)
    const nextButton = page.getByRole("button", { name: /next/i });
    const prevButton = page.getByRole("button", { name: /prev/i });

    if (await nextButton.isVisible()) {
      // Multi-page PDF
      const pageCounter = page.getByText(/\d+ \/ \d+/);
      const initialPage = await pageCounter.textContent();

      await nextButton.click();
      await page.waitForTimeout(300);

      const newPage = await pageCounter.textContent();
      expect(newPage).not.toBe(initialPage);

      // Go back
      await prevButton.click();
    }

    // Close preview
    await page.getByRole("button", { name: /close/i }).click();
    await expect(page.getByTestId("preview-panel")).not.toBeVisible();
  });

  test("Export CSV metadata", async ({ page }) => {
    // Select documents
    await page.getByRole("row").nth(1).getByRole("checkbox").click();
    await page.getByRole("row").nth(2).getByRole("checkbox").click();

    // Click export
    await page.getByRole("button", { name: "Export" }).click();

    // Confirm dialog
    await expect(page.getByText("Export Metadata")).toBeVisible();

    // Setup download listener
    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: "Export" }).last().click();

    // Verify download started
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(
      /documents-export-\d{4}-\d{2}-\d{2}\.csv/
    );
  });

  test("Select all checkbox", async ({ page }) => {
    await expect(page.getByRole("table")).toBeVisible();

    // Click header checkbox (select all)
    const headerCheckbox = page
      .getByRole("row")
      .first()
      .getByRole("checkbox");
    await headerCheckbox.click();

    // Count document rows (excluding header)
    const rows = await page.getByRole("row").count();
    const documentCount = rows - 1;

    // Verify bulk panel shows all selected
    await expect(
      page.getByText(`${documentCount} documents selected`)
    ).toBeVisible();

    // Click header checkbox again (deselect all)
    await headerCheckbox.click();

    // Bulk panel should disappear
    await expect(page.getByText(/documents selected/)).not.toBeVisible();
  });
});
