/**
 * PulseID — Light/Dark Theme, Persistence, Responsive & Browser Credentialed CORS QA
 * Mode: Demo Mode Sandbox for UI/Theme QA; public BloodType/GetAll for browser CORS check.
 */
import fs from "node:fs";
import path from "node:path";
import {
  launchAuditBrowser,
  attachPageObservers,
  checkResponsiveHealth,
} from "./e2e-helpers.mjs";

const BASE_URL = process.env.PULSEID_TEST_URL || "http://localhost:3000";
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://pulseid-api-566271518532.europe-west1.run.app";

const outDir = path.join(process.cwd(), "scratch", "figma-cache");
const shotDir = path.join(process.cwd(), "scratch", "figma-qa-screenshots");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(shotDir, { recursive: true });

const ROUTES_BY_ROLE = {
  patient: [
    { route: "/patient", slug: "patient-home", saveDark: true },
    { route: "/patient/profile", slug: "patient-profile", saveDark: true },
    { route: "/patient/medical-info", slug: "patient-medical-info", saveDark: false },
    { route: "/patient/records", slug: "patient-records", saveDark: false },
    { route: "/patient/access-requests", slug: "patient-access-requests", saveDark: false },
  ],
  doctor: [
    { route: "/doctor", slug: "doctor-home", saveDark: true },
    { route: "/doctor/profile", slug: "doctor-profile", saveDark: true },
    { route: "/doctor/find-patient", slug: "doctor-find-patient", saveDark: false },
    { route: "/doctor/access-requests", slug: "doctor-access-requests", saveDark: false },
  ],
  pharmacist: [
    { route: "/pharmacist", slug: "pharmacist-home", saveDark: true },
    { route: "/pharmacist/profile", slug: "pharmacist-profile", saveDark: true },
    { route: "/pharmacist/patient?tab=find", slug: "pharmacist-find-patient", saveDark: false },
    { route: "/pharmacist/patient?tab=my-patients", slug: "pharmacist-my-patients", saveDark: false },
    { route: "/pharmacist/access-requests", slug: "pharmacist-access-requests", saveDark: false },
    { route: "/pharmacist/activities", slug: "pharmacist-activities", saveDark: false },
    { route: "/pharmacist/prescriptions", slug: "pharmacist-prescriptions", saveDark: false },
    { route: "/pharmacist/otc", slug: "pharmacist-otc", saveDark: false },
  ],
};

async function run() {
  const results = [];
  const browser = await launchAuditBrowser();
  try {
    // 1. Browser-based credentialed CORS verification (http://localhost:3000 vs https://example.com)
    const corsPage = await browser.newPage();
    await corsPage.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
    const allowedOriginRes = await corsPage.evaluate(async (api) => {
      try {
        const r = await fetch(`${api}/api/v1/BloodType/GetAll?PageNumber=1&PageSize=5`, {
          credentials: "include",
        });
        const j = await r.json();
        return { ok: r.ok, status: r.status, count: j?.data?.result?.length ?? 0 };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    }, API_BASE);
    console.log("BROWSER_CORS_ALLOWED (localhost:3000):", JSON.stringify(allowedOriginRes));

    await corsPage.goto("https://example.com", { waitUntil: "domcontentloaded" });
    const blockedOriginRes = await corsPage.evaluate(async (api) => {
      try {
        const r = await fetch(`${api}/api/v1/BloodType/GetAll?PageNumber=1&PageSize=5`, {
          credentials: "include",
        });
        return { blockedByBrowser: false, status: r.status };
      } catch (e) {
        return { blockedByBrowser: true, error: String(e) };
      }
    }, API_BASE);
    console.log("BROWSER_CORS_UNTRUSTED (example.com):", JSON.stringify(blockedOriginRes));
    await corsPage.close();

    // 2. Theme Toggle & Reload Persistence Check
    const themePage = await browser.newPage();
    await themePage.setViewport({ width: 1280, height: 800 });
    await themePage.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
    await themePage.evaluate(() => {
      localStorage.setItem("pulseid_app_mode", "demo");
      localStorage.setItem("pulseid-theme", "light");
      localStorage.setItem("pulseid-language", "en");
      localStorage.setItem(
        "pulseid_demo_session",
        JSON.stringify({
          active: true,
          role: "patient",
          userId: "PAT-DEMO-8924",
          name: "Ahmed Hassan",
          enteredAt: new Date().toISOString(),
        })
      );
    });
    await themePage.goto(`${BASE_URL}/patient`, { waitUntil: "networkidle2" });
    const beforeToggleDark = await themePage.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    await themePage.click('button[aria-label*="dark" i], button[aria-label*="الوضع الداكن"]');
    await new Promise((r) => setTimeout(r, 250));
    const afterToggleDark = await themePage.evaluate(() => ({
      hasDarkClass: document.documentElement.classList.contains("dark"),
      stored: localStorage.getItem("pulseid-theme"),
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    await themePage.reload({ waitUntil: "networkidle2" });
    const afterReloadDark = await themePage.evaluate(() => ({
      hasDarkClass: document.documentElement.classList.contains("dark"),
      stored: localStorage.getItem("pulseid-theme"),
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    console.log(
      "THEME_PERSISTENCE:",
      JSON.stringify({ beforeToggleDark, afterToggleDark, afterReloadDark })
    );
    await themePage.close();

    // 3. Full Dark Mode Matrix across all 17 routes (1280x800 + 390x844)
    for (const [role, routes] of Object.entries(ROUTES_BY_ROLE)) {
      const page = await browser.newPage();
      const obs = attachPageObservers(page);

      await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
      await page.evaluate((r) => {
        const names = {
          patient: { id: "PAT-DEMO-8924", name: "Ahmed Hassan", nameAr: "أحمد حسن" },
          doctor: { id: "DOC-DEMO-8842", name: "Dr. Mohamed", nameAr: "د. محمد" },
          pharmacist: { id: "PHM-DEMO-7710", name: "Dr. Ahmed Hassan", nameAr: "د. أحمد حسن" },
        };
        const acct = names[r];
        localStorage.setItem("pulseid_app_mode", "demo");
        localStorage.setItem("pulseid-theme", "dark");
        localStorage.setItem("pulseid-language", "en");
        localStorage.setItem(
          "pulseid_demo_session",
          JSON.stringify({
            active: true,
            role: r,
            userId: acct.id,
            name: acct.name,
            nameAr: acct.nameAr,
            enteredAt: new Date().toISOString(),
          })
        );
      }, role);

      for (const item of routes) {
        for (const vp of [
          { w: 1280, h: 800, label: "dark-1280", save: item.saveDark },
          { w: 390, h: 844, label: "dark-390", save: false },
        ]) {
          obs.pageErrors.length = 0;
          await page.setViewport({ width: vp.w, height: vp.h });
          await page.goto(`${BASE_URL}${item.route}`, { waitUntil: "networkidle2" });
          await new Promise((r) => setTimeout(r, 800));
          const health = await checkResponsiveHealth(page, "ltr");
          const darkMeta = await page.evaluate(() => ({
            hasDark: document.documentElement.classList.contains("dark"),
            bodyBg: getComputedStyle(document.body).backgroundColor,
          }));
          const ok =
            darkMeta.hasDark &&
            health.overflow <= 2 &&
            health.brokenImgs === 0 &&
            obs.pageErrors.length === 0;
          if (vp.save) {
            await page.screenshot({
              path: path.join(shotDir, `${item.slug}-${vp.label}.png`),
              fullPage: true,
            });
          }
          results.push({
            id: `DARK-${item.slug}-${vp.label}`,
            role,
            route: item.route,
            viewport: `${vp.w}x${vp.h}`,
            status: ok ? "PASS" : "FAIL",
            hasDark: darkMeta.hasDark,
            bodyBg: darkMeta.bodyBg,
            overflow: health.overflow,
            brokenImgs: health.brokenImgs,
            pageErrors: obs.pageErrors.length,
          });
          console.log(
            `[${ok ? "PASS" : "FAIL"}] ${item.slug} (${vp.label}): dark=${darkMeta.hasDark}, bg=${darkMeta.bodyBg}, overflow=${health.overflow}px, brokenImgs=${health.brokenImgs}, pageErrors=${obs.pageErrors.length}`
          );
        }
      }
      await page.close();
    }

    fs.writeFileSync(
      path.join(outDir, "dark_qa_results.json"),
      JSON.stringify(
        {
          browserCors: { allowedOriginRes, blockedOriginRes },
          themePersistence: { beforeToggleDark, afterToggleDark, afterReloadDark },
          darkMatrix: results,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
