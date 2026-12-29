/**
 * PulseID — Visual QA & Responsive Matrix Script (New Figma Implementation)
 * Mode: Demo Mode Sandbox (visual/layout QA only; live API CRUD tested separately).
 * Captures 1280x800 (EN/AR) and 390x844 (EN/AR) across Patient, Doctor, and Pharmacist routes.
 */
import fs from "node:fs";
import path from "node:path";
import {
  launchAuditBrowser,
  attachPageObservers,
  checkResponsiveHealth,
} from "./e2e-helpers.mjs";

const BASE_URL = process.env.PULSEID_TEST_URL || "http://localhost:3099";
const outDir = path.join(process.cwd(), "scratch", "figma-cache");
const shotDir = path.join(process.cwd(), "scratch", "figma-qa-screenshots");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(shotDir, { recursive: true });

const ROUTES_BY_ROLE = {
  patient: [
    { route: "/patient", slug: "patient-home" },
    { route: "/patient/profile", slug: "patient-profile" },
    { route: "/patient/medical-info", slug: "patient-medical-info" },
    { route: "/patient/records", slug: "patient-records" },
    { route: "/patient/access-requests", slug: "patient-access-requests" },
  ],
  doctor: [
    { route: "/doctor", slug: "doctor-home" },
    { route: "/doctor/profile", slug: "doctor-profile" },
    { route: "/doctor/find-patient", slug: "doctor-find-patient" },
    { route: "/doctor/access-requests", slug: "doctor-access-requests" },
  ],
  pharmacist: [
    { route: "/pharmacist", slug: "pharmacist-home" },
    { route: "/pharmacist/profile", slug: "pharmacist-profile" },
    { route: "/pharmacist/patient?tab=find", slug: "pharmacist-find-patient" },
    { route: "/pharmacist/patient?tab=my-patients", slug: "pharmacist-my-patients" },
    { route: "/pharmacist/access-requests", slug: "pharmacist-access-requests" },
    { route: "/pharmacist/activities", slug: "pharmacist-activities" },
    { route: "/pharmacist/prescriptions", slug: "pharmacist-prescriptions" },
    { route: "/pharmacist/otc", slug: "pharmacist-otc" },
  ],
};

const MATRIX = [
  { lang: "en", dir: "ltr", width: 1280, height: 800, label: "en-1280", saveShot: true },
  { lang: "en", dir: "ltr", width: 390, height: 844, label: "en-390", saveShot: false },
  { lang: "ar", dir: "rtl", width: 1280, height: 800, label: "ar-1280", saveShot: false },
  { lang: "ar", dir: "rtl", width: 390, height: 844, label: "ar-390", saveShot: true },
];

async function run() {
  const results = [];
  const browser = await launchAuditBrowser();
  try {
    for (const [role, routes] of Object.entries(ROUTES_BY_ROLE)) {
      const page = await browser.newPage();
      const obs = attachPageObservers(page);

      // Seed demo session for role
      await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
      await page.evaluate((r) => {
        const names = {
          patient: { id: "PAT-DEMO-8924", name: "Ahmed Hassan", nameAr: "أحمد حسن" },
          doctor: { id: "DOC-DEMO-8842", name: "Dr. Mohamed", nameAr: "د. محمد" },
          pharmacist: { id: "PHM-DEMO-7710", name: "Dr. Ahmed Hassan", nameAr: "د. أحمد حسن" },
        };
        const acct = names[r];
        localStorage.setItem("pulseid_app_mode", "demo");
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
        for (const m of MATRIX) {
          obs.pageErrors.length = 0;
          await page.setViewport({ width: m.width, height: m.height });
          await page.evaluate((l) => {
            localStorage.setItem("pulseid-language", l);
          }, m.lang);
          await page.goto(`${BASE_URL}${item.route}`, { waitUntil: "networkidle2" });
          await new Promise((r) => setTimeout(r, 900));

          const health = await checkResponsiveHealth(page, m.dir);
          const dirOk = health.docDir === m.dir;
          const ok =
            dirOk &&
            health.overflow <= 2 &&
            health.brokenImgs === 0 &&
            obs.pageErrors.length === 0;

          if (m.saveShot) {
            await page.screenshot({
              path: path.join(shotDir, `${item.slug}-${m.label}.png`),
              fullPage: true,
            });
          }

          results.push({
            id: `VQA-${item.slug}-${m.label}`,
            role,
            route: item.route,
            lang: m.lang,
            viewport: `${m.width}x${m.height}`,
            mode: "demo-visual-qa",
            status: ok ? "PASS" : "FAIL",
            dir: health.docDir,
            overflowPx: health.overflow,
            brokenImgs: health.brokenImgs,
            pageErrors: obs.pageErrors.length,
            firstError: obs.pageErrors[0] || "",
          });
          console.log(
            `[${ok ? "PASS" : "FAIL"}] ${item.slug} (${m.label}): dir=${health.docDir}, overflow=${health.overflow}px, brokenImgs=${health.brokenImgs}, pageErrors=${obs.pageErrors.length}`
          );
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }

  fs.writeFileSync(
    path.join(outDir, "visual_qa_results.json"),
    JSON.stringify(results, null, 2)
  );
  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;
  console.log(`\nVISUAL_QA_SUMMARY: total=${results.length}, pass=${passed}, fail=${failed}`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
