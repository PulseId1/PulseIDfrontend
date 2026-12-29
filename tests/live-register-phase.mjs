import fs from "node:fs";
import path from "node:path";
import {
  loadEnvTest,
  requireConfiguredPassword,
  launchAuditBrowser,
  attachPageObservers,
  setLocaleAndViewport,
  AuditRecorder,
  saveAuditState,
  loadAuditState,
} from "./e2e-helpers.mjs";

loadEnvTest();
const BASE_URL = process.env.PULSEID_TEST_URL || "http://localhost:3099";
const PASSWORD = requireConfiguredPassword();

const ACCOUNTS = [
  {
    role: "patient",
    fullName: "QA Test Patient",
    email: process.env.PATIENT_TEST_EMAIL || "7after2+patient@gmail.com",
    phone: process.env.PATIENT_TEST_PHONE || "01099887701",
    nationalId: process.env.PATIENT_TEST_NATIONAL_ID || "29506150100101",
    address: "10 Nile QA St",
  },
  {
    role: "doctor",
    fullName: "Dr. QA Test Physician",
    email: process.env.DOCTOR_TEST_EMAIL || "7after2+doctor@gmail.com",
    phone: process.env.DOCTOR_TEST_PHONE || "01099887702",
    nationalId: process.env.DOCTOR_TEST_NATIONAL_ID || "29001010100202",
    specialty: "Internal Medicine",
    clinicHospital: "QA PulseID Clinic",
    license: "DOC-QA-202601",
  },
  {
    role: "pharmacist",
    fullName: "Dr. QA Test Pharmacist",
    email: process.env.PHARMACIST_TEST_EMAIL || "7after2+pharmacist@gmail.com",
    phone: process.env.PHARMACIST_TEST_PHONE || "01099887703",
    nationalId: process.env.PHARMACIST_TEST_NATIONAL_ID || "29203030100303",
    clinicHospital: "QA PulseID Pharmacy",
    license: "PHM-QA-202601",
  },
];

async function selectFirstValidOption(page, selector) {
  await page.waitForFunction(
    (sel) => {
      const el = document.querySelector(sel);
      return el && !el.disabled && el.options && el.options.length > 1;
    },
    { timeout: 15000 },
    selector
  );
  const val = await page.$eval(selector, (el) => {
    const opt = Array.from(el.options).find((o) => o.value && o.value.trim() !== "");
    return opt ? opt.value : "";
  });
  if (val) {
    await page.select(selector, val);
  }
  return val;
}

async function run() {
  const existingState = loadAuditState();
  const recorder = new AuditRecorder(`live-reg-${Date.now()}`);
  const browser = await launchAuditBrowser();
  const stateResult = existingState || {
    startedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    accounts: {},
    entries: [],
  };
  if (!Array.isArray(stateResult.entries)) stateResult.entries = [];

  try {
    for (const acc of ACCOUNTS) {
      if (stateResult.accounts?.[acc.role]?.registered) {
        console.log(`Skipping ${acc.role} (already registered, userId=${stateResult.accounts[acc.role].userId})`);
        continue;
      }
      const page = await browser.newPage();
      await setLocaleAndViewport(page, { language: "en", width: 1280, height: 800 });
      const obs = attachPageObservers(page);

      const url = `${BASE_URL}/auth/register/info?role=${acc.role}&phone=${encodeURIComponent(
        acc.phone
      )}&email=${encodeURIComponent(acc.email)}`;
      await page.goto(url, { waitUntil: "networkidle2" });

      if (acc.role === "patient") {
        // Negative frontend validation check: submit empty form first
        await page.click('button[type="submit"]');
        await new Promise((r) => setTimeout(r, 300));
        const valErrors = await page.evaluate(() =>
          Array.from(document.querySelectorAll("form p")).map((p) => p.textContent.trim())
        );
        recorder.record({
          role: "patient",
          feature: "Registration Validation",
          operation: "Create",
          uiResult: valErrors.length >= 3 ? "Pass" : "Fail",
          apiResult: "N/A (blocked client-side)",
          persistence: "N/A",
          evidence: `Frontend validation surfaced ${valErrors.length} error messages`,
        });

        await page.type("#patient-name", acc.fullName);
        await page.type("#patient-national-id", acc.nationalId);
        await page.type("#patient-password", PASSWORD);

        // Wait for countries & states to populate
        await page.waitForSelector("#patient-country", { timeout: 15000 }).catch(() => {});
        const stateVal = await selectFirstValidOption(page, "#registration-state");
        const cityVal = await selectFirstValidOption(page, "#registration-city");
        await page.type("#patient-address", acc.address);
        await page.click("#patient-terms");

        obs.clearApiCalls();
        await page.click('button[type="submit"]');
        await page
          .waitForFunction(
            () =>
              window.location.pathname.includes("/auth/verify") ||
              Boolean(document.querySelector('[class*="bg-red-50"]')),
            { timeout: 30000 }
          )
          .catch(() => {});

        const currentUrl = page.url();
        const regCall = obs.apiCalls.find((c) => c.url.includes("/Registration/Registration"));
        const formErr = await page.evaluate(() => {
          const el = document.querySelector('[class*="bg-red-50"]');
          return el ? el.textContent.trim() : "";
        });
        const parsedQs = new URL(currentUrl).searchParams;
        const userId = parsedQs.get("userId") || "";
        const ok = currentUrl.includes("/auth/verify") && regCall && regCall.status >= 200 && regCall.status < 300;

        stateResult.accounts.patient = {
          email: acc.email,
          phone: acc.phone,
          stateId: stateVal,
          cityId: cityVal,
          registered: ok,
          userId,
          verifyUrl: currentUrl.replace(BASE_URL, ""),
          apiStatus: regCall?.status ?? null,
          apiPreview: regCall?.bodyPreview ?? "",
          formError: formErr,
        };
        recorder.record({
          role: "patient",
          feature: "Account Registration",
          operation: "Create",
          uiResult: ok ? "Pass" : "Fail",
          apiResult: regCall ? `HTTP ${regCall.status}` : "No API call",
          persistence: ok ? "Pending OTP" : "Not verified",
          error: formErr,
          evidence: `redirect=${currentUrl.includes("/auth/verify")} userId=${userId ? "present" : "none"}`,
        });
      } else {
        // ClinicianRegisterWizard (Doctor or Pharmacist)
        await page.click('button[type="submit"]');
        await new Promise((r) => setTimeout(r, 300));
        const valErrors = await page.evaluate(() =>
          Array.from(document.querySelectorAll("form p")).map((p) => p.textContent.trim())
        );
        recorder.record({
          role: acc.role,
          feature: "Registration Validation (Step 1)",
          operation: "Create",
          uiResult: valErrors.length >= 2 ? "Pass" : "Fail",
          apiResult: "N/A (blocked client-side)",
          persistence: "N/A",
          evidence: `Step 1 validation surfaced ${valErrors.length} error messages`,
        });

        const firstInput = await page.$("form input");
        await firstInput.type(acc.fullName);
        await page.type("#clinician-password", PASSWORD);
        await page.type("#clinician-national-id", acc.nationalId);

        const stateVal = await selectFirstValidOption(page, "#registration-state");
        const cityVal = await selectFirstValidOption(page, "#registration-city");

        // Advance Step 1 -> Step 2
        await page.click('button[type="submit"]');
        await page.waitForSelector('button[role="checkbox"]', { timeout: 10000 });

        // Expand optional practice details if available
        const optionalBtn = await page.$('button[aria-expanded]');
        if (optionalBtn) {
          await optionalBtn.click();
          await new Promise((r) => setTimeout(r, 200));
          if (acc.role === "doctor" && (await page.$("#clinician-specialty"))) {
            await page.select("#clinician-specialty", acc.specialty);
          }
          if (await page.$("#clinician-affiliation")) {
            await page.type("#clinician-affiliation", acc.clinicHospital);
          }
          if (await page.$("#clinician-license-no")) {
            await page.type("#clinician-license-no", acc.license);
          }
        }

        await page.click('button[role="checkbox"]');
        obs.clearApiCalls();
        await page.click('button[type="submit"]');

        await page
          .waitForFunction(
            () =>
              window.location.pathname.includes("/auth/verify") ||
              Boolean(document.querySelector('[role="alert"]')),
            { timeout: 30000 }
          )
          .catch(() => {});

        const currentUrl = page.url();
        const regCall = obs.apiCalls.find((c) => c.url.includes("/Registration/Registration"));
        const formErr = await page.evaluate(() => {
          const el = document.querySelector('[role="alert"]');
          return el ? el.textContent.trim() : "";
        });
        const parsedQs = new URL(currentUrl).searchParams;
        const userId = parsedQs.get("userId") || "";
        const ok = currentUrl.includes("/auth/verify") && regCall && regCall.status >= 200 && regCall.status < 300;

        stateResult.accounts[acc.role] = {
          email: acc.email,
          phone: acc.phone,
          stateId: stateVal,
          cityId: cityVal,
          registered: ok,
          userId,
          verifyUrl: currentUrl.replace(BASE_URL, ""),
          apiStatus: regCall?.status ?? null,
          apiPreview: regCall?.bodyPreview ?? "",
          formError: formErr,
        };
        recorder.record({
          role: acc.role,
          feature: "Account Registration",
          operation: "Create",
          uiResult: ok ? "Pass" : "Fail",
          apiResult: regCall ? `HTTP ${regCall.status}` : "No API call",
          persistence: ok ? "Pending OTP" : "Not verified",
          error: formErr,
          evidence: `redirect=${currentUrl.includes("/auth/verify")} userId=${userId ? "present" : "none"}`,
        });
      }

      recorder.assertNoUnhandledErrors(obs);
      await page.close();
    }
  } finally {
    await browser.close();
  }

  stateResult.entries.push(...recorder.entries);
  saveAuditState(stateResult);
  console.log(JSON.stringify(stateResult, null, 2));
}

run().catch((err) => {
  console.error("REGISTER_PHASE_FATAL:", err.message);
  process.exit(1);
});
