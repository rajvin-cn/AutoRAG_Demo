import { chromium } from "playwright";
import fs from "fs";

const OUT = "C:\\00_AI_Architect\\19_AI_Product Engineering\\Batch_2.0\\PROJECT-6-AutoRAG-Architect\\testing\\results\\dashboard-design-2";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 950 } });

const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`); });

await page.goto("http://localhost:3001/login", { waitUntil: "networkidle", timeout: 30000 });
await page.waitForTimeout(500);
await page.getByRole("button", { name: /sign in/i }).click({ force: true });
try { await page.waitForURL(/\/dashboard/, { timeout: 15000 }); } catch {}
await page.waitForTimeout(800);

// bigger logo screenshot
errors.length = 0;
await page.goto("http://localhost:3001/dashboard", { waitUntil: "networkidle", timeout: 30000 });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/dashboard-biglogo.png`, fullPage: false });
console.log(`/dashboard: newErrors=${errors.length}`);
if (errors.length) console.log(errors.join("\n"));

// scroll-to-top button
await page.evaluate(() => window.scrollTo(0, 2000));
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT}/dashboard-scrolltop-btn.png`, fullPage: false });

// dashboard/[id] back button -- click a real pipeline row instead of guessing an ID
errors.length = 0;
await page.goto("http://localhost:3001/dashboard", { waitUntil: "networkidle", timeout: 30000 });
await page.waitForTimeout(600);
const pipelineLink = page.locator('a[href^="/dashboard/"]').first();
const href = await pipelineLink.getAttribute("href").catch(() => null);
if (href) {
  await page.goto(`http://localhost:3001${href}`, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(600);
  console.log(`/dashboard/[id] (${href}): newErrors=${errors.length}`);
  if (errors.length) console.log(errors.join("\n"));
  await page.screenshot({ path: `${OUT}/pipeline-detail-back.png`, fullPage: false });
} else {
  console.log("No pipeline detail link found on /dashboard to test.");
}

await browser.close();
console.log("DONE");
