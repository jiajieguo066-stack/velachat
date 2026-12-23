import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = process.env.SHOT_DIR || "/opt/cursor/artifacts";
fs.mkdirSync(OUT, { recursive: true });

const errors = [];

function attach(page, label) {
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`${label}: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`${label}: ${err.message}`));
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: false });
  return file;
}

async function dismissCookies(page) {
  const btn = page.getByRole("button", { name: /essential only/i });
  await btn.waitFor({ timeout: 8000 });
  await btn.click();
}

const browser = await chromium.launch({ headless: true });
const results = [];

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  attach(desktop, "desktop");

  await desktop.goto(BASE + "/", { waitUntil: "networkidle" });
  await dismissCookies(desktop);
  await desktop.waitForTimeout(800);
  results.push(["home-desktop", await shot(desktop, "homepage_desktop.png")]);

  const bubble = desktop.locator(".vela-bubble");
  await bubble.waitFor({ timeout: 8000 });
  await bubble.click();
  const frame = desktop.frameLocator(".vela-frame");
  await frame.getByPlaceholder(/write a message/i).fill("What is the return window?");
  await frame.getByRole("button", { name: /^send$/i }).click();
  await frame.getByText(/30 days/i).waitFor({ timeout: 10000 });
  results.push(["widget-open", await shot(desktop, "homepage_live_widget.png")]);
  await bubble.click();

  await desktop.locator("#sandbox").scrollIntoViewIfNeeded();
  await desktop.locator("#sandbox").getByPlaceholder(/write a message/i).fill("How long does shipping take?");
  await desktop.locator("#sandbox").getByRole("button", { name: /^send$/i }).click();
  await desktop.locator("#sandbox").getByText(/3 to 5 business days/i).waitFor({ timeout: 10000 });
  results.push(["sandbox-chat", "ok"]);

  await desktop.goto(BASE + "/pricing", { waitUntil: "networkidle" });
  await desktop.getByText("Most popular").waitFor();
  results.push(["pricing-desktop", await shot(desktop, "pricing_desktop.png")]);

  await desktop.goto(BASE + "/login", { waitUntil: "networkidle" });
  await desktop.getByRole("button", { name: /demo workspace/i }).click();
  await desktop.waitForURL("**/app", { timeout: 10000 });
  await desktop.getByRole("heading", { name: /overview/i }).waitFor();
  await desktop.getByText("Vela Demo").waitFor();
  const sidebar = await desktop.locator("aside").count();
  if (sidebar) throw new Error("Workspace still has a left sidebar");
  await desktop.getByRole("link", { name: /knowledge/i }).waitFor();
  results.push(["workspace-desktop", await shot(desktop, "workspace_desktop.png")]);

  await desktop.getByRole("link", { name: /knowledge/i }).click();
  await desktop.waitForURL("**/app/knowledge");
  await desktop.locator("textarea").first().fill("Northline gift wrapping is complimentary on orders over $120.");
  await desktop.getByRole("button", { name: /index text/i }).click();
  await desktop.getByRole("cell", { name: /untitled text/i }).waitFor({ timeout: 8000 });
  results.push(["knowledge-upload", await shot(desktop, "workspace_knowledge.png")]);

  await desktop.getByRole("link", { name: /^widget$/i }).click();
  await desktop.waitForURL("**/app/widget");
  await desktop.getByText(/embed script/i).waitFor();
  await desktop.locator("textarea").first().waitFor();
  await desktop.waitForFunction(() => {
    const area = document.querySelector("textarea");
    return !!area && area.value.length > 10;
  });
  results.push(["widget-customizer", await shot(desktop, "workspace_widget.png")]);

  await desktop.goto(BASE + "/embed/agt_northline", { waitUntil: "networkidle" });
  await desktop.getByPlaceholder(/write a message/i).fill("Do you ship to Japan?");
  await desktop.getByRole("button", { name: /^send$/i }).click();
  await desktop.getByText(/7 to 14 business days|ships to Japan/i).waitFor({ timeout: 10000 });
  results.push(["embed", await shot(desktop, "embed_desktop.png")]);

  const widgetJs = await desktop.request.get(BASE + "/widget.js");
  if (!widgetJs.ok() || !(await widgetJs.text()).includes("data-agent-id")) {
    throw new Error("widget.js did not load correctly");
  }

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  attach(mobile, "mobile");
  await mobile.goto(BASE + "/", { waitUntil: "networkidle" });
  await dismissCookies(mobile);
  await mobile.waitForTimeout(600);
  results.push(["home-mobile", await shot(mobile, "homepage_mobile.png")]);

  await mobile.goto(BASE + "/pricing", { waitUntil: "networkidle" });
  results.push(["pricing-mobile", await shot(mobile, "pricing_mobile.png")]);

  await mobile.goto(BASE + "/login", { waitUntil: "networkidle" });
  await mobile.getByRole("button", { name: /demo workspace/i }).click();
  await mobile.waitForURL("**/app", { timeout: 10000 });
  await mobile.getByText("Northline Concierge").waitFor({ timeout: 8000 });
  if (await mobile.locator("aside").count()) throw new Error("Mobile workspace still has a sidebar");
  results.push(["workspace-mobile", await shot(mobile, "workspace_mobile.png")]);

  await mobile.goto(BASE + "/embed/agt_northline", { waitUntil: "networkidle" });
  results.push(["embed-mobile", await shot(mobile, "embed_mobile.png")]);
} catch (err) {
  console.error("VERIFY_FAIL", err);
  process.exitCode = 1;
} finally {
  await browser.close();
}

console.log(JSON.stringify({ results, errors }, null, 2));
if (errors.length) process.exitCode = 1;
