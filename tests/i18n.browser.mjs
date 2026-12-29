import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const baseUrl = process.env.PULSEID_BASE_URL ?? "http://127.0.0.1:3000";
const screenshotDir = process.env.PULSEID_SCREENSHOT_DIR;
const edgePath =
  process.env.BROWSER_EXECUTABLE_PATH ??
  path.join(
    process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)",
    "Microsoft",
    "Edge",
    "Application",
    "msedge.exe",
  );
const browser = await puppeteer.launch({
  executablePath: edgePath,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

async function assertLanguage(page, language, direction) {
  const attributes = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
  }));
  assert.deepEqual(attributes, { lang: language, dir: direction });
  if (language === "ar") {
    await page.waitForFunction(
      () => /[\u0600-\u06ff]/.test(document.body.innerText),
      { timeout: 15_000 },
    );
  }
  const text = await page.evaluate(() => document.body.innerText);
  if (language === "ar") assert.match(text, /[\u0600-\u06ff]/);
  return text;
}

async function switchLanguage(page, language) {
  const selector = '[data-language-toggle="true"]';
  await page.waitForFunction(
    (toggleSelector) =>
      [...document.querySelectorAll(toggleSelector)].some(
        (toggle) =>
          toggle.getClientRects().length > 0 &&
          getComputedStyle(toggle).visibility !== "hidden",
      ),
    { timeout: 30_000 },
    selector,
  );
  const buttons = await page.$$(selector);
  let visibleButton;
  for (const button of buttons) {
    if (await button.boundingBox()) {
      visibleButton = button;
      break;
    }
  }
  assert.ok(visibleButton, "No visible language toggle found");
  const current = await visibleButton.evaluate((element) =>
    element.getAttribute("data-current-language"),
  );
  if (current !== language) await visibleButton.click();
  await page.waitForFunction(
    (expected) =>
      document.documentElement.lang === expected &&
      [...document.querySelectorAll('[data-language-toggle="true"]')].some(
        (toggle) =>
          toggle.getAttribute("data-current-language") === expected &&
          toggle.getClientRects().length > 0,
      ),
    { timeout: 10_000 },
    language,
  );
}

async function open(page, route) {
  const response = await page.goto(new URL(route, baseUrl).href, {
    waitUntil: "domcontentloaded",
    timeout: 30_000,
  });
  const status = response?.status();
  assert.ok(
    response && (response.ok() || status === 304),
    `${route} returned HTTP ${status ?? "no response"} at ${page.url()}`,
  );
  await page.waitForSelector("body", { timeout: 15_000 });
  assert.equal(
    new URL(page.url()).pathname,
    new URL(route, baseUrl).pathname,
    `${route} redirected unexpectedly`,
  );
}

async function captureScreenshot(page, label) {
  if (!screenshotDir) return;
  await fs.mkdir(screenshotDir, { recursive: true });
  const filename = `${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`;
  await page.screenshot({ path: path.join(screenshotDir, filename) });
}

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await open(page, "/");

  const englishLanding = await assertLanguage(page, "en", "ltr");
  await captureScreenshot(page, "landing-english-desktop");
  await switchLanguage(page, "ar");
  const arabicLanding = await assertLanguage(page, "ar", "rtl");
  await captureScreenshot(page, "landing-arabic-desktop");
  assert.notEqual(arabicLanding, englishLanding);

  const publicAndAuthRoutes = [
    "/about",
    "/awards",
    "/contact",
    "/data-protection",
    "/privacy",
    "/spark",
    "/terms",
    "/auth/info",
    "/auth/login",
    "/auth/register",
    "/auth/register/info",
    "/auth/role",
    "/auth/verify",
  ];
  for (const route of publicAndAuthRoutes) {
    await open(page, route);
    const arabicText = await assertLanguage(page, "ar", "rtl");
    await switchLanguage(page, "en");
    const englishText = await assertLanguage(page, "en", "ltr");
    assert.notEqual(englishText, arabicText, `${route} text did not change language`);
    await switchLanguage(page, "ar");
    await assertLanguage(page, "ar", "rtl");
    console.log(`Verified ${route}: English/LTR and Arabic/RTL.`);
  }

  await page.goto(new URL("/auth", baseUrl).href, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => window.location.pathname === "/auth/role",
    { timeout: 10_000 },
  );
  await assertLanguage(page, "ar", "rtl");

  await open(page, "/about");
  await page.reload({ waitUntil: "domcontentloaded" });
  await assertLanguage(page, "ar", "rtl");

  const portalRoutes = {
    patient: [
      "/patient",
      "/patient/access-requests",
      "/patient/doctor",
      "/patient/doctor/DOC-DEMO-8842",
      "/patient/doctors",
      "/patient/doctors/DOC-DEMO-8842",
      "/patient/medical-info",
      "/patient/profile",
      "/patient/profile/edit",
      "/patient/records",
    ],
    doctor: [
      "/doctor",
      "/doctor/access-requests",
      "/doctor/find-patient",
      "/doctor/patient/PID-8924-EGY",
      "/doctor/patients/PID-8924-EGY",
      "/doctor/profile",
    ],
    pharmacist: [
      "/pharmacist",
      "/pharmacist/dispense",
      "/pharmacist/otc",
      "/pharmacist/patient",
      "/pharmacist/patient/PID-8924-EGY",
      "/pharmacist/prescriptions",
      "/pharmacist/profile",
    ],
  };

  const demoAccounts = {
    patient: { identifier: "01012345678", password: "Password123!" },
    doctor: {
      identifier: "dr.tarek.husseini@pulseid-demo.eg",
      password: "Password123!",
    },
    pharmacist: {
      identifier: "mohamed.ali@pulseid-demo.eg",
      password: "Password123!",
    },
  };

  for (const role of ["patient", "doctor", "pharmacist"]) {
    await page.evaluate(() => {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("pulseid_demo_") || key.startsWith("pulseid_auth_")) {
          localStorage.removeItem(key);
        }
      }
      localStorage.setItem("pulseid_app_mode", "backend");
    });
    await open(page, `/auth/login?target=demo&role=${role}`);
    await assertLanguage(page, "ar", "rtl");

    const account = demoAccounts[role];
    const identifierSelector =
      role === "patient" ? 'input[type="tel"]' : 'input[type="email"]';
    await page.waitForSelector(identifierSelector, {
      visible: true,
      timeout: 15_000,
    });
    await page.click(identifierSelector);
    await page.keyboard.type(account.identifier);
    await page.click('input[type="password"]');
    await page.keyboard.type(account.password);
    await switchLanguage(page, "en");
    assert.equal(
      await page.$eval(identifierSelector, (element) => element.value),
      account.identifier,
    );
    await switchLanguage(page, "ar");
    assert.equal(
      await page.$eval(identifierSelector, (element) => element.value),
      account.identifier,
    );

    const demoBtnSelector = `[data-demo-role="${role}"]`;
    await page.waitForSelector(demoBtnSelector, {
      visible: true,
      timeout: 15_000,
    });
    await page.click(demoBtnSelector);
    await page.waitForFunction(
      (expected) => window.location.pathname === `/${expected}`,
      { timeout: 20_000 },
      role,
    );
    await page.waitForSelector('[data-language-toggle="true"]', {
      timeout: 15_000,
    });
    await assertLanguage(page, "ar", "rtl");

    for (const route of portalRoutes[role]) {
      await open(page, route);
      const arabicText = await assertLanguage(page, "ar", "rtl");
      const isRoleHome = route === portalRoutes[role][0];
      if (isRoleHome) await captureScreenshot(page, `${role}-arabic-desktop`);
      await switchLanguage(page, "en");
      const englishText = await assertLanguage(page, "en", "ltr");
      assert.notEqual(englishText, arabicText, `${route} text did not change language`);
      if (isRoleHome) await captureScreenshot(page, `${role}-english-desktop`);
      await switchLanguage(page, "ar");
      await assertLanguage(page, "ar", "rtl");

      await page.setViewport({ width: 390, height: 844 });
      const mobileDimensions = await page.evaluate(() => ({
        width: window.innerWidth,
        contentWidth: document.documentElement.scrollWidth,
      }));
      assert.ok(
        mobileDimensions.contentWidth <= mobileDimensions.width + 2,
        `${route} overflows mobile viewport: ${JSON.stringify(mobileDimensions)}`,
      );
      if (isRoleHome) await captureScreenshot(page, `${role}-arabic-mobile`);
      await switchLanguage(page, "en");
      await assertLanguage(page, "en", "ltr");
      if (isRoleHome) await captureScreenshot(page, `${role}-english-mobile`);
      await switchLanguage(page, "ar");
      await assertLanguage(page, "ar", "rtl");
      await page.setViewport({ width: 1440, height: 900 });
      console.log(`Verified ${route}: English/LTR and Arabic/RTL at desktop and mobile widths.`);
    }

    await page.reload({ waitUntil: "domcontentloaded" });
    await assertLanguage(page, "ar", "rtl");
  }

  await switchLanguage(page, "en");
  await assertLanguage(page, "en", "ltr");
  console.log("Bilingual browser smoke test passed for landing and all three portals.");
} finally {
  await browser.close();
}
