import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Stabilization Regressions — Routing, Navbar & Authorization", () => {
  it("record-tabs utility maps canonical tabs and URL aliases deterministically", async () => {
    const src = read("src/features/patient/utils/record-tabs.ts");
    assert.match(src, /"prescriptions"/);
    assert.match(src, /"lab-tests":\s*"labs"/);
    assert.match(src, /"medical-history":\s*"history"/);
    assert.match(src, /radiology:\s*"radiology"/);
    assert.match(src, /diagnoses:\s*"diagnoses"/);
    assert.match(src, /otc:\s*"otc"/);
    assert.match(src, /export function normalizeRecordTab/);
    assert.match(src, /export function buildRecordsTabHref/);
  });

  it("useMedicalRecords reads URL ?tab= authoritatively and supports syncUrl: false", () => {
    const hook = read("src/features/patient/hooks/use-medical-records.ts");
    assert.match(hook, /useSearchParams/);
    assert.match(hook, /normalizeRecordTab\(urlTabParam,\s*fallbackTab\)/);
    assert.match(hook, /const activeTab:\s*RecordCategory = syncUrl \? urlResolvedTab : localTab/);
    assert.match(hook, /router\.push\(nextUrl,\s*\{\s*scroll:\s*false\s*\}\)/);

    const doctorRecords = read("src/features/doctor/components/patient-medical-records-workspace.tsx");
    assert.match(doctorRecords, /syncUrl:\s*false/);
  });

  it("Global authenticated Header keeps LanguageToggle outside <nav> beside ThemeToggle and removes duplicate profile link (RT-05)", () => {
    const header = read("src/components/common/Header.tsx");
    const navStart = header.indexOf("<nav");
    const navEnd = header.indexOf("</nav>");
    assert.ok(navStart > 0 && navEnd > navStart, "Expected <nav> block in Header.tsx");
    const navSection = header.slice(navStart, navEnd);
    assert.equal(
      navSection.includes("<LanguageToggle"),
      false,
      "LanguageToggle must NOT sit inside the center <nav> pill"
    );

    const afterNav = header.slice(navEnd);
    const langIdx = afterNav.indexOf("<LanguageToggle");
    const themeIdx = afterNav.indexOf("<ThemeToggle");
    assert.ok(langIdx > 0 && themeIdx > 0 && langIdx < themeIdx, "LanguageToggle must sit next to ThemeToggle in right actions");
    assert.match(header, /personalInfoHref !== profileHref/);
  });

  it("Cross-role AI links (RT-01) and RoleGuard legacy dev preview bypass (RT-07) are removed", () => {
    const docAi = read("src/features/ai/components/doctor-ai-workbench.tsx");
    assert.equal(docAi.includes('href="/pharmacist/ai"'), false);

    const adminAi = read("src/features/ai/components/admin-ai-console.tsx");
    assert.equal(adminAi.includes('href="/patient/ai"'), false);

    const safety = read("src/features/ai/components/rag-safety-states-view.tsx");
    assert.match(safety, /useAuth/);
    assert.match(safety, /backLink &&/);

    const guard = read("src/components/auth/role-guard.tsx");
    assert.equal(guard.includes("isActiveDevPreview"), false);
  });

  it("Pharmacist Prescriptions -> Dispense links pass rx.id and Dispense stepper preserves query params (RT-02, RT-03)", () => {
    const rxPage = read("src/app/pharmacist/prescriptions/page.tsx");
    assert.equal(rxPage.includes("?id=${rx.rxNumber}"), false);
    assert.match(rxPage, /\?rx=\$\{encodeURIComponent\(rx\.id\)\}/);

    const dispense = read("src/app/pharmacist/dispense/page.tsx");
    assert.match(dispense, /new URLSearchParams\(searchParams\.toString\(\)\)/);
    assert.match(dispense, /params\.set\("step",\s*String\(step\)\)/);
    assert.match(dispense, /p\.id === selectedRxId \|\| p\.rxNumber === selectedRxId/);
  });
});

describe("Stabilization Regressions — AI Proxy & Medical Record Integrity", () => {
  it("Dedicated Next.js AI/OCR Route Handlers replace implicit rewrite proxy with AbortSignal timeout and structured 503/504 JSON", () => {
    const helper = read("src/lib/server/ai-proxy.ts");
    assert.match(helper, /AbortSignal\.timeout\(timeoutMs\)/);
    assert.match(helper, /UPSTREAM_TIMEOUT/);
    assert.match(helper, /UPSTREAM_UNAVAILABLE/);

    const aiRoute = read("src/app/api/v1/AIAssistant/[...path]/route.ts");
    assert.match(aiRoute, /proxyAiRequest/);
    assert.equal(aiRoute.includes("force-dynamic"), false, "Must stay compatible with Next.js 16 cacheComponents");

    const ocrRoute = read("src/app/api/v1/OCR/[...path]/route.ts");
    assert.match(ocrRoute, /proxyAiRequest/);
    assert.equal(ocrRoute.includes("force-dynamic"), false, "Must stay compatible with Next.js 16 cacheComponents");
  });

  it("Medical info parsers extract every field reported in todo/bugs/flow.md without dropping values", () => {
    const mappers = read("src/features/patient/utils/medical-info-mappers.ts");
    assert.match(mappers, /export function parseChronicConditionRecord/);
    assert.match(mappers, /export function parseAllergyRecord/);
    assert.match(mappers, /export function parseSurgeryRecord/);
    assert.match(mappers, /export function parseMedicationRecord/);

    const chronicPanel = read("src/features/patient/components/medical-info/chronic-conditions-panel.tsx");
    assert.match(chronicPanel, /parseChronicConditionRecord/);
    assert.equal(
      chronicPanel.includes("item.status || demoMeta?.status || messages.mi_status_active_followup"),
      false
    );

    const allergyPanel = read("src/features/patient/components/medical-info/allergies-panel.tsx");
    assert.match(allergyPanel, /parseAllergyRecord/);

    const surgeryPanel = read("src/features/patient/components/medical-info/surgeries-panel.tsx");
    assert.match(surgeryPanel, /parseSurgeryRecord/);

    const medPanel = read("src/features/patient/components/medical-info/medications-panel.tsx");
    assert.match(medPanel, /parseMedicationRecord/);
    assert.equal(medPanel.includes("item.status || demoMeta?.statusPill || messages.Active"), false);
  });

  it("First-time patient health info sync uses PastMedicalHistory instead of forbidden MedicalHistory/Create", () => {
    const sync = read("src/features/patient/utils/sync-medical-profile.ts");
    assert.match(sync, /createPastMedicalHistory/);
    assert.match(sync, /updatePastMedicalHistory/);
    assert.match(sync, /deletePastMedicalHistory/);
    assert.equal(sync.includes("createMedicalHistory("), false);
  });

  it("Lab & Radiology modals collect and send required results field; Diagnosis/Prescription send results; UploadReportModal picks target record", () => {
    const lab = read("src/features/patient/components/records/add-lab-test-modal.tsx");
    assert.match(lab, /id="lab-test-results"/);
    assert.match(lab, /results:\s*trimmedResults/);

    const rad = read("src/features/patient/components/records/add-radiology-modal.tsx");
    assert.match(rad, /id="rad-results"/);
    assert.match(rad, /results:\s*trimmedResults/);

    const diag = read("src/features/patient/components/records/add-diagnosis-modal.tsx");
    assert.match(diag, /results:\s*description\.trim\(\) \|\| trimmedName/);

    const rx = read("src/features/patient/components/records/create-prescription-modal.tsx");
    assert.match(rx, /results:\s*formattedRegimenLines/);

    const upload = read("src/features/patient/components/records/upload-report-modal.tsx");
    assert.match(upload, /id="upload-target-record"/);
    assert.match(upload, /availableRecords/);
  });

  it("Pharmacist OTC page uses explicit selectedMedications list, quick-select chips, and sends pharmacyDescription", () => {
    const otc = read("src/app/pharmacist/otc/page.tsx");
    assert.match(otc, /QUICK_SELECT_OTC/);
    assert.match(otc, /selectedMedications\.length === 0/);
    assert.match(otc, /pharmacyDescription:\s*desc/);
    assert.match(otc, /isSubmittingOtc/);
  });

  it("Patient Records removes misleading physician-only attribution and exposes Figma add actions", () => {
    const panel = read("src/features/patient/components/records/records-list-panel.tsx");
    assert.doesNotMatch(panel, /Recorded by your physician/);
    assert.doesNotMatch(panel, /Issued by your doctor/);
    assert.match(panel, /handleHeaderAction/);
  });

  it("RecentMedicalActivity only displays the 6 standard /patient/records categories and never falls back to prescriptions", () => {
    const mapper = read("src/features/patient/utils/recent-activity-mapper.ts");
    assert.match(mapper, /buildRecordsTabHref\("history"\)/);
    assert.match(mapper, /buildRecordsTabHref\("labs"\)/);
    assert.match(mapper, /buildRecordsTabHref\("radiology"\)/);
    assert.match(mapper, /buildRecordsTabHref\("diagnoses"\)/);
    assert.match(mapper, /buildRecordsTabHref\("prescriptions"\)/);
    assert.match(mapper, /buildRecordsTabHref\("otc"\)/);
    assert.match(mapper, /return RECORD_TYPE_TO_CATEGORY\[normalized\] \?\? null/);

    const rma = read("src/features/patient/components/recent-medical-activity.tsx");
    assert.match(rma, /extractStandardRecentActivities\(res,\s*6\)/);
    assert.match(rma, /MedicalService\.getPastMedicalHistory/);
  });

  it("Patient Medical Info persists ?tab= in URL and supports syncUrl: false for Doctor chart", () => {
    const tabsUtil = read("src/features/patient/utils/medical-info-tabs.ts");
    assert.match(tabsUtil, /VALID_MEDICAL_INFO_TABS/);
    assert.match(tabsUtil, /"allergies"/);
    assert.match(tabsUtil, /"medications"/);
    assert.match(tabsUtil, /"surgeries"/);

    const hook = read("src/features/patient/hooks/use-medical-info.ts");
    assert.match(hook, /useSearchParams/);
    assert.match(hook, /normalizeMedicalInfoTab/);
    assert.match(hook, /syncUrl/);

    const doctorTab = read("src/features/doctor/components/patient-chart/doctor-medical-info-tab.tsx");
    assert.match(doctorTab, /syncUrl:\s*false/);
  });

  it("Clinical dropdowns use canonical backend Lookups/Values enums and Radiology preserves note", () => {
    const enums = read("src/lib/api/enums.ts");
    assert.match(enums, /MEDICATION_CLINICAL_STATUSES = \["Active", "Stopped"\]/);
    assert.match(enums, /CONDITION_CLINICAL_STATUSES = \[\s*"Active",\s*"Controlled",\s*"Resolved"/);
    assert.match(enums, /CLINICAL_SEVERITIES = \["Mild", "Moderate", "Severe"\]/);

    const medModal = read("src/features/patient/components/medical-info/add-medication-modal.tsx");
    assert.match(medModal, /MEDICATION_CLINICAL_STATUSES/);
    assert.doesNotMatch(medModal, /"Discontinued"/);

    const allergyModal = read("src/features/patient/components/medical-info/add-allergy-modal.tsx");
    assert.match(allergyModal, /CLINICAL_SEVERITIES/);
    assert.doesNotMatch(allergyModal, /"Life-threatening"/);

    const diagModal = read("src/features/patient/components/records/add-diagnosis-modal.tsx");
    assert.match(diagModal, /CLINICAL_SEVERITIES/);
    assert.doesNotMatch(diagModal, /"Critical"/);

    const recordsHook = read("src/features/patient/hooks/use-medical-records.ts");
    assert.match(recordsHook, /instructions:\s*\n?\s*rad\.note && rad\.note !== rad\.results \? rad\.note : undefined/);

    const panel = read("src/features/patient/components/records/records-list-panel.tsx");
    assert.doesNotMatch(panel, /Recorded by your physician/);
  });

  it("Forgot Password 4-screen Figma flow integrates with AuthService.forgotPassword and resetPassword", () => {
    const login = read("src/features/auth/components/LoginForm.tsx");
    assert.match(login, /\/auth\/forgot-password/);

    const flow = read("src/features/auth/components/ForgotPasswordFlow.tsx");
    assert.match(flow, /AuthService\.forgotPassword/);
    assert.match(flow, /AuthService\.resetPassword/);
    assert.match(flow, /data-node-id="1318:6753"/);
    assert.match(flow, /data-node-id="1318:6719"/);
    assert.match(flow, /data-node-id="1318:6785"/);

    const page = read("src/app/(auth)/auth/forgot-password/page.tsx");
    assert.match(page, /ForgotPasswordFlow/);
  });
});

describe("Stabilization Regressions — Bug-2 UX, ACL, Pharmacist & Admin Separation", () => {
  it("Post-registration redirects directly to login with registered=true (no post-register OTP trap)", () => {
    const patientReg = read("src/features/auth/components/PatientRegisterForm.tsx");
    assert.match(patientReg, /\/auth\/login\?registered=true&role=patient/);
    assert.doesNotMatch(patientReg, /\/auth\/verify\?mode=register/);

    const clinicianReg = read("src/features/auth/components/ClinicianRegisterWizard.tsx");
    assert.match(clinicianReg, /\/auth\/login\?registered=true&role=/);
    assert.doesNotMatch(clinicianReg, /\/auth\/verify\?mode=register/);

    const otp = read("src/features/auth/components/OtpVerification.tsx");
    assert.match(otp, /mode !== "register"/);
    assert.match(otp, /registered:\s*"true"/);
  });

  it("Shared DatePicker replaces every native type=\"date\" input across src/", () => {
    assert.ok(fs.existsSync(path.join(ROOT, "src/components/ui/date-picker.tsx")));
    const matches = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) {
          const content = fs.readFileSync(full, "utf8");
          if (/type=["']date["']/.test(content)) matches.push(path.relative(ROOT, full));
        }
      }
    };
    walk(path.join(ROOT, "src"));
    assert.deepEqual(matches, [], `Unexpected native type="date" inputs: ${matches.join(", ")}`);
  });

  it("ConfirmDeleteDialog & deleteMedicalRecordByType are wired for Patient & Doctor records (OTC blocked)", () => {
    const helper = read("src/lib/api/delete-medical-record.ts");
    assert.match(helper, /case "OTC":\s*\n\s*throw new Error/);

    const patientRec = read("src/app/patient/records/page.tsx");
    assert.match(patientRec, /ConfirmDeleteDialog/);
    assert.match(patientRec, /deleteMedicalRecordByType/);

    const doctorRec = read("src/features/doctor/components/patient-medical-records-workspace.tsx");
    assert.match(doctorRec, /ConfirmDeleteDialog/);
    assert.match(doctorRec, /deleteMedicalRecordByType/);
  });

  it("DoctorMedicalInfoTab defaults to Medical History tab", () => {
    const tab = read("src/features/doctor/components/patient-chart/doctor-medical-info-tab.tsx");
    assert.match(tab, /useState<"subcategories" \| "history">\("history"\)/);
  });

  it("SimpleAccessRequestCard provides explicit View/Edit segmented control and all 12 ACL categories", () => {
    const card = read("src/features/doctor/components/access-requests/simple-access-request-card.tsx");
    assert.match(card, /aria-pressed=\{permission === "View"\}/);
    assert.match(card, /aria-pressed=\{permission === "Edit"\}/);
    assert.match(card, /"Current Medications"/);
    assert.match(card, /"Previous Surgeries"/);
    assert.match(card, /"Past Medical History"/);
  });

  it("formatAclError strips raw approved-categories dumps and modals wrap long errors", () => {
    const util = read("src/lib/api/format-acl-error.ts");
    assert.match(util, /approved categories:/i);

    for (const rel of [
      "src/features/patient/components/records/add-lab-test-modal.tsx",
      "src/features/patient/components/records/add-radiology-modal.tsx",
      "src/features/patient/components/records/add-diagnosis-modal.tsx",
      "src/features/patient/components/records/add-past-history-modal.tsx",
      "src/features/patient/components/records/create-prescription-modal.tsx",
      "src/features/doctor/components/patient-chart/doctor-medical-info-tab.tsx",
    ]) {
      const content = read(rel);
      assert.match(content, /formatAclError/);
      assert.match(content, /\[overflow-wrap:anywhere\]/);
    }
  });

  it("Patient OCR entry points are gated in QuickActions and /patient/ai", () => {
    const qa = read("src/features/patient/components/quick-actions.tsx");
    assert.doesNotMatch(qa, /UploadPrescriptionModal/);
    assert.match(qa, /\/patient\/records\?tab=prescriptions/);

    const ai = read("src/features/ai/components/patient-ai-workspace.tsx");
    assert.match(ai, /restricted to authorized clinicians/i);
    assert.doesNotMatch(ai, /scanAndChat/);
  });

  it("Pharmacist uses floating AI pill CTA (1257:7547) and debounced usePatientLookup", () => {
    const header = read("src/components/common/Header.tsx");
    assert.match(header, /role !== "pharmacist"/);

    const nav = read("src/features/pharmacist/pharmacist-navbar.tsx");
    assert.match(nav, /PharmacistAiCta/);

    const cta = read("src/features/pharmacist/components/pharmacist-ai-cta.tsx");
    assert.match(cta, /data-node-id="1257:7547"/);
    assert.doesNotMatch(cta, /fixed bottom-/);

    const picker = read("src/components/ui/date-picker.tsx");
    assert.match(picker, /createPortal/);
    assert.match(picker, /z-\[200\]/);

    const layout = read("src/app/layout.tsx");
    assert.match(layout, /AppToastContainer/);

    const hub = read("src/features/pharmacist/pharmacist-patient-hub.tsx");
    assert.match(hub, /usePatientLookup/);
    assert.match(hub, /PatientSearchResultCard/);

    const patientPage = read("src/app/pharmacist/patient/page.tsx");
    assert.match(patientPage, /usePatientLookup/);
  });

  it("Pharmacy Admin console is separated from /pharmacist/profile and wired to AccountService", () => {
    const profile = read("src/app/pharmacist/profile/page.tsx");
    assert.doesNotMatch(profile, /PharmacistJoinRequestsSection/);

    const adminPharm = read("src/app/admin/pharmacy/page.tsx");
    assert.match(adminPharm, /AccountService\.getPendingVerifications/);
    assert.match(adminPharm, /AccountService\.verifyAccount/);
    assert.match(adminPharm, /BE-07/);
    assert.match(adminPharm, /OtcTransactionDetailsModal/);
  });

  it("Real clinician and patient names are resolved via user-name-resolver without raw ID fallbacks", () => {
    const resolver = read("src/lib/api/user-name-resolver.ts");
    assert.match(resolver, /resolveClinicianMap/);
    assert.match(resolver, /resolvePatientMap/);
    assert.match(resolver, /DoctorService\.getDoctorById/);

    for (const rel of [
      "src/features/patient/hooks/use-medical-records.ts",
      "src/features/patient/hooks/use-access-requests.ts",
      "src/features/patient/components/recent-medical-activity.tsx",
      "src/app/patient/pharmacists/[id]/page.tsx",
      "src/features/patient/components/doctor-view/prescriptions-tests-tab.tsx",
      "src/app/pharmacist/activities/page.tsx",
      "src/app/pharmacist/prescriptions/page.tsx",
      "src/app/pharmacist/dispense/page.tsx",
      "src/app/admin/pharmacy/page.tsx",
    ]) {
      const content = read(rel);
      assert.match(content, /resolveClinicianMap/);
      assert.doesNotMatch(content, /Doctor #\$\{/);
      assert.doesNotMatch(content, /Patient #\$\{/);
      assert.doesNotMatch(content, /Pharmacist #\$\{/);
    }

    for (const rel of [
      "src/app/pharmacist/page.tsx",
      "src/app/pharmacist/activities/page.tsx",
      "src/app/pharmacist/prescriptions/page.tsx",
      "src/app/pharmacist/access-requests/page.tsx",
      "src/features/doctor/hooks/use-doctor-access-requests.ts",
    ]) {
      const content = read(rel);
      assert.match(content, /resolvePatientMap/);
      assert.doesNotMatch(content, /Patient #\$\{/);
      assert.doesNotMatch(content, /patientNameWithId/);
    }
  });
});
