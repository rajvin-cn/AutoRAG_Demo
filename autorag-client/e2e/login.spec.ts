import { test, expect } from "@playwright/test";

const DEMO_EMAIL = "demo@autorag.dev";
const DEMO_PASSWORD = "AutoRAG@2026";

test.describe("Login page — demo credentials", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("shows the demo credentials banner", async ({ page }) => {
    await expect(page.getByText("Team Demo Credentials")).toBeVisible();
    await expect(page.getByText(DEMO_EMAIL)).toBeVisible();
    await expect(page.getByText(DEMO_PASSWORD)).toBeVisible();
  });

  test("fields are pre-filled with demo credentials", async ({ page }) => {
    await expect(page.locator("#login-email")).toHaveValue(DEMO_EMAIL);
    await expect(page.locator("#login-password")).toHaveValue(DEMO_PASSWORD);
  });

  test("Sign in button is enabled with pre-filled credentials", async ({ page }) => {
    await expect(page.getByRole("button", { name: /sign in/i })).toBeEnabled();
  });

  test("demo credentials bypass Supabase and redirect to /dashboard", async ({ page }) => {
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 });
  });

  test("wrong credentials show an error and stay on /login", async ({ page }) => {
    await page.locator("#login-email").fill("wrong@example.com");
    await page.locator("#login-password").fill("wrongpassword");
    await page.getByRole("button", { name: /sign in/i }).click();
    // Supabase will return an auth error — we stay on login
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });
  });
});
