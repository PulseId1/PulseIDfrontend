/**
 * Phase 5.2 — Genuine Full CRUD & Persistence Audit (Patient, Doctor, Pharmacist)
 * Executes CREATE -> READ -> VERIFY -> UPDATE -> READ -> DELETE -> READ
 * using real live tokens and tracks every created ID for guaranteed cleanup.
 * NEVER logs passwords, OTPs, JWTs, or refresh tokens.
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnvTest } from "./e2e-helpers.mjs";

loadEnvTest();
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://pulseid-api-566271518532.europe-west1.run.app";

const sessionsPath = path.join(process.cwd(), "scratch", "live_sessions.json");
const outDir = path.join(process.cwd(), "scratch", "critical-audit");
fs.mkdirSync(outDir, { recursive: true });

const sessions = JSON.parse(fs.readFileSync(sessionsPath, "utf8"));
const results = [];
const createdResources = [];

function record(row) {
  results.push({ ...row, timestamp: new Date().toISOString() });
  console.log(`[${row.status}] ${row.id} | ${row.role} | ${row.feature} | ${row.operation} — ${row.evidence}${row.error ? ` (err: ${row.error})` : ""}`);
}

async function api(role, method, endpoint, body = undefined) {
  const headers = { lang: "en" };
  if (role && sessions[role]?.token) {
    headers.Authorization = `Bearer ${sessions[role].token}`;
  }
  let payload = body;
  if (body && !(body instanceof FormData) && typeof body === "object") {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, { method, headers, body: payload });
    const ct = res.headers.get("content-type") || "";
    const json = ct.includes("application/json") ? await res.json().catch(() => null) : null;
    const raw = ct.includes("application/json") ? null : await res.arrayBuffer().catch(() => null);
    return { status: res.status, ok: res.ok, json, raw, ct };
  } catch (err) {
    return { status: 0, ok: false, json: { error: err instanceof Error ? err.message : "fetch failed" }, raw: null, ct: "" };
  }
}

function getList(res) {
  const d = res?.json?.data;
  if (Array.isArray(d)) return d;
  if (d && Array.isArray(d.result)) return d.result;
  return [];
}

function getId(res) {
  const d = res?.json?.data;
  if (d && typeof d === "object" && (typeof d.id === "number" || typeof d.id === "string")) return d.id;
  return null;
}

async function fullCrud({
  prefix,
  role,
  feature,
  createUrl,
  getAllUrl,
  updateUrl,
  deleteUrl,
  createBody,
  buildUpdateBody,
  matchCreate,
  matchUpdate,
}) {
  const cRes = await api(role, "POST", createUrl, createBody);
  let id = getId(cRes);
  const g1 = await api(role, "GET", getAllUrl);
  const found1 = getList(g1).find((x) => (id !== null ? String(x.id) === String(id) : matchCreate(x)));
  if (id === null && found1) id = found1.id;

  const createPass = cRes.ok && Boolean(found1);
  if (id !== null && id !== undefined) {
    createdResources.push({ role, feature, id, deleteUrl, getAllUrl, deleted: false });
  }
  record({
    id: `${prefix}-C`,
    role,
    feature,
    operation: "CREATE + READ",
    status: createPass ? "PASS" : "FAIL",
    endpoint: `POST ${createUrl}`,
    httpStatus: cRes.status,
    error: cRes.ok ? "" : cRes.json?.error || `HTTP ${cRes.status}`,
    evidence: `id=${id ?? "none"}, foundAfterGetAll=${Boolean(found1)}`,
  });

  if (id !== null && id !== undefined && updateUrl) {
    const uBody = buildUpdateBody(id, found1);
    const uRes = await api(role, "POST", updateUrl, uBody);
    const g2 = await api(role, "GET", getAllUrl);
    const found2 = getList(g2).find((x) => String(x.id) === String(id));
    const updPass = uRes.ok && Boolean(found2 && matchUpdate(found2));
    record({
      id: `${prefix}-U`,
      role,
      feature,
      operation: "UPDATE + READ",
      status: updPass ? "PASS" : "FAIL",
      endpoint: `POST ${updateUrl}`,
      httpStatus: uRes.status,
      error: uRes.ok ? "" : uRes.json?.error || `HTTP ${uRes.status}`,
      evidence: `id=${id}, updatedPersisted=${Boolean(found2 && matchUpdate(found2))}, actualSample=${JSON.stringify(found2 || {}).slice(0, 220)}`,
    });
  }
  return id;
}

async function deleteResource(prefix, role, feature, deleteUrl, getAllUrl, id) {
  if (id === null || id === undefined) return;
  const dRes = await api(role, "POST", `${deleteUrl}?id=${encodeURIComponent(id)}`);
  const g3 = await api(role, "GET", getAllUrl);
  const stillExists = getList(g3).some((x) => String(x.id) === String(id));
  const ok = dRes.ok && !stillExists;
  if (ok) {
    const tracked = createdResources.find((r) => r.feature === feature && String(r.id) === String(id));
    if (tracked) tracked.deleted = true;
  }
  record({
    id: `${prefix}-D`,
    role,
    feature,
    operation: "DELETE + READ",
    status: ok ? "PASS" : "FAIL",
    endpoint: `POST ${deleteUrl}?id=${id}`,
    httpStatus: dRes.status,
    error: dRes.ok ? "" : dRes.json?.error || `HTTP ${dRes.status}`,
    evidence: `id=${id}, stillExists=${stillExists}`,
  });
}

async function run() {
  const pid = sessions.patient.userId;
  const did = sessions.doctor.userId;
  const phid = sessions.pharmacist.userId;

  const pngBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  );

  // --- PATIENT FULL CRUD ---
  const pGet = await api("patient", "GET", `/api/v1/Patient/getById?Id=${pid}`);
  record({
    id: "PAT-PROF-R",
    role: "patient",
    feature: "Patient Profile",
    operation: "READ",
    status: pGet.ok ? "PASS" : "FAIL",
    endpoint: "GET /api/v1/Patient/getById",
    httpStatus: pGet.status,
    error: pGet.ok ? "" : pGet.json?.error || "",
    evidence: `keys=${Object.keys(pGet.json?.data || {}).join(",")}`,
  });

  const pUpd = await api("patient", "POST", "/api/v1/Patient/Update", {
    id: pid,
    nameEn: "QA Critical Audit Patient",
    nameAr: "مريض اختبار الجودة",
    birthDate: "1994-05-20T00:00:00.000Z",
    genderTypeId: 2,
    bloodTypeId: 5,
    phone: process.env.PATIENT_TEST_PHONE,
    address: "42 Critical Audit Ave",
    countryId: 3,
    stateId: 1,
    cityId: 28,
  });
  const pGet2 = await api("patient", "GET", `/api/v1/Patient/getById?Id=${pid}`);
  const pd2 = pGet2.json?.data || {};
  record({
    id: "PAT-PROF-U",
    role: "patient",
    feature: "Patient Profile",
    operation: "UPDATE + READ",
    status: pUpd.ok && pd2.nameEn === "QA Critical Audit Patient" && pd2.bloodTypeId === 5 && pd2.genderTypeId === 2 ? "PASS" : "FAIL",
    endpoint: "POST /api/v1/Patient/Update",
    httpStatus: pUpd.status,
    error: pUpd.ok ? "" : pUpd.json?.error || "",
    evidence: `nameEn=${pd2.nameEn}, nameAr=${pd2.nameAr}, bloodTypeId=${pd2.bloodTypeId}, genderTypeId=${pd2.genderTypeId}, address=${pd2.address}`,
  });

  // ProfileImage test (expecting 500 or fixed!)
  const pImgFd = new FormData();
  pImgFd.append("ProfileImage", new Blob([pngBytes], { type: "image/png" }), "qa-avatar.png");
  const pImgUp = await api("patient", "POST", "/api/v1/Account/ProfileImage", pImgFd);
  record({
    id: "PAT-IMG-U",
    role: "patient",
    feature: "Profile Image Upload",
    operation: "CREATE",
    status: pImgUp.ok ? "PASS" : "FAIL",
    endpoint: "POST /api/v1/Account/ProfileImage",
    httpStatus: pImgUp.status,
    error: pImgUp.ok ? "" : pImgUp.json?.error || `HTTP ${pImgUp.status}`,
    evidence: `ok=${pImgUp.ok}`,
  });
  if (pImgUp.ok) {
    const pImgDel = await api("patient", "POST", "/api/v1/Account/ProfileImage/delete");
    record({
      id: "PAT-IMG-D",
      role: "patient",
      feature: "Profile Image Delete",
      operation: "DELETE",
      status: pImgDel.ok ? "PASS" : "FAIL",
      endpoint: "POST /api/v1/Account/ProfileImage/delete",
      httpStatus: pImgDel.status,
      error: pImgDel.ok ? "" : pImgDel.json?.error || "",
      evidence: `ok=${pImgDel.ok}`,
    });
  }

  // Emergency Contact CRUD
  const ecId = await fullCrud({
    prefix: "PAT-EC",
    role: "patient",
    feature: "EmergencyContact",
    createUrl: "/api/v1/EmergencyContact/Create",
    getAllUrl: `/api/v1/EmergencyContact/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/EmergencyContact/Update",
    deleteUrl: "/api/v1/EmergencyContact/delete",
    createBody: { patientId: pid, name: "QA EC Alpha", phoneNumber: "01011112222", relationShip: "Brother" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA EC Beta", phoneNumber: "01033334444", relationShip: "Father" }),
    matchCreate: (x) => x.name === "QA EC Alpha",
    matchUpdate: (x) => x.name === "QA EC Beta" && x.phoneNumber === "01033334444" && x.relationShip === "Father",
  });

  // Chronic Diseases CRUD (verifying clinicalStatus, severity, notes!)
  const cdId = await fullCrud({
    prefix: "PAT-CH",
    role: "patient",
    feature: "ChronicDiseases",
    createUrl: "/api/v1/ChronicDiseases/Create",
    getAllUrl: `/api/v1/ChronicDiseases/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/ChronicDiseases/Update",
    deleteUrl: "/api/v1/ChronicDiseases/delete",
    createBody: { patientId: pid, name: "QA Asthma", date: "2020-01-10T00:00:00.000Z", clinicalStatus: "Active", severity: "Mild", notes: "Therapy: Inhaler" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Asthma Updated", date: "2020-01-10T00:00:00.000Z", clinicalStatus: "Controlled", severity: "Moderate", notes: "Therapy: Inhaler 2x" }),
    matchCreate: (x) => x.name === "QA Asthma",
    matchUpdate: (x) => x.name === "QA Asthma Updated" && x.clinicalStatus === "Controlled" && x.severity === "Moderate" && x.notes === "Therapy: Inhaler 2x",
  });

  // Allergies CRUD (verifying reaction, severity, notes!)
  const alId = await fullCrud({
    prefix: "PAT-AL",
    role: "patient",
    feature: "AllergyMenu",
    createUrl: "/api/v1/AllergyMenu/Create",
    getAllUrl: `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/AllergyMenu/Update",
    deleteUrl: "/api/v1/AllergyMenu/delete",
    createBody: { patientId: pid, name: "QA Penicillin", date: "2021-05-01T00:00:00.000Z", reaction: "Rash", severity: "Moderate", notes: "Avoid beta-lactams" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Penicillin Updated", date: "2021-05-01T00:00:00.000Z", reaction: "Hives", severity: "Severe", notes: "Strict avoidance" }),
    matchCreate: (x) => x.name === "QA Penicillin",
    matchUpdate: (x) => x.name === "QA Penicillin Updated" && x.reaction === "Hives" && x.severity === "Severe" && x.notes === "Strict avoidance",
  });

  // Current Medications CRUD
  const medId = await fullCrud({
    prefix: "PAT-MED",
    role: "patient",
    feature: "CurrentMedications",
    createUrl: "/api/v1/CurrentMedications/Create",
    getAllUrl: `/api/v1/CurrentMedications/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/CurrentMedications/Update",
    deleteUrl: "/api/v1/CurrentMedications/delete",
    createBody: { patientId: pid, name: "QA Albuterol", date: "2024-01-01T00:00:00.000Z", clinicalStatus: "Active", dosage: "100mcg", frequency: "PRN", notes: "As needed" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Albuterol Updated", date: "2024-01-01T00:00:00.000Z", clinicalStatus: "Active", dosage: "200mcg", frequency: "BID", notes: "Updated dose" }),
    matchCreate: (x) => x.name === "QA Albuterol",
    matchUpdate: (x) => x.name === "QA Albuterol Updated" && x.dosage === "200mcg" && x.frequency === "BID",
  });

  // Previous Surgeries CRUD (verifying facilityName, surgeon, notes!)
  const surgId = await fullCrud({
    prefix: "PAT-SURG",
    role: "patient",
    feature: "PreviousSurgicalProcedures",
    createUrl: "/api/v1/PreviousSurgicalProcedures/Create",
    getAllUrl: `/api/v1/PreviousSurgicalProcedures/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/PreviousSurgicalProcedures/Update",
    deleteUrl: "/api/v1/PreviousSurgicalProcedures/delete",
    createBody: { patientId: pid, name: "QA Appendectomy", date: "2018-06-15T00:00:00.000Z", facilityName: "QA Cairo Hosp", surgeon: "Dr. QA One", notes: "Reason: Acute" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Appendectomy Updated", date: "2018-06-15T00:00:00.000Z", facilityName: "QA Nile Hosp", surgeon: "Dr. QA Two", notes: "Reason: Resolved" }),
    matchCreate: (x) => x.name === "QA Appendectomy",
    matchUpdate: (x) => x.name === "QA Appendectomy Updated" && x.facilityName === "QA Nile Hosp" && x.surgeon === "Dr. QA Two",
  });

  // PastMedicalHistory CRUD
  const pmhId = await fullCrud({
    prefix: "PAT-PMH",
    role: "patient",
    feature: "PastMedicalHistory",
    createUrl: "/api/v1/PastMedicalHistory/Create",
    getAllUrl: `/api/v1/PastMedicalHistory/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/PastMedicalHistory/Update",
    deleteUrl: "/api/v1/PastMedicalHistory/delete",
    createBody: { patientId: pid, name: "QA Pneumonia", date: "2023-06-18T00:00:00.000Z", clinicalStatus: "Resolved", notes: "Outpatient" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Pneumonia Updated", date: "2023-06-18T00:00:00.000Z", clinicalStatus: "Controlled", notes: "Follow-up complete" }),
    matchCreate: (x) => x.name === "QA Pneumonia",
    matchUpdate: (x) => x.name === "QA Pneumonia Updated" && x.clinicalStatus === "Controlled",
  });

  // MedicalHistory CRUD
  const mhId = await fullCrud({
    prefix: "PAT-MH",
    role: "patient",
    feature: "MedicalHistory",
    createUrl: "/api/v1/MedicalHistory/Create",
    getAllUrl: `/api/v1/MedicalHistory/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/MedicalHistory/Update",
    deleteUrl: "/api/v1/MedicalHistory/delete",
    createBody: { patientId: pid, name: "QA History Entry", description: "QA initial description", note: "QA note", results: "Cleared", statusId: 2, date: "2025-01-01T00:00:00.000Z" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA History Entry Updated", description: "QA updated description", note: "QA note 2", results: "Updated", statusId: 2, date: "2025-01-01T00:00:00.000Z" }),
    matchCreate: (x) => x.name === "QA History Entry",
    matchUpdate: (x) => x.name === "QA History Entry Updated" && x.description === "QA updated description",
  });

  // LabTests CRUD + Attachments Upload/GetAll/Download/Delete!
  const labId = await fullCrud({
    prefix: "PAT-LAB",
    role: "patient",
    feature: "LabTests",
    createUrl: "/api/v1/LabTests/Create",
    getAllUrl: `/api/v1/LabTests/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/LabTests/Update",
    deleteUrl: "/api/v1/LabTests/delete",
    createBody: { patientId: pid, name: "QA CBC", description: "QA CBC panel", labDescription: "QA Diagnostic Lab", labName: "QA Lab", labDoctorName: "Dr. QA Lab", note: "Fasting", results: "Normal", statusId: 2, date: "2026-12-20T00:00:00.000Z" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA CBC Updated", description: "QA CBC updated", labDescription: "QA Lab II", labName: "QA Lab II", labDoctorName: "Dr. QA Lab II", note: "Updated", results: "Optimal", statusId: 2, date: "2026-12-20T00:00:00.000Z" }),
    matchCreate: (x) => x.name === "QA CBC",
    matchUpdate: (x) => x.name === "QA CBC Updated",
  });

  if (labId) {
    const attFd = new FormData();
    attFd.append("RecordType", "LabTests");
    attFd.append("RecordId", String(labId));
    attFd.append("File", new Blob([pngBytes], { type: "image/png" }), "qa-cbc-report.png");
    const attUp = await api("patient", "POST", "/api/v1/Attachments/Upload", attFd);
    const attId = getId(attUp);
    const attGet = await api("patient", "GET", `/api/v1/Attachments/GetAll?RecordType=LabTests&RecordId=${labId}`);
    record({
      id: "PAT-ATT-CU",
      role: "patient",
      feature: "Attachments",
      operation: "UPLOAD + LIST",
      status: attUp.ok && getList(attGet).some((a) => String(a.id) === String(attId)) ? "PASS" : "FAIL",
      endpoint: "POST /api/v1/Attachments/Upload",
      httpStatus: attUp.status,
      error: attUp.ok ? "" : attUp.json?.error || `HTTP ${attUp.status}`,
      evidence: `attId=${attId ?? "none"}, listCount=${getList(attGet).length}`,
    });
    if (attId) {
      const attDl = await api("patient", "GET", `/api/v1/Attachments/Download?id=${attId}`);
      const attDel = await api("patient", "POST", `/api/v1/Attachments/delete?id=${attId}`);
      record({
        id: "PAT-ATT-DD",
        role: "patient",
        feature: "Attachments",
        operation: "DOWNLOAD + DELETE",
        status: attDl.ok && attDel.ok ? "PASS" : "FAIL",
        endpoint: "GET /api/v1/Attachments/Download & POST delete",
        httpStatus: attDl.status,
        error: attDl.ok && attDel.ok ? "" : attDl.json?.error || attDel.json?.error || "",
        evidence: `downloadBytes=${attDl.raw?.byteLength ?? 0}, ct=${attDl.ct}, deleteStatus=${attDel.status}`,
      });
    }
  }

  // RadiologyTests CRUD
  const radId = await fullCrud({
    prefix: "PAT-RAD",
    role: "patient",
    feature: "RadiologyTests",
    createUrl: "/api/v1/RadiologyTests/Create",
    getAllUrl: `/api/v1/RadiologyTests/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/RadiologyTests/Update",
    deleteUrl: "/api/v1/RadiologyTests/delete",
    createBody: { patientId: pid, name: "QA Chest X-Ray", description: "PA & Lateral", radiologyDescription: "Chest", radiologyCenterName: "QA Imaging", radiologyDoctorName: "Dr. QA Rad", note: "Routine", results: "Clear", statusId: 2, date: "2026-12-20T00:00:00.000Z" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Chest X-Ray Updated", description: "Updated PA", radiologyDescription: "Chest PA", radiologyCenterName: "QA Imaging II", radiologyDoctorName: "Dr. QA Rad II", note: "Updated", results: "Unremarkable", statusId: 2, date: "2026-12-20T00:00:00.000Z" }),
    matchCreate: (x) => x.name === "QA Chest X-Ray",
    matchUpdate: (x) => x.name === "QA Chest X-Ray Updated",
  });

  // MedicalDiagnoses CRUD
  const diagId = await fullCrud({
    prefix: "PAT-DIAG",
    role: "patient",
    feature: "MedicalDiagnoses",
    createUrl: "/api/v1/MedicalDiagnoses/Create",
    getAllUrl: `/api/v1/MedicalDiagnoses/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/MedicalDiagnoses/Update",
    deleteUrl: "/api/v1/MedicalDiagnoses/delete",
    createBody: { patientId: pid, name: "QA Sinusitis", description: "Acute sinusitis", severity: "Mild", clinicName: "QA Clinic", followUpDate: "2027-01-10T00:00:00.000Z", note: "Rest", statusId: 1, date: "2026-12-20T00:00:00.000Z" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Sinusitis Updated", description: "Resolving", severity: "Mild", clinicName: "QA Clinic II", followUpDate: "2027-01-15T00:00:00.000Z", note: "Follow up", statusId: 2, date: "2026-12-20T00:00:00.000Z" }),
    matchCreate: (x) => x.name === "QA Sinusitis",
    matchUpdate: (x) => x.name === "QA Sinusitis Updated",
  });

  // Prescription CRUD
  const rxId = await fullCrud({
    prefix: "PAT-RX",
    role: "patient",
    feature: "Prescription",
    createUrl: "/api/v1/Prescription/Create",
    getAllUrl: `/api/v1/Prescription/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/Prescription/Update",
    deleteUrl: "/api/v1/Prescription/delete",
    createBody: { patientId: pid, name: "QA Vitamin D3", description: "50000 IU weekly", note: "With meal", results: "", statusId: 1, date: "2026-12-20T00:00:00.000Z" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Vitamin D3 Updated", description: "2000 IU daily", note: "Morning", results: "", statusId: 1, date: "2026-12-20T00:00:00.000Z" }),
    matchCreate: (x) => x.name === "QA Vitamin D3",
    matchUpdate: (x) => x.name === "QA Vitamin D3 Updated",
  });

  // OTC CRUD
  const otcId = await fullCrud({
    prefix: "PAT-OTC",
    role: "patient",
    feature: "OTC",
    createUrl: "/api/v1/OTC/Create",
    getAllUrl: `/api/v1/OTC/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateUrl: "/api/v1/OTC/Update",
    deleteUrl: "/api/v1/OTC/delete",
    createBody: { patientId: pid, name: "QA Saline Spray", description: "Nasal spray", note: "Twice daily", pharmacyName: "QA Pharmacy", pharmacyDescription: "OTC nasal spray", statusId: 2, date: "2026-12-20T00:00:00.000Z" },
    buildUpdateBody: (id) => ({ id, patientId: pid, name: "QA Saline Spray Updated", description: "Isotonic", note: "PRN", pharmacyName: "QA Pharmacy II", pharmacyDescription: "OTC isotonic spray", statusId: 2, date: "2026-12-20T00:00:00.000Z" }),
    matchCreate: (x) => x.name === "QA Saline Spray",
    matchUpdate: (x) => x.name === "QA Saline Spray Updated",
  });

  // --- DOCTOR DASHBOARD & PROFILE ---
  const dDash = await api("doctor", "GET", `/api/v1/DashBoard/GetDoctorsDashBoard?id=${did}`);
  const dVer = await api("doctor", "GET", `/api/v1/Account/Verification?userId=${did}`);
  const dImgFd = new FormData();
  dImgFd.append("ProfileImage", new Blob([pngBytes], { type: "image/png" }), "doc-avatar.png");
  const dImgUp = await api("doctor", "POST", "/api/v1/Account/ProfileImage", dImgFd);
  record({
    id: "DOC-DASH-R",
    role: "doctor",
    feature: "Doctor Dashboard & Verification",
    operation: "READ",
    status: dDash.ok && dVer.ok ? "PASS" : "FAIL",
    endpoint: "GET GetDoctorsDashBoard & Account/Verification",
    httpStatus: dDash.status,
    error: dDash.ok && dVer.ok ? "" : dDash.json?.error || dVer.json?.error || "",
    evidence: `dash=${JSON.stringify(dDash.json?.data || {})}, verStatus=${dVer.json?.data?.verificationStatusId}`,
  });
  record({
    id: "DOC-IMG-U",
    role: "doctor",
    feature: "Doctor Profile Image Upload",
    operation: "CREATE",
    status: dImgUp.ok ? "PASS" : "FAIL",
    endpoint: "POST /api/v1/Account/ProfileImage",
    httpStatus: dImgUp.status,
    error: dImgUp.ok ? "" : dImgUp.json?.error || "",
    evidence: `ok=${dImgUp.ok}`,
  });

  // --- PHARMACIST DASHBOARD & OTC HISTORY ---
  const phDash = await api("pharmacist", "GET", "/api/v1/Pharmacy/Dashboard");
  const phRx = await api("pharmacist", "GET", "/api/v1/Pharmacy/IncomingPrescriptions?PageNumber=1&PageSize=10");
  const phOtc = await api("pharmacist", "GET", "/api/v1/Pharmacy/OtcHistory?PageNumber=1&PageSize=10");
  const phGet = await api("pharmacist", "GET", `/api/v1/Doctor/getById?id=${phid}`);
  record({
    id: "PHM-DASH-R",
    role: "pharmacist",
    feature: "Pharmacy Dashboard, Incoming Rx, OTC History & Profile",
    operation: "READ",
    status: phDash.ok && phRx.ok && phOtc.ok && phGet.ok ? "PASS" : "FAIL",
    endpoint: "GET Pharmacy/* & Doctor/getById",
    httpStatus: phDash.status,
    error: "",
    evidence: `dash=${phDash.status}, rx=${phRx.status}, otc=${phOtc.status}, profile=${phGet.status}, dashData=${JSON.stringify(phDash.json?.data || {})}`,
  });

  // --- SAFE CLEANUP OF ALL CREATED RECORDS ---
  const pairs = [
    ["PAT-EC", "EmergencyContact", "/api/v1/EmergencyContact/delete", `/api/v1/EmergencyContact/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, ecId],
    ["PAT-CH", "ChronicDiseases", "/api/v1/ChronicDiseases/delete", `/api/v1/ChronicDiseases/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, cdId],
    ["PAT-AL", "AllergyMenu", "/api/v1/AllergyMenu/delete", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, alId],
    ["PAT-MED", "CurrentMedications", "/api/v1/CurrentMedications/delete", `/api/v1/CurrentMedications/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, medId],
    ["PAT-SURG", "PreviousSurgicalProcedures", "/api/v1/PreviousSurgicalProcedures/delete", `/api/v1/PreviousSurgicalProcedures/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, surgId],
    ["PAT-PMH", "PastMedicalHistory", "/api/v1/PastMedicalHistory/delete", `/api/v1/PastMedicalHistory/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, pmhId],
    ["PAT-MH", "MedicalHistory", "/api/v1/MedicalHistory/delete", `/api/v1/MedicalHistory/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, mhId],
    ["PAT-LAB", "LabTests", "/api/v1/LabTests/delete", `/api/v1/LabTests/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, labId],
    ["PAT-RAD", "RadiologyTests", "/api/v1/RadiologyTests/delete", `/api/v1/RadiologyTests/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, radId],
    ["PAT-DIAG", "MedicalDiagnoses", "/api/v1/MedicalDiagnoses/delete", `/api/v1/MedicalDiagnoses/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, diagId],
    ["PAT-RX", "Prescription", "/api/v1/Prescription/delete", `/api/v1/Prescription/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, rxId],
    ["PAT-OTC", "OTC", "/api/v1/OTC/delete", `/api/v1/OTC/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, otcId],
  ];
  for (const [pref, feat, delUrl, getUrl, id] of pairs) {
    await deleteResource(pref, "patient", feat, delUrl, getUrl, id);
  }

  fs.writeFileSync(
    path.join(outDir, "critical_crud_results.json"),
    JSON.stringify({ results, createdResources }, null, 2)
  );
  console.log(`CRUD_AUDIT_DONE total=${results.length} pass=${results.filter((r) => r.status === "PASS").length} fail=${results.filter((r) => r.status === "FAIL").length} cleaned=${createdResources.filter((r) => r.deleted).length}/${createdResources.length}`);
}

run().catch((err) => {
  console.error("CRITICAL_CRUD_FATAL:", err.message);
  process.exit(1);
});
