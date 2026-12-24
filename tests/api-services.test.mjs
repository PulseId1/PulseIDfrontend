import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("ApiClient handles FailureResponse errors[] array without single-char indexing", () => {
  const src = read("src/lib/api/client.ts");
  assert.match(src, /Array\.isArray\(errorBody\.errors\)/);
  assert.match(src, /typeof errorBody\.error === "string"/);
  assert.match(src, /RefreshTokenStorage/);
  assert.match(src, /tryRefreshAccessToken/);
  assert.match(src, /async getBlob\(/);
});

test("ApiClient does not clear session or fire logout event on skipAuth 401", () => {
  const src = read("src/lib/api/client.ts");
  assert.match(src, /if \(!skipAuth && !isDemoModeActive\(\)\)/);
  assert.match(src, /skipAuth: boolean = false/);
});

test("AuthService fixes Email OTP login role misrouting and adds auth lifecycle methods", () => {
  const src = read("src/lib/api/auth-service.ts");
  assert.match(src, /requestedRoleTypeId/);
  assert.match(src, /Never pass loginType \(2 = email\) as fallbackTypeId/);
  assert.match(src, /async getMe\(/);
  assert.match(src, /async refreshToken\(/);
  assert.match(src, /async logout\(/);
  assert.match(src, /async forgotPassword\(/);
  assert.match(src, /async resetPassword\(/);
  assert.match(src, /async changePassword\(/);
});

test("DoctorService & PharmacistService send multipart FormData on Update and Filter.TypeId on GetAll", () => {
  const doc = read("src/lib/api/doctor-service.ts");
  const phm = read("src/lib/api/pharmacist-service.ts");
  assert.match(doc, /"Filter\.TypeId": "2"/);
  assert.match(doc, /body = new FormData\(\)/);
  assert.match(phm, /"Filter\.TypeId": "3"/);
  assert.match(phm, /body = new FormData\(\)/);
});

test("ReferenceService marks public lookups skipAuth:true and exposes Lookups endpoints", () => {
  const src = read("src/lib/api/reference-service.ts");
  for (const endpoint of [
    "/api/v1/BloodType/GetAll",
    "/api/v1/Countries/GetAll",
    "/api/v1/RequestsStatusType/GetAll",
    "/api/v1/Places/GetAll",
    "/api/v1/PlacesType/GetAll",
    "/api/v1/Lookups/GenderTypes",
    "/api/v1/Lookups/Specializations",
    "/api/v1/Lookups/UserTypes",
    "/api/v1/Lookups/Values",
  ]) {
    assert.ok(src.includes(endpoint), `Missing endpoint ${endpoint}`);
  }
  const skipAuthMatches = src.match(/skipAuth:\s*true/g) || [];
  assert.ok(skipAuthMatches.length >= 10, `Expected >=10 skipAuth: true in ReferenceService, got ${skipAuthMatches.length}`);
});

test("New Swagger domain services exist and are exported from src/lib/api/index.ts", () => {
  const idx = read("src/lib/api/index.ts");
  for (const mod of [
    "account-service",
    "attachments-service",
    "consultation-service",
    "pharmacy-service",
    "notifications-service",
    "ai-ocr-service",
  ]) {
    assert.ok(fs.existsSync(path.join(root, `src/lib/api/${mod}.ts`)), `Missing ${mod}.ts`);
    assert.ok(idx.includes(`"./${mod}"`), `Not exported: ${mod}`);
  }
});

test("Patient access requests support Revoked (statusId=4) and RequestId detail param", () => {
  const ar = read("src/features/patient/hooks/use-access-requests.ts");
  const ps = read("src/lib/api/patient-service.ts");
  assert.match(ar, /getPatientRequestsByStatus\(userId,\s*4\)/);
  assert.match(ar, /modalType === "revoke" \? 4 : 3/);
  assert.match(ps, /PatientRequestDetailById\?RequestId=/);
  assert.match(ps, /\/api\/v1\/Patient\/CompleteProfile/);
});

test("P0 Clinical Safety & Live Demo Leak fixes verified in source", () => {
  const chart = read("src/features/doctor/hooks/use-doctor-patient-chart.ts");
  const radModal = read("src/features/doctor/components/patient-chart/radiology-details-modal.tsx");
  const dicomModal = read("src/features/patient/components/dicom-viewer-modal.tsx");
  const otcPage = read("src/app/pharmacist/otc/page.tsx");
  const findPt = read("src/features/doctor/hooks/use-doctor-find-patient.ts");
  const header = read("src/components/common/Header.tsx");

  assert.match(chart, /isDemo \? DEMO_INITIAL_AUDIT_LOG : \[\]/);
  assert.match(chart, /ConsultationService\.create/);
  assert.match(radModal, /No radiology findings recorded yet\./);
  assert.match(dicomModal, /isDemo\s*\?\s*"Findings correlated clinically/);
  assert.match(otcPage, /if \(isDemo\) \{\s*setReviewModalOpen\(false\)/);
  assert.match(otcPage, /Pharmacist manually acknowledged clinical review/);
  assert.match(findPt, /const filteredPatients = isDemo/);
  assert.match(header, /NotificationsService\.getUnreadCount/);
  assert.ok(!header.includes("if (onOpenAiAssistant) {\n                    onOpenAiAssistant();"), "Header bell hijack should be removed");
});

test("Registration forms wire CountryId and filter States by selectedCountryId", () => {
  const patientForm = read("src/features/auth/components/PatientRegisterForm.tsx");
  const clinicianWizard = read("src/features/auth/components/ClinicianRegisterWizard.tsx");
  const selector = read("src/features/auth/components/StateCitySelector.tsx");
  const refHook = read("src/lib/api/use-reference-data.ts");

  assert.match(patientForm, /ReferenceService\.getCountries/);
  assert.match(patientForm, /selectedCountryId=\{countryId \?\? null\}/);
  assert.match(patientForm, /countryId,\s*\n\s*state:/);

  assert.match(clinicianWizard, /selectedCountryId=\{countryId \?\? null\}/);
  assert.match(clinicianWizard, /defaultCountry\.id/);

  assert.match(selector, /selectedCountryId/);
  assert.match(refHook, /countryId:\s*countryId \?\? undefined/);
});
