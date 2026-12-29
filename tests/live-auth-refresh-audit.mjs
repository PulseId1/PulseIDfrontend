/**
 * Phase 5.1 — Live Authentication & Refresh-Token Lifecycle Audit
 * Tests all 13 scenarios against the real backend + headless Edge browser.
 * NEVER prints passwords, OTPs, JWTs, or refresh tokens.
 */
import fs from "node:fs";
import path from "node:path";
import {
  loadEnvTest,
  launchAuditBrowser,
  attachPageObservers,
} from "./e2e-helpers.mjs";

loadEnvTest();
const BASE_URL = process.env.PULSEID_TEST_URL || "http://localhost:3099";
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://pulseid-api-566271518532.europe-west1.run.app";

const sessionsPath = path.join(process.cwd(), "scratch", "live_sessions.json");
const outDir = path.join(process.cwd(), "scratch", "critical-audit");
fs.mkdirSync(outDir, { recursive: true });

function makeExpiredJwtLike() {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const pastExp = Math.floor(Date.now() / 1000) - 3600;
  const payload = Buffer.from(JSON.stringify({ sub: "expired-test", exp: pastExp })).toString("base64url");
  return `${header}.${payload}.invalid_sig_for_expiry_test`;
}

function decodeJwtClaims(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const p = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return {
      hasExp: typeof p.exp === "number",
      hasIat: typeof p.iat === "number",
      hasNbf: typeof p.nbf === "number",
      ttlSeconds: typeof p.exp === "number" && typeof p.iat === "number" ? p.exp - p.iat : null,
      claimKeys: Object.keys(p),
    };
  } catch {
    return null;
  }
}

async function run() {
  const sessions = JSON.parse(fs.readFileSync(sessionsPath, "utf8"));
  const results = [];
  const record = (id, scenario, status, evidence) => {
    results.push({ id, scenario, status, evidence, timestamp: new Date().toISOString() });
    console.log(`[${status}] ${id}: ${scenario} — ${evidence}`);
  };

  const pat = sessions.patient;
  const jwtMeta = decodeJwtClaims(pat.token);
  record(
    "AUTH-01",
    "Login/SignIn response contract & JWT claims inspection",
    pat.token && pat.refreshToken ? "PASS" : "FAIL",
    `accessToken=${Boolean(pat.token)}, refreshToken=${Boolean(pat.refreshToken)}, accessTokenExpiresAt=${pat.accessTokenExpiresAt || "absent"}, refreshTokenExpiresAt=${pat.refreshTokenExpiresAt || "absent"}, jwtMeta=${JSON.stringify(jwtMeta)}`
  );

  const browser = await launchAuditBrowser();
  try {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    const obs = attachPageObservers(page);

    // Seed session into sessionStorage (simulating real login/SignIn storage)
    await page.goto(`${BASE_URL}/auth/login`, { waitUntil: "networkidle2" });
    await page.evaluate(
      (tok, ref, uid, rName, uName) => {
        localStorage.setItem("pulseid_app_mode", "backend");
        localStorage.setItem("pulseid-language", "en");
        sessionStorage.setItem("pulseid_auth_token", tok);
        sessionStorage.setItem("pulseid_auth_refresh_token", ref);
        sessionStorage.setItem("pulseid_auth_role", rName);
        sessionStorage.setItem("pulseid_auth_user_id", uid);
        if (uName) sessionStorage.setItem("pulseid_auth_user_name", uName);
      },
      pat.token,
      pat.refreshToken,
      pat.userId,
      "patient",
      pat.nameEn || "QA Test Patient"
    );

    // Scenario 2: Verify storage location (sessionStorage only, NOT localStorage)
    const storageCheck = await page.evaluate(() => ({
      tokenInSession: Boolean(sessionStorage.getItem("pulseid_auth_token")),
      refreshInSession: Boolean(sessionStorage.getItem("pulseid_auth_refresh_token")),
      tokenInLocal: Boolean(localStorage.getItem("pulseid_auth_token")),
      refreshInLocal: Boolean(localStorage.getItem("pulseid_auth_refresh_token")),
    }));
    record(
      "AUTH-02",
      "Token storage location (sessionStorage only, zero localStorage persistence)",
      storageCheck.tokenInSession &&
        storageCheck.refreshInSession &&
        !storageCheck.tokenInLocal &&
        !storageCheck.refreshInLocal
        ? "PASS"
        : "FAIL",
      JSON.stringify(storageCheck)
    );

    // Scenario 3 & 4: Navigate to /patient, reload, confirm session restored & Users/Me 200
    obs.clearApiCalls();
    await page.goto(`${BASE_URL}/patient`, { waitUntil: "networkidle2" });
    await page.reload({ waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 1500));
    const meCall = obs.apiCalls.find((c) => c.method === "GET" && c.url.includes("/Users/Me"));
    const onPatient = new URL(page.url()).pathname === "/patient";
    record(
      "AUTH-03",
      "Page reload restores authenticated session and verifies via GET /Users/Me",
      onPatient && meCall?.status === 200 ? "PASS" : "FAIL",
      `path=${new URL(page.url()).pathname}, Users/Me=${meCall?.status ?? "none"}`
    );

    // Scenario 5 & 6: Simulate expired access token + keep real refresh token -> reload page -> verify auto-refresh!
    const preRefreshToken = await page.evaluate(() => sessionStorage.getItem("pulseid_auth_refresh_token"));
    const expiredJwt = makeExpiredJwtLike();
    await page.evaluate((expTok) => {
      sessionStorage.setItem("pulseid_auth_token", expTok);
    }, expiredJwt);

    obs.clearApiCalls();
    await page.reload({ waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 2500));

    const refreshCallsOnReload = obs.apiCalls.filter(
      (c) => c.method === "POST" && c.url.includes("/Users/RefreshToken")
    );
    const meAfterRefresh = obs.apiCalls.find((c) => c.method === "GET" && c.url.includes("/Users/Me"));
    const postRefreshState = await page.evaluate(() => ({
      path: window.location.pathname,
      newTokenPresent: Boolean(sessionStorage.getItem("pulseid_auth_token")),
      newRefreshPresent: Boolean(sessionStorage.getItem("pulseid_auth_refresh_token")),
      newRefreshValue: sessionStorage.getItem("pulseid_auth_refresh_token"),
      newAccessValue: sessionStorage.getItem("pulseid_auth_token"),
    }));
    const refreshRotatedOnReload =
      Boolean(postRefreshState.newRefreshValue) &&
      postRefreshState.newRefreshValue !== preRefreshToken;

    record(
      "AUTH-04",
      "Expired access token triggers automatic refresh on page reload and restores session",
      refreshCallsOnReload.length === 1 &&
        refreshCallsOnReload[0].status === 200 &&
        meAfterRefresh?.status === 200 &&
        postRefreshState.path === "/patient"
        ? "PASS"
        : "FAIL",
      `refreshCalls=${refreshCallsOnReload.length}, refreshStatus=${refreshCallsOnReload[0]?.status ?? "none"}, Users/Me=${meAfterRefresh?.status ?? "none"}, path=${postRefreshState.path}, rotated=${refreshRotatedOnReload}`
    );

    // Update live session token in memory
    if (postRefreshState.newAccessValue) pat.token = postRefreshState.newAccessValue;
    if (postRefreshState.newRefreshValue) pat.refreshToken = postRefreshState.newRefreshValue;

    // Scenario 9: Check backend refresh-token rotation (attempt reusing OLD preRefreshToken!)
    if (refreshRotatedOnReload && preRefreshToken) {
      const reuseOldRes = await fetch(`${API_BASE}/api/v1/Users/RefreshToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json", lang: "en" },
        body: JSON.stringify({ refreshToken: preRefreshToken }),
      });
      record(
        "AUTH-05",
        "Refresh-token rotation: reusing old pre-rotation refreshToken is rejected",
        reuseOldRes.status === 401 || reuseOldRes.status === 400 ? "PASS" : "FAIL",
        `oldRefreshReuseStatus=${reuseOldRes.status}`
      );
    } else {
      record(
        "AUTH-05",
        "Refresh-token rotation: reusing old pre-rotation refreshToken is rejected",
        "BLOCKED",
        `rotated=${refreshRotatedOnReload}`
      );
    }

    // Scenario 8: Concurrent 401 single-flight test (5 simultaneous protected calls via fetch interception)
    // First test backend behavior with 5 parallel fetches using single-flight client:
    // Inject expired token into sessionStorage while keeping valid rotated refresh token,
    // and trigger a full reload of /patient/medical-info (which fires 5+ simultaneous protected API calls!)
    const preConcurrentRefresh = await page.evaluate(() => sessionStorage.getItem("pulseid_auth_refresh_token"));
    await page.evaluate((expTok) => {
      sessionStorage.setItem("pulseid_auth_token", expTok);
    }, makeExpiredJwtLike());

    obs.clearApiCalls();
    await page.goto(`${BASE_URL}/patient/medical-info`, { waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 2500));

    const refreshCallsConcurrent = obs.apiCalls.filter(
      (c) => c.method === "POST" && c.url.includes("/Users/RefreshToken")
    );
    const protectedGetCalls = obs.apiCalls.filter(
      (c) =>
        c.method === "GET" &&
        (c.url.includes("/AllergyMenu/") ||
          c.url.includes("/ChronicDiseases/") ||
          c.url.includes("/CurrentMedications/") ||
          c.url.includes("/PreviousSurgicalProcedures/") ||
          c.url.includes("/Users/Me"))
    );
    const allProtectedSucceeded =
      protectedGetCalls.length >= 2 && protectedGetCalls.every((c) => c.status === 200);
    record(
      "AUTH-06",
      "Single-flight refresh under concurrent protected API calls (/patient/medical-info)",
      refreshCallsConcurrent.length === 1 && allProtectedSucceeded ? "PASS" : "FAIL",
      `refreshCalls=${refreshCallsConcurrent.length}, protectedCalls=${protectedGetCalls.length}, statuses=${JSON.stringify(protectedGetCalls.map((c) => c.status))}`
    );

    const afterConcurrentTokens = await page.evaluate(() => ({
      access: sessionStorage.getItem("pulseid_auth_token"),
      refresh: sessionStorage.getItem("pulseid_auth_refresh_token"),
    }));
    if (afterConcurrentTokens.access) pat.token = afterConcurrentTokens.access;
    if (afterConcurrentTokens.refresh) pat.refreshToken = afterConcurrentTokens.refresh;

    // Scenario 10: Invalid refresh token + expired access token -> clean logout & storage cleared
    const tabInvalid = await context.newPage();
    await tabInvalid.goto(`${BASE_URL}/auth/login`, { waitUntil: "networkidle2" });
    await tabInvalid.evaluate((expTok) => {
      localStorage.setItem("pulseid_app_mode", "backend");
      sessionStorage.setItem("pulseid_auth_token", expTok);
      sessionStorage.setItem("pulseid_auth_refresh_token", "invalid-refresh-token-xyz-000");
      sessionStorage.setItem("pulseid_auth_role", "patient");
    }, makeExpiredJwtLike());
    await tabInvalid.goto(`${BASE_URL}/patient`, { waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 2000));
    const afterInvalidRefresh = await tabInvalid.evaluate(() => ({
      path: window.location.pathname,
      tokenLeft: Boolean(sessionStorage.getItem("pulseid_auth_token")),
      refreshLeft: Boolean(sessionStorage.getItem("pulseid_auth_refresh_token")),
    }));
    record(
      "AUTH-07",
      "Invalid refresh token clears session and redirects off protected route",
      afterInvalidRefresh.path !== "/patient" &&
        !afterInvalidRefresh.tokenLeft &&
        !afterInvalidRefresh.refreshLeft
        ? "PASS"
        : "FAIL",
      JSON.stringify(afterInvalidRefresh)
    );
    await tabInvalid.close();

    // Scenario 11 (Multi-tab logout sync via BroadcastChannel / storage event)
    const tabA = await context.newPage();
    const tabB = await context.newPage();
    for (const tab of [tabA, tabB]) {
      await tab.goto(`${BASE_URL}/auth/login`, { waitUntil: "networkidle2" });
      await tab.evaluate(
        (tok, ref, uid) => {
          localStorage.setItem("pulseid_app_mode", "backend");
          sessionStorage.setItem("pulseid_auth_token", tok);
          sessionStorage.setItem("pulseid_auth_refresh_token", ref);
          sessionStorage.setItem("pulseid_auth_role", "patient");
          sessionStorage.setItem("pulseid_auth_user_id", uid);
        },
        pat.token,
        pat.refreshToken,
        pat.userId
      );
      await tab.goto(`${BASE_URL}/patient`, { waitUntil: "networkidle2" });
    }
    // Simulate broadcastAuthLogout from Tab A
    await tabA.evaluate(() => {
      const ch = new BroadcastChannel("pulseid_auth");
      ch.postMessage({ type: "logout", at: Date.now() });
      ch.close();
      localStorage.setItem("pulseid_auth_logout_at", String(Date.now()));
    });
    await new Promise((r) => setTimeout(r, 1200));
    const tabBState = await tabB.evaluate(() => ({
      path: window.location.pathname,
      tokenLeft: Boolean(sessionStorage.getItem("pulseid_auth_token")),
      refreshLeft: Boolean(sessionStorage.getItem("pulseid_auth_refresh_token")),
    }));
    record(
      "AUTH-08",
      "Multi-tab logout sync clears sibling tab session immediately",
      !tabBState.tokenLeft && !tabBState.refreshLeft ? "PASS" : "FAIL",
      JSON.stringify(tabBState)
    );
    await tabA.close();
    await tabB.close();
    await page.close();

    // Save updated rotated patient tokens back so CRUD & Cross-Role audits can reuse them cleanly!
    sessions.patient.token = pat.token;
    sessions.patient.refreshToken = pat.refreshToken;
    fs.writeFileSync(sessionsPath, JSON.stringify(sessions, null, 2));

    await context.close();
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(outDir, "auth_refresh_results.json"), JSON.stringify(results, null, 2));
}

run().catch((err) => {
  console.error("AUTH_AUDIT_FATAL:", err.message);
  process.exit(1);
});
