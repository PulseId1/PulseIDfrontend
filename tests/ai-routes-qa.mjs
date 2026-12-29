import fs from "node:fs";
import path from "node:path";
import { launchAuditBrowser } from "./e2e-helpers.mjs";

const BASE = "http://127.0.0.1:4123";
const SHOT_DIR = path.join(process.cwd(), "scratch", "ai_figma", "screenshots");
fs.mkdirSync(SHOT_DIR, { recursive: true });

const ROUTES = [
  { path: "/patient/ai", slug: "patient-ai", role: "patient" },
  { path: "/doctor/ai", slug: "doctor-ai", role: "doctor" },
  { path: "/pharmacist/ai", slug: "pharmacist-ai", role: "pharmacist" },
  { path: "/ai/safety-states", slug: "safety-states", role: "patient" },
  { path: "/admin/ai", slug: "admin-ai", role: "patient" },
];

async function run() {
  const browser = await launchAuditBrowser();
  const results = [];

  for (const theme of ["light", "dark"]) {
    for (const vp of [
      { name: "1280", width: 1280, height: 800 },
      { name: "390", width: 390, height: 844 },
    ]) {
      for (const r of ROUTES) {
        const page = await browser.newPage();
        await page.setViewport({ width: vp.width, height: vp.height });
        await page.evaluateOnNewDocument(
          (t, role) => {
            localStorage.setItem("pulseid-theme", t);
            localStorage.setItem("pulseid-language", "en");
            localStorage.setItem("pulseid_app_mode", "demo");
            localStorage.setItem(
              "pulseid_demo_session",
              JSON.stringify({
                active: true,
                role,
                userId: `${role.toUpperCase()}-DEMO-1`,
                name: "Demo User",
                enteredAt: new Date().toISOString(),
              })
            );
          },
          theme,
          r.role
        );

        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(`${BASE}${r.path}`, { waitUntil: "networkidle2" });
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await new Promise((res) => setTimeout(res, 400));
        await page.evaluate(() => window.scrollTo(0, 0));

        if (vp.name === "1280") {
          await page.screenshot({
            path: path.join(SHOT_DIR, `${r.slug}-${theme}-1280.png`),
            fullPage: true,
          });
        }

        const metrics = await page.evaluate(() => {
          const overflow =
            document.documentElement.scrollWidth - window.innerWidth;
          const h1 = document.querySelector("h1")?.textContent?.trim() || "";
          const hasDark = document.documentElement.classList.contains("dark");
          const brokenImgs = Array.from(document.querySelectorAll("img")).filter(
            (img) => !img.complete || img.naturalWidth === 0
          ).length;
          return { overflow, h1, hasDark, brokenImgs };
        });

        results.push({
          route: r.path,
          theme,
          viewport: vp.name,
          ...metrics,
          errors: errors.length,
          pass:
            metrics.overflow <= 2 &&
            metrics.brokenImgs === 0 &&
            errors.length === 0 &&
            metrics.h1.length > 0 &&
            (theme === "dark" ? metrics.hasDark : !metrics.hasDark),
        });
        await page.close();
      }
    }
  }

  await browser.close();
  const passed = results.filter((x) => x.pass).length;
  console.log(`AI_ROUTES_QA: ${passed}/${results.length} PASS`);
  for (const r of results) {
    if (!r.pass) console.log("FAIL:", JSON.stringify(r));
  }
  if (passed !== results.length) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
