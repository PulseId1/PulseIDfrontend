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

test("AddAllergyModal & AddChronicConditionModal send full metadata and RecordsSidebar matches Figma 526:10248", () => {
  const allergyModal = read("src/features/patient/components/medical-info/add-allergy-modal.tsx");
  const chronicModal = read("src/features/patient/components/medical-info/add-chronic-condition-modal.tsx");
  const sidebar = read("src/features/patient/components/records/records-sidebar.tsx");

  assert.match(allergyModal, /reaction:\s*trimmedReaction/);
  assert.match(allergyModal, /severity:\s*typedSeverity/);
  assert.match(chronicModal, /clinicalStatus:\s*apiClinicalStatus/);
  assert.match(chronicModal, /severity:\s*severity/);
  assert.match(sidebar, /bg-\[#d0e4ff\]/);
  assert.match(sidebar, /bg-\[rgba\(142,191,222,0\.2\)\]/);
});

test("Auth refresh-token lifecycle preserves RefreshTokenStorage and broadcasts cross-tab logout", () => {
  const client = read("src/lib/api/client.ts");
  const authCtx = read("src/lib/auth/auth-context.tsx");

  assert.match(client, /function clearExpiredAccessTokenOnly\(\)/);
  assert.match(client, /AUTH_TOKEN_REFRESHED_EVENT/);
  assert.match(client, /broadcastAuthLogout/);
  assert.match(client, /async refreshSession\(\)/);
  assert.match(client, /RefreshTokenStorage\.clear\(\)/);
  assert.match(client, /delete sanitizedOptionsHeaders\["Authorization"\]/);

  assert.match(authCtx, /AUTH_TOKEN_REFRESHED_EVENT/);
  assert.match(authCtx, /BroadcastChannel\("pulseid_auth"\)/);
  assert.match(authCtx, /await apiClient\.refreshSession\(\)/);
  assert.match(authCtx, /broadcastAuthLogout\(\)/);
});

test("Surgery modal sends full metadata and Lab/Radiology/Diagnosis modals upload real attachments", () => {
  const surgeryModal = read("src/features/patient/components/medical-info/add-surgery-modal.tsx");
  const labModal = read("src/features/patient/components/records/add-lab-test-modal.tsx");
  const radModal = read("src/features/patient/components/records/add-radiology-modal.tsx");
  const diagModal = read("src/features/patient/components/records/add-diagnosis-modal.tsx");

  assert.match(surgeryModal, /facilityName:\s*trimmedHospital/);
  assert.match(surgeryModal, /surgeon:\s*trimmedSurgeon/);
  assert.match(surgeryModal, /notes:\s*combinedNotes/);

  assert.match(labModal, /labDescription:\s*performedBy\.trim\(\)\s*\|\|\s*trimmedName/);
  assert.match(labModal, /AttachmentsService\.upload\(\s*"LabTests"/);
  assert.match(radModal, /AttachmentsService\.upload\(\s*"RadiologyTests"/);
  assert.match(diagModal, /AttachmentsService\.upload\(\s*"MedicalDiagnoses"/);
});

test("ChronicDiseases ClinicalStatus allowlist & RequestsService category normalization", () => {
  const chronicModal = read("src/features/patient/components/medical-info/add-chronic-condition-modal.tsx");
  const reqService = read("src/lib/api/requests-service.ts");

  assert.match(chronicModal, /"Active"\s*\|\s*"Controlled"\s*\|\s*"Resolved"/);
  assert.match(chronicModal, /clinicalStatus:\s*apiClinicalStatus/);
  assert.match(reqService, /normalizeRequestCategories/);
  assert.match(reqService, /allergies:\s*"AllergyMenu"/);
  assert.match(reqService, /"chronic conditions":\s*"ChronicDiseases"/);
});

test("New Figma role implementation: Pharmacist OTC, Profile CRUD, Access Requests & Activities", () => {
  const otcPage = read("src/app/pharmacist/otc/page.tsx");
  const phmProfile = read("src/app/pharmacist/profile/page.tsx");
  const phmAccess = read("src/app/pharmacist/access-requests/page.tsx");
  const phmActivities = read("src/app/pharmacist/activities/page.tsx");
  const mobileHeader = read("src/features/patient/components/mobile-patient-header.tsx");
  const docBanner = read("src/features/doctor/components/profile/doctor-profile-banner.tsx");

  assert.doesNotMatch(otcPage, /pharmacyDoctorName:\s*undefined/);
  assert.match(otcPage, /pharmacyDoctorName:\s*trimmedPharmacistName/);
  assert.match(phmProfile, /onSaveLive=/);
  assert.match(phmProfile, /pharmacyName:/);
  assert.match(phmProfile, /dob:/);
  assert.match(phmProfile, /gender:/);
  assert.match(phmProfile, /AccountService\.uploadProfileImage/);
  assert.match(phmProfile, /\/pharmacist\/activities/);
  assert.match(phmAccess, /RequestsService\.delete/);
  assert.match(phmActivities, /PharmacyService\.getIncomingPrescriptions/);
  assert.match(phmActivities, /PharmacyService\.getOtcHistory/);
  assert.match(mobileHeader, /whitespace-nowrap/);
  assert.match(docBanner, /verificationStatusId === 2/);
});

test("FE-01..FE-09: Admin AI security, OCR ConfirmAndSave guard, Live dispensing, and AI safety/session wiring", () => {
  const adminPage = read("src/app/admin/ai/page.tsx");
  const safetyPage = read("src/app/ai/safety-states/page.tsx");
  const adminConsole = read("src/features/ai/components/admin-ai-console.tsx");
  const loginForm = read("src/features/auth/components/LoginForm.tsx");
  const uploadRx = read("src/features/patient/components/upload-prescription-modal.tsx");
  const aiShared = read("src/features/ai/components/ai-shared-ui.tsx");
  const aiOcrSvc = read("src/lib/api/ai-ocr-service.ts");
  const dispensePage = read("src/app/pharmacist/dispense/page.tsx");
  const docWorkspace = read("src/features/doctor/components/patient-medical-records-workspace.tsx");
  const phmHub = read("src/features/pharmacist/pharmacist-patient-hub.tsx");
  const uploadReport = read("src/features/patient/components/records/upload-report-modal.tsx");

  // FE-01: Admin & safety-states protection + Demo Mode gating
  assert.match(adminPage, /NEXT_PUBLIC_ENABLE_DEMO_MODE/);
  assert.match(adminPage, /Administrator Access Required/);
  assert.match(safetyPage, /RoleGuard/);
  assert.doesNotMatch(adminConsole, /europe-west1\.run\.app/);
  assert.doesNotMatch(adminConsole, /pharmacist_review_queue\.csv/);
  assert.match(adminConsole, /\/api\/v1\/Health/);
  assert.match(loginForm, /NEXT_PUBLIC_ENABLE_DEMO_MODE/);

  // FE-02: OCR error guard, review confirmation, ConfirmAndSave, fail-closed safety state
  assert.match(uploadRx, /if \(ocrError \|\| !ocrResult \|\| !hasReviewedOcr\)/);
  assert.match(uploadRx, /hasReviewedOcr/);
  assert.match(uploadRx, /AiOcrService\.confirmAndSave/);
  assert.match(aiShared, /mapBackendStatusToSafetyState/);
  assert.match(aiShared, /return "UNVERIFIED"/);

  // FE-03: Pharmacist live dispense wired to PharmacyService.dispense
  assert.match(dispensePage, /PharmacyService\.dispense\(/);

  // FE-04: AI Swagger DTO alignment & session methods
  assert.match(aiOcrSvc, /confirmAndSave\(/);
  assert.match(aiOcrSvc, /getSessions\(/);
  assert.match(aiOcrSvc, /getSessionMessages\(/);
  assert.doesNotMatch(aiOcrSvc, /role:\s*request\.role/);

  // FE-06: RequestsService create passes permissionLevel & categories
  assert.match(docWorkspace, /permissionLevel:\s*reqPermission/);
  assert.match(docWorkspace, /categories:\s*reqCategories\.join/);
  assert.match(phmHub, /permissionLevel:\s*payload\.permission === "Edit" \? "ReadWrite" : "Read"/);

  // FE-08: UploadReportModal wired to AttachmentsService.upload
  assert.match(uploadReport, /AttachmentsService\.upload\(/);
  assert.match(uploadReport, /handleFileChange/);
});

test("FE-10 & FE-11: Doctor linked-patient numeric id safety & Pharmacist blood type lookup", () => {
  const docChart = read("src/features/doctor/hooks/use-doctor-patient-chart.ts");
  const phmPatient = read("src/app/pharmacist/patient/page.tsx");

  // FE-10: Never call .toLowerCase() directly on possibly-numeric lp.id
  assert.doesNotMatch(docChart, /\(lp\.id \|\| ""\)\.toLowerCase\(\)/);
  assert.match(docChart, /String\(lp\.patientId \?\? lp\.id \?\? ""\)\.toLowerCase\(\)/);

  // FE-11: Resolve Pharmacist summary bloodTypeId via ReferenceService.getBloodTypes()
  assert.match(phmPatient, /ReferenceService\.getBloodTypes\(\)/);
  assert.match(phmPatient, /bloodType:\s*resolvedBloodType/);
});

test("FE-12, FE-13 & FE-14: Pharmacist activities statuses/count, neutral avatars, and EN/AR pluralization", () => {
  const activities = read("src/app/pharmacist/activities/page.tsx");
  const phmPatient = read("src/app/pharmacist/patient/page.tsx");
  const phmRx = read("src/app/pharmacist/prescriptions/page.tsx");
  const recSidebar = read("src/features/patient/components/records/records-sidebar.tsx");
  const formatters = read("src/lib/i18n/formatters.ts");

  // FE-12: Activities fetches statuses 2 & 3, maps 4 -> partial / 3 -> cancelled, distinguishes completedCount
  assert.match(activities, /statusId:\s*2/);
  assert.match(activities, /statusId:\s*3/);
  assert.match(activities, /rx\.statusId === 4/);
  assert.match(activities, /Partially Dispensed/);
  assert.match(activities, /completedCount/);

  // FE-13: Live pharmacist views use neutral initials fallback instead of hardcoded male stock portrait
  assert.match(phmPatient, /getInitials\(patientDisplayName/);
  assert.match(phmRx, /patientAvatar:\s*""/);
  assert.match(phmRx, /getInitials\(rx\.patientName/);

  // FE-14: EN/AR plural helper wired in records sidebar, prescriptions, and activities
  assert.match(formatters, /export function formatPluralCount\(/);
  assert.match(formatters, /export function getInitials\(/);
  assert.match(recSidebar, /formatPluralCount\(/);
  assert.match(phmRx, /formatPluralCount\(/);
  assert.match(activities, /formatPluralCount\(/);
});

test("Same-origin API proxy avoids cross-origin CORS blocks & PatientRegisterForm omits profile photo", () => {
  const nextCfg = read("next.config.ts");
  const client = read("src/lib/api/client.ts");
  const patientReg = read("src/features/auth/components/PatientRegisterForm.tsx");

  assert.match(nextCfg, /async rewrites\(\)/);
  assert.match(nextCfg, /\/api\/v1\/:path\*/);
  assert.match(client, /new URL\(normalized\)\.origin !== window\.location\.origin/);
  assert.doesNotMatch(patientReg, /profileImageFile|uploadProfilePhoto/);
});

test("V3 backend sync: 180s AI/OCR timeout, GCS Files/profile URL, snake_case OCR parsing, Sessions UI & MedicationReminders", () => {
  const aiSvc = read("src/lib/api/ai-ocr-service.ts");
  const patSvc = read("src/lib/api/patient-service.ts");
  const uploadModal = read("src/features/patient/components/upload-prescription-modal.tsx");
  const patAi = read("src/features/ai/components/patient-ai-workspace.tsx");
  const docAi = read("src/features/ai/components/doctor-ai-workbench.tsx");
  const phmAi = read("src/features/ai/components/pharmacist-ai-gate.tsx");
  const remSvc = read("src/lib/api/reminders-service.ts");
  const idx = read("src/lib/api/index.ts");

  assert.ok((aiSvc.match(/timeoutMs:\s*180000/g) || []).length >= 4, "Expected 180s timeout on AI/OCR methods");
  assert.match(patSvc, /\/api\/v1\/Files\/profile\//);
  assert.match(uploadModal, /drug_after/);
  assert.match(uploadModal, /context_warnings_ar/);
  assert.match(uploadModal, /clinical_theme/);
  assert.match(patAi, /<AiSessionsBar/);
  assert.match(docAi, /<AiSessionsBar/);
  assert.match(phmAi, /<AiSessionsBar/);
  assert.match(remSvc, /\/api\/v1\/MedicationReminders\/GetAll/);
  assert.match(remSvc, /\/api\/v1\/MedicationReminders\/MarkTaken/);
  assert.match(idx, /\.\/reminders-service/);
});
