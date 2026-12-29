/**
 * Reusable PulseID Live E2E & CRUD Audit Utilities
 * Builds on existing puppeteer-core + Node test tooling.
 *
 * Security guarantees:
 * - Reads test configuration from .env.test / process.env.
 * - Never logs passwords, OTPs, JWTs, or personal details.
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";

const DEFAULT_EDGE_PATH =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

export function loadEnvTest(envPath = path.join(process.cwd(), ".env.test")) {
  if (!fs.existsSync(envPath)) {
    return {};
  }
  const parsed = {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
    parsed[key] = process.env[key];
  }
  return parsed;
}

export function requireConfiguredPassword(env = process.env) {
  const pw = env.TEST_USER_PASSWORD;
  if (!pw || pw === "__USER_SUPPLIED_PASSWORD__" || pw.trim().length < 6) {
    throw new Error(
      "TEST_USER_PASSWORD is not configured in .env.test or environment."
    );
  }
  return pw;
}

export function maskSecret(value) {
  if (!value) return "<empty>";
  return `***(${String(value).length} chars)`;
}

export async function launchAuditBrowser() {
  const executablePath = fs.existsSync(DEFAULT_EDGE_PATH)
    ? DEFAULT_EDGE_PATH
    : undefined;
  return puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
}

export function attachPageObservers(page, apiBasePattern = "pulseid-api-") {
  const pageErrors = [];
  const consoleErrors = [];
  const apiCalls = [];

  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("response", async (res) => {
    const url = res.url();
    if (!url.includes(apiBasePattern)) return;
    let bodyPreview = "";
    try {
      const ct = res.headers()["content-type"] || "";
      if (ct.includes("application/json")) {
        const text = await res.text();
        // Redact any token/password fields if ever present
        bodyPreview = text
          .replace(/"(token|refreshToken|jwt|password)"\s*:\s*"[^"]*"/gi, '"$1":"[REDACTED]"')
          .slice(0, 400);
      }
    } catch {
      // ignore stream read errors on redirects/preflights
    }
    apiCalls.push({
      method: res.request().method(),
      url: url.replace(/^https?:\/\/[^/]+/, ""),
      status: res.status(),
      bodyPreview,
    });
  });

  return {
    pageErrors,
    consoleErrors,
    apiCalls,
    clearApiCalls: () => {
      apiCalls.length = 0;
    },
  };
}

export async function setLocaleAndViewport(page, { language = "en", width = 1280, height = 800 }) {
  await page.setViewport({ width, height });
  await page.evaluateOnNewDocument((lang) => {
    localStorage.setItem("pulseid-language", lang);
    localStorage.setItem("pulseid_app_mode", "backend");
  }, language);
}

export async function checkResponsiveHealth(page, expectedDir) {
  return page.evaluate((dir) => {
    const docDir = document.documentElement.dir || "ltr";
    const overflow = Math.max(
      0,
      document.documentElement.scrollWidth - window.innerWidth
    );
    const brokenImgs = Array.from(document.images).filter(
      (img) => img.complete && img.naturalWidth === 0
    ).length;
    return {
      ok: docDir === dir && overflow <= 2 && brokenImgs === 0,
      docDir,
      overflow,
      brokenImgs,
    };
  }, expectedDir);
}

export class AuditRecorder {
  constructor(runId) {
    this.runId = runId;
    this.entries = [];
    this.createdResources = [];
  }

  record({
    role,
    feature,
    operation,
    uiResult,
    apiResult,
    persistence,
    error = "",
    evidence = "",
  }) {
    this.entries.push({
      role,
      feature,
      operation,
      uiResult,
      apiResult,
      persistence,
      error,
      evidence,
      timestamp: new Date().toISOString(),
    });
  }

  trackResource({ role, resourceType, id, label }) {
    this.createdResources.push({
      role,
      resourceType,
      id,
      label,
      deleted: false,
    });
  }

  markDeleted(resourceType, id) {
    const item = this.createdResources.find(
      (r) => r.resourceType === resourceType && String(r.id) === String(id)
    );
    if (item) item.deleted = true;
  }

  assertNoUnhandledErrors(observers) {
    assert.equal(
      observers.pageErrors.length,
      0,
      `Uncaught pageerrors: ${observers.pageErrors.join(" | ")}`
    );
  }
}

export function saveAuditState(stateObj, filePath = path.join(process.cwd(), "scratch", "e2e_audit_state.json")) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(stateObj, null, 2), "utf8");
}

export function loadAuditState(filePath = path.join(process.cwd(), "scratch", "e2e_audit_state.json")) {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}
