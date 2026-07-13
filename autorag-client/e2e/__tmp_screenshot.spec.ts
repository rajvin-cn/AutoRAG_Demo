import { test } from "@playwright/test";

test.setTimeout(90_000);
test("capture current visual state", async ({ page }) => {
  await page.goto("/login");
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "testing-tmp/current-login.png", fullPage: true });
  const signIn = page.getByRole("button", { name: /sign in/i });
  await signIn.click({ force: true });
  await page.waitForURL(/\/dashboard/, { timeout: 30000 });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: "testing-tmp/current-dashboard.png", fullPage: true });

  await page.goto("/evaluation");
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "testing-tmp/current-evaluation.png", fullPage: true });

  await page.goto("/knowledge");
  await page.waitForTimeout(6000);
  await page.screenshot({ path: "testing-tmp/current-knowledge.png", fullPage: true });

  await page.goto("/documents");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "testing-tmp/current-documents.png", fullPage: true });

  await page.goto("/pipelines");
  await page.waitForTimeout(2000);
  await page.screenshot({ path: "testing-tmp/current-pipelines.png", fullPage: true });

  await page.goto("/deploy");
  await page.waitForTimeout(2000);
  await page.screenshot({ path: "testing-tmp/current-deploy.png", fullPage: true });

  await page.goto("/diagnose");
  await page.waitForTimeout(2000);
  await page.screenshot({ path: "testing-tmp/current-diagnose.png", fullPage: true });
});
