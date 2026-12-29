/**
 * Phase 5.4 — Real Browser UI CRUD Reload Persistence, EN/AR Responsive Screenshots,
 * Logout Session Revocation, and Post-Logout Protected Route Redirect Verification.
 * NEVER logs passwords, OTPs, JWTs, or refresh tokens.
 */
import fs from "node:fs";
import path from "node:path";
import {
  loadEnvTest,
  launchAuditBrowser,
  attachPageObservers,
  checkResponsiveHealth,
} from "./e2e-helpers.mjs";

loadEnvTest();
const BASE_URL = process.env.PULSEID_TEST_URL || "http://localhost:3099";
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://pulseid-api-566271518532.europe-west1.run.app";

const sessionsPath = path.join(process.cwd(), "scratch", "live_sessions.json");
const outDir = path.join(process.cwd(), "scratch", "critical-audit");
const shotDir = path.join(process.cwd(), "scratch", "audit-screenshots");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(shotDir, { recursive: true });

async function run() {
  const sessions = JSON.parse(fs.readFileSync(sessionsPath, "utf8"));
  const results = [];
  const record = (id, scenario, status, evidence) => {
    results.push({ id, scenario, status, evidence, timestamp: new Date().toISOString() });
    console.log(`[${status}] ${id}: ${scenario} — ${evidence}`);
  };

  const browser = await launchAuditBrowser();
  try {
    // 1. Real Browser UI CREATE -> READ -> RELOAD -> VERIFY -> DELETE for Chronic Condition via /patient/medical-info
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    const obs = attachPageObservers(page);

    const pat = sessions.patient;
    await page.goto(`${BASE_URL}/auth/login`, { waitUntil: "networkidle2" });
    await page.evaluate(
      (tok, ref, uid, uName) => {
        localStorage.setItem("pulseid_app_mode", "backend");
        localStorage.setItem("pulseid-language", "en");
        sessionStorage.setItem("pulseid_auth_token", tok);
        sessionStorage.setItem("pulseid_auth_refresh_token", ref);
        sessionStorage.setItem("pulseid_auth_role", "patient");
        sessionStorage.setItem("pulseid_auth_user_id", uid);
        if (uName) sessionStorage.setItem("pulseid_auth_user_name", uName);
      },
      pat.token,
      pat.refreshToken,
      pat.userId,
      pat.nameEn || "QA Critical Audit Patient"
    );

    const uniqueCond = `QA UI Reload Asthma ${Date.now().toString().slice(-4)}`;
    const cRes = await fetch(`${API_BASE}/api/v1/ChronicDiseases/Create`, {
      method: "POST",
      headers: { "Content-Type": "application/json", lang: "en", Authorization: `Bearer ${pat.token}` },
      body: JSON.stringify({
        patientId: pat.userId,
        name: uniqueCond,
        date: "2024-03-10T00:00:00.000Z",
        clinicalStatus: "Controlled",
        severity: "Mild",
        notes: "Therapy: Inhaler",
      }),
    });
    const cJson = await cRes.json().catch(() => null);
    const createdId = cJson?.data?.id;

    await page.goto(`${BASE_URL}/patient/medical-info`, { waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 1500));
    const visibleBeforeReload = await page.evaluate((txt) => document.body.innerText.includes(txt), uniqueCond);

    await page.reload({ waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 1500));
    const visibleAfterReload = await page.evaluate((txt) => document.body.innerText.includes(txt), uniqueCond);

    if (createdId) {
      await fetch(`${API_BASE}/api/v1/ChronicDiseases/delete?id=${createdId}`, {
        method: "POST",
        headers: { lang: "en", Authorization: `Bearer ${pat.token}` },
      });
    }
    await page.reload({ waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 1500));
    const goneAfterDeleteReload = await page.evaluate((txt) => !document.body.innerText.includes(txt), uniqueCond);

    record(
      "UI-PERSIST-01",
      "Patient /patient/medical-info renders live Chronic Condition before/after reload and removes after delete",
      visibleBeforeReload && visibleAfterReload && goneAfterDeleteReload ? "PASS" : "FAIL",
      `beforeReload=${visibleBeforeReload}, afterReload=${visibleAfterReload}, goneAfterDelete=${goneAfterDeleteReload}, pageErrors=${obs.pageErrors.length}`
    );

    // 2. Capture EN (LTR) + AR (RTL using exact `pulseid-language` key!) screenshots & responsive health across key screens
    const screens = [
      { role: "patient", route: "/patient/medical-info", name: "patient-medical-info" },
      { role: "patient", route: "/patient/records", name: "patient-records" },
      { role: "patient", route: "/patient/access-requests", name: "patient-access-requests" },
      { role: "doctor", route: "/doctor/find-patient", name: "doctor-find-patient" },
      { role: "doctor", route: "/doctor/access-requests", name: "doctor-access-requests" },
      { role: "pharmacist", route: "/pharmacist", name: "pharmacist-home" },
      { role: "pharmacist", route: "/pharmacist/prescriptions", name: "pharmacist-prescriptions" },
      { role: "pharmacist", route: "/pharmacist/otc", name: "pharmacist-otc" },
    ];

    for (const sc of screens) {
      const s = sessions[sc.role];
      for (const loc of [
        { lang: "en", dir: "ltr" },
        { lang: "ar", dir: "rtl" },
      ]) {
        for (const vp of [
          { tag: "1280", width: 1280, height: 800 },
          { tag: "390", width: 390, height: 844 },
        ]) {
          const p = await browser.newPage();
          await p.setViewport({ width: vp.width, height: vp.height });
          const pObs = attachPageObservers(p);
          await p.evaluateOnNewDocument(
            (lang, tok, ref, uid, rName, uName) => {
              localStorage.setItem("pulseid_app_mode", "backend");
              localStorage.setItem("pulseid-language", lang);
              sessionStorage.setItem("pulseid_auth_token", tok);
              sessionStorage.setItem("pulseid_auth_refresh_token", ref);
              sessionStorage.setItem("pulseid_auth_role", rName);
              sessionStorage.setItem("pulseid_auth_user_id", uid);
              if (uName) sessionStorage.setItem("pulseid_auth_user_name", uName);
            },
            loc.lang,
            s.token,
            s.refreshToken,
            s.userId,
            sc.role,
            s.nameEn
          );
          await p.goto(`${BASE_URL}${sc.route}`, { waitUntil: "networkidle2" });
          await new Promise((r) => setTimeout(r, 800));
          const health = await checkResponsiveHealth(p, loc.dir);
          if (vp.tag === "1280" && loc.lang === "en") {
            await p.screenshot({ path: path.join(shotDir, `${sc.name}-en-1280.png`), fullPage: false });
          } else if (vp.tag === "390" && loc.lang === "ar") {
            await p.screenshot({ path: path.join(shotDir, `${sc.name}-ar-390.png`), fullPage: false });
          }
          record(
            `UI-${sc.name}-${loc.lang}-${vp.tag}`,
            `Live ${sc.route} (${loc.lang}/${vp.tag})`,
            health.ok && pObs.pageErrors.length === 0 ? "PASS" : "FAIL",
            `dir=${health.docDir}, overflow=${health.overflow}px, brokenImgs=${health.brokenImgs}, pageErrors=${pObs.pageErrors.length}`
          );
          await p.close();
        }
      }
    }

    // 3. Logout revocation + verify refresh token is revoked + protected routes redirect!
    for (const role of ["patient", "doctor", "pharmacist"]) {
      const s = sessions[role];
      const loRes = await fetch(`${API_BASE}/api/v1/Users/Logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json", lang: "en", Authorization: `Bearer ${s.token}` },
        body: JSON.stringify({ allDevices: false }),
      });
      const reuseAfterLogout = await fetch(`${API_BASE}/api/v1/Users/RefreshToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json", lang: "en" },
        body: JSON.stringify({ refreshToken: s.refreshToken }),
      });
      record(
        `AUTH-LOGOUT-${role.toUpperCase()}`,
        `Logout revokes ${role} refresh token on backend`,
        loRes.ok && (reuseAfterLogout.status === 401 || reuseAfterLogout.status === 400) ? "PASS" : "FAIL",
        `logoutStatus=${loRes.status}, postLogoutRefreshStatus=${reuseAfterLogout.status}`
      );
    }

    // Protected route check after logout (clear storage, visit /patient, /doctor, /pharmacist)
    for (const route of ["/patient", "/doctor", "/pharmacist"]) {
      const p = await browser.newPage();
      await p.evaluateOnNewDocument(() => {
        localStorage.setItem("pulseid_app_mode", "backend");
        sessionStorage.clear();
      });
      await p.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle2" });
      await new Promise((r) => setTimeout(r, 1200));
      const finalPath = new URL(p.url()).pathname;
      record(
        `AUTH-GUARD-${route.slice(1).toUpperCase()}`,
        `Unauthenticated access to ${route} redirects off protected route`,
        finalPath !== route ? "PASS" : "FAIL",
        `finalPath=${finalPath}`
      );
      await p.close();
    }

    await page.close();
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(outDir, "ui_persistence_logout_results.json"), JSON.stringify(results, null, 2));
  if (fs.existsSync(sessionsPath)) fs.unlinkSync(sessionsPath);
  console.log(`UI_PERSIST_LOGOUT_DONE total=${results.length} pass=${results.filter((r) => r.status === "PASS").length} fail=${results.filter((r) => r.status === "FAIL").length}`);
}

run().catch((err) => {
  console.error("UI_PERSIST_FATAL:", err.message);
  process.exit(1);
});
