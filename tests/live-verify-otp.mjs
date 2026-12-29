import {
  loadEnvTest,
  launchAuditBrowser,
  attachPageObservers,
  setLocaleAndViewport,
  checkResponsiveHealth,
  AuditRecorder,
  loadAuditState,
  saveAuditState,
} from "./e2e-helpers.mjs";

loadEnvTest();
const BASE_URL = process.env.PULSEID_TEST_URL || "http://localhost:3099";

function getArg(name) {
  const idx = process.argv.indexOf(`--${name}`);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : "";
}

const role = getArg("role") || "pharmacist";
const userId = getArg("userId");
const otp = getArg("otp");
const email = getArg("email") || "";
const skipInvalidTest = process.argv.includes("--skip-invalid");

if (!userId || !otp) {
  console.error("Usage: node tests/live-verify-otp.mjs --role <role> --userId <id> --otp <5digits>");
  process.exit(1);
}

async function enterOtpDigits(page, code) {
  const inputs = await page.$$('input[inputmode="numeric"]');
  if (inputs.length !== 5) {
    throw new Error(`Expected 5 OTP inputs, found ${inputs.length}`);
  }
  for (let i = 0; i < 5; i++) {
    await inputs[i].click({ clickCount: 3 });
    await inputs[i].type(code[i] || "");
  }
}

async function run() {
  const recorder = new AuditRecorder(`verify-${role}-${Date.now()}`);
  const browser = await launchAuditBrowser();
  const state = loadAuditState() || { accounts: {}, entries: [] };

  try {
    const page = await browser.newPage();
    await setLocaleAndViewport(page, { language: "en", width: 1280, height: 800 });
    const obs = attachPageObservers(page);

    const verifyUrl = `${BASE_URL}/auth/verify?mode=register&userId=${encodeURIComponent(
      userId
    )}&role=${encodeURIComponent(role)}${
      email ? `&email=${encodeURIComponent(email)}` : ""
    }`;
    await page.goto(verifyUrl, { waitUntil: "networkidle2" });

    if (!skipInvalidTest) {
      await enterOtpDigits(page, "00000");
      obs.clearApiCalls();
      await page.click('button[type="submit"]');
      await page
        .waitForFunction(
          () => Boolean(document.querySelector('[role="alert"], [class*="bg-red-50"], [class*="text-rose-600"]')),
          { timeout: 15000 }
        )
        .catch(() => {});
      const badCall = obs.apiCalls.find((c) => c.url.includes("/Users/SignIn"));
      const errText = await page.evaluate(() => {
        const el = document.querySelector('[role="alert"], [class*="bg-red-50"], [class*="text-rose-600"]');
        return el ? el.textContent.trim() : "";
      });
      recorder.record({
        role,
        feature: "OTP Verification (Invalid OTP Negative Test)",
        operation: "Create",
        uiResult: errText ? "Pass" : "Fail",
        apiResult: badCall ? `HTTP ${badCall.status}` : "No SignIn call",
        persistence: "N/A",
        error: errText,
        evidence: `invalid_otp_blocked=${Boolean(errText)}`,
      });
    }

    // Valid OTP submission
    await enterOtpDigits(page, otp);
    obs.clearApiCalls();
    await page.click('button[type="submit"]');
    await page
      .waitForFunction(
        (expectedRole) =>
          window.location.pathname.startsWith(`/${expectedRole}`) ||
          Boolean(document.querySelector('[role="alert"], [class*="bg-red-50"]')),
        { timeout: 25000 },
        role
      )
      .catch(() => {});

    const afterUrl = page.url();
    const signInCall = obs.apiCalls.find((c) => c.url.includes("/Users/SignIn"));
    const meCall = obs.apiCalls.find((c) => c.url.includes("/Users/Me"));
    const errText = await page.evaluate(() => {
      const el = document.querySelector('[role="alert"], [class*="bg-red-50"]');
      return el ? el.textContent.trim() : "";
    });
    const verified = new URL(afterUrl).pathname.startsWith(`/${role}`);

    let health = null;
    if (verified) {
      await new Promise((r) => setTimeout(r, 1500));
      health = await checkResponsiveHealth(page, "ltr");
    }

    recorder.record({
      role,
      feature: "OTP Verification & Dashboard Redirect",
      operation: "Create",
      uiResult: verified ? "Pass" : "Fail",
      apiResult: signInCall ? `SignIn HTTP ${signInCall.status}${meCall ? `, Me HTTP ${meCall.status}` : ""}` : "No SignIn call",
      persistence: verified ? "Verified" : "Not verified",
      error: errText,
      evidence: `path=${new URL(afterUrl).pathname} responsive=${JSON.stringify(health)}`,
    });

    state.accounts[role] = {
      ...(state.accounts[role] || {}),
      userId,
      otpVerified: verified,
      signInStatus: signInCall?.status ?? null,
      meStatus: meCall?.status ?? null,
      dashboardPath: new URL(afterUrl).pathname,
      error: errText,
    };
    if (!Array.isArray(state.entries)) state.entries = [];
    state.entries.push(...recorder.entries);
    saveAuditState(state);

    console.log(
      JSON.stringify(
        {
          role,
          userId,
          verified,
          path: new URL(afterUrl).pathname,
          signInStatus: signInCall?.status ?? null,
          meStatus: meCall?.status ?? null,
          error: errText,
          health,
          apiCalls: obs.apiCalls.map((c) => ({ method: c.method, url: c.url, status: c.status })),
        },
        null,
        2
      )
    );

    await page.close();
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("VERIFY_OTP_FATAL:", err.message);
  process.exit(1);
});
