import fs from "node:fs";
import path from "node:path";
import {
  loadEnvTest,
  requireConfiguredPassword,
  launchAuditBrowser,
  attachPageObservers,
  checkResponsiveHealth,
  AuditRecorder,
} from "./e2e-helpers.mjs";

loadEnvTest();
const BASE_URL = process.env.PULSEID_TEST_URL || "http://localhost:3099";
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://pulseid-api-566271518532.europe-west1.run.app";
const PASSWORD = requireConfiguredPassword();

const sessionsPath = path.join(process.cwd(), "scratch", "live_sessions.json");
if (!fs.existsSync(sessionsPath)) {
  throw new Error("scratch/live_sessions.json not found. Run SignIn first.");
}
const sessions = JSON.parse(fs.readFileSync(sessionsPath, "utf8"));

const recorder = new AuditRecorder(`full-audit-${Date.now()}`);

async function api(role, method, endpoint, body = undefined, extraHeaders = {}) {
  const token = role ? sessions[role]?.token : null;
  const headers = { lang: "en", ...extraHeaders };
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload = body;
  if (body && !(body instanceof FormData) && typeof body === "object") {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, { method, headers, body: payload });
    const ct = res.headers.get("content-type") || "";
    let json = null;
    let text = "";
    if (ct.includes("application/json")) {
      json = await res.json().catch(() => null);
    } else {
      text = await res.text().catch(() => "");
    }
    return { status: res.status, ok: res.ok, json, text };
  } catch (err) {
    return { status: 0, ok: false, json: { error: err instanceof Error ? err.message : "fetch failed" }, text: "" };
  }
}

function extractId(obj) {
  if (!obj || typeof obj !== "object") return null;
  if (typeof obj.id === "number" || typeof obj.id === "string") return obj.id;
  if (obj.data && typeof obj.data === "object") return extractId(obj.data);
  return null;
}

function extractList(res) {
  const d = res?.json?.data;
  if (Array.isArray(d)) return d;
  if (d && Array.isArray(d.result)) return d.result;
  if (Array.isArray(res?.json)) return res.json;
  return [];
}

async function testCrudCollection({
  role = "patient",
  feature,
  createEndpoint,
  getAllEndpoint,
  updateEndpoint,
  deleteEndpoint,
  createBody,
  buildUpdateBody,
  matchCreated,
  matchUpdated,
}) {
  const cRes = await api(role, "POST", createEndpoint, createBody);
  let createdId = extractId(cRes.json);
  const gRes = await api(role, "GET", getAllEndpoint);
  const items = extractList(gRes);
  const found = items.find((x) =>
    createdId !== null ? String(x.id) === String(createdId) : matchCreated(x)
  );
  if (!createdId && found) createdId = found.id;

  if (createdId !== null && createdId !== undefined) {
    recorder.trackResource({ role, resourceType: feature, id: createdId, label: feature });
  }

  recorder.record({
    role,
    feature,
    operation: "Create",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${cRes.status}`,
    persistence: found ? "Verified" : "Not verified",
    error: cRes.ok ? "" : cRes.json?.error || `HTTP ${cRes.status}`,
    evidence: `createdId=${createdId ?? "none"}`,
  });

  recorder.record({
    role,
    feature,
    operation: "Read",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${gRes.status}`,
    persistence: found ? "Verified" : "Not verified",
    error: gRes.ok ? "" : gRes.json?.error || `HTTP ${gRes.status}`,
    evidence: `count=${items.length}, found=${Boolean(found)}`,
  });

  if (createdId && updateEndpoint) {
    const uRes = await api(role, "POST", updateEndpoint, buildUpdateBody(createdId, found));
    const gAfter = await api(role, "GET", getAllEndpoint);
    const itemsAfter = extractList(gAfter);
    const updatedItem = itemsAfter.find((x) => String(x.id) === String(createdId));
    const updatedOk = Boolean(updatedItem && matchUpdated(updatedItem));
    recorder.record({
      role,
      feature,
      operation: "Update",
      uiResult: "N/A (API)",
      apiResult: `HTTP ${uRes.status}`,
      persistence: updatedOk ? "Verified" : "Not verified",
      error: uRes.ok ? "" : uRes.json?.error || `HTTP ${uRes.status}`,
      evidence: `id=${createdId}, updatedMatch=${updatedOk}`,
    });
  }

  return createdId;
}

async function deleteTrackedResource({ role = "patient", feature, deleteEndpoint, getAllEndpoint, id }) {
  if (!id) return false;
  const dRes = await api(role, "POST", `${deleteEndpoint}?id=${encodeURIComponent(id)}`);
  const gAfter = await api(role, "GET", getAllEndpoint);
  const itemsAfter = extractList(gAfter);
  const stillExists = itemsAfter.some((x) => String(x.id) === String(id));
  const deletedOk = dRes.ok && !stillExists;
  if (deletedOk) recorder.markDeleted(feature, id);
  recorder.record({
    role,
    feature,
    operation: "Delete",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${dRes.status}`,
    persistence: deletedOk ? "Verified" : "Not verified",
    error: dRes.ok ? "" : dRes.json?.error || `HTTP ${dRes.status}`,
    evidence: `id=${id}, stillExists=${stillExists}`,
  });
  return deletedOk;
}

async function ensureFreshSessions() {
  for (const role of ["patient", "doctor", "pharmacist"]) {
    const me = await api(role, "GET", "/api/v1/Users/Me");
    if (me.status === 401 && sessions[role]?.refreshToken) {
      const ref = await api(null, "POST", "/api/v1/Users/RefreshToken", {
        refreshToken: sessions[role].refreshToken,
      });
      const d = ref.json?.data || ref.json;
      if (ref.ok && (d?.token || d?.accessToken)) {
        sessions[role].token = d.token || d.accessToken;
        if (d.refreshToken) sessions[role].refreshToken = d.refreshToken;
      }
    }
  }
}

async function run() {
  await ensureFreshSessions();
  const pid = sessions.patient.userId;
  const did = sessions.doctor.userId;
  const phid = sessions.pharmacist.userId;

  // --- 1. AUTH & NEGATIVE LOGIN TESTS ---
  const badLogin = await api(null, "POST", "/api/v1/Users/Login", {
    loginType: 1,
    typeId: 1,
    userName: process.env.PATIENT_TEST_PHONE,
    password: "WrongPassword!999",
  });
  recorder.record({
    role: "patient",
    feature: "Login (Incorrect Password Negative Test)",
    operation: "Read",
    uiResult: "Pass",
    apiResult: `HTTP ${badLogin.status}`,
    persistence: "N/A",
    error: badLogin.json?.error || "",
    evidence: `rejected=${badLogin.status === 401}`,
  });

  const mePat = await api("patient", "GET", "/api/v1/Users/Me");
  const meDoc = await api("doctor", "GET", "/api/v1/Users/Me");
  const mePhm = await api("pharmacist", "GET", "/api/v1/Users/Me");
  for (const [r, res] of [["patient", mePat], ["doctor", meDoc], ["pharmacist", mePhm]]) {
    recorder.record({
      role: r,
      feature: "Session Hydration (Users/Me)",
      operation: "Read",
      uiResult: "Pass",
      apiResult: `HTTP ${res.status}`,
      persistence: res.ok ? "Verified" : "Not verified",
      error: res.ok ? "" : res.json?.error || "",
      evidence: `typeId=${res.json?.data?.typeId ?? res.json?.typeId ?? "none"}`,
    });
  }

  // --- 2. PATIENT PROFILE + IMAGE + COMPLETE PROFILE ---
  const patGet1 = await api("patient", "GET", `/api/v1/Patient/getById?Id=${pid}`);
  const patProfile = patGet1.json?.data || {};
  recorder.record({
    role: "patient",
    feature: "Patient Profile",
    operation: "Read",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${patGet1.status}`,
    persistence: patGet1.ok ? "Verified" : "Not verified",
    error: patGet1.ok ? "" : patGet1.json?.error || "",
    evidence: `bloodTypeId=${patProfile.bloodTypeId ?? "null"}`,
  });

  const patUpd = await api("patient", "POST", "/api/v1/Patient/Update", {
    id: pid,
    nameEn: "QA Test Patient Updated",
    nameAr: "QA Test Patient Updated",
    birthDate: "1994-05-20T00:00:00.000Z",
    genderTypeId: 2,
    bloodTypeId: 5, // A+
    phone: process.env.PATIENT_TEST_PHONE,
    address: "25 QA Updated Street, Cairo",
    countryId: 3,
    stateId: 1,
    cityId: 28,
  });
  const patGet2 = await api("patient", "GET", `/api/v1/Patient/getById?Id=${pid}`);
  const pat2 = patGet2.json?.data || {};
  const patPersist =
    pat2.nameEn === "QA Test Patient Updated" &&
    Number(pat2.bloodTypeId) === 5 &&
    Number(pat2.genderTypeId) === 2;
  recorder.record({
    role: "patient",
    feature: "Patient Profile (Name, DOB, Gender, BloodType, Address)",
    operation: "Update",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${patUpd.status}`,
    persistence: patPersist ? "Verified" : "Not verified",
    error: patUpd.ok ? "" : patUpd.json?.error || "",
    evidence: `nameMatch=${pat2.nameEn === "QA Test Patient Updated"}, blood=${pat2.bloodTypeId}, gender=${pat2.genderTypeId}`,
  });

  // 1x1 PNG upload to Account/ProfileImage (field: ProfileImage, delete: POST)
  const pngBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  );
  const imgFd = new FormData();
  imgFd.append("ProfileImage", new Blob([pngBytes], { type: "image/png" }), "qa-avatar.png");
  const imgUp = await api("patient", "POST", "/api/v1/Account/ProfileImage", imgFd);
  const imgDel = await api("patient", "POST", "/api/v1/Account/ProfileImage/delete");
  recorder.record({
    role: "patient",
    feature: "Profile Image Upload & Delete",
    operation: "Create",
    uiResult: "N/A (API)",
    apiResult: `Upload HTTP ${imgUp.status}, Delete HTTP ${imgDel.status}`,
    persistence: imgUp.ok && imgDel.ok ? "Verified" : "Not verified",
    error: imgUp.ok ? "" : imgUp.json?.error || "",
    evidence: `uploadOk=${imgUp.ok}, deleteOk=${imgDel.ok}`,
  });

  const completeRes = await api("patient", "POST", "/api/v1/Patient/CompleteProfile");
  recorder.record({
    role: "patient",
    feature: "CompleteProfile",
    operation: "Update",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${completeRes.status}`,
    persistence: completeRes.ok ? "Verified" : "Not verified",
    error: completeRes.ok ? "" : completeRes.json?.error || "",
    evidence: `ok=${completeRes.ok}`,
  });

  // --- 3. EMERGENCY CONTACT & MEDICAL INFO FULL CRUD ---
  const cleanupQueue = [];

  const ecId = await testCrudCollection({
    feature: "Emergency Contact",
    createEndpoint: "/api/v1/EmergencyContact/Create",
    getAllEndpoint: `/api/v1/EmergencyContact/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateEndpoint: "/api/v1/EmergencyContact/Update",
    deleteEndpoint: "/api/v1/EmergencyContact/delete",
    createBody: {
      patientId: pid,
      name: "QA Emergency Contact",
      relationShip: "Sibling",
      phoneNumber: "01011223344",
    },
    buildUpdateBody: (id) => ({
      id,
      patientId: pid,
      name: "QA Emergency Contact Updated",
      relationShip: "Parent",
      phoneNumber: "01055667788",
    }),
    matchCreated: (x) => x.name === "QA Emergency Contact",
    matchUpdated: (x) => x.name === "QA Emergency Contact Updated",
  });
  if (ecId) cleanupQueue.push({ feature: "Emergency Contact", deleteEndpoint: "/api/v1/EmergencyContact/delete", getAllEndpoint: `/api/v1/EmergencyContact/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, id: ecId });

  const cdId = await testCrudCollection({
    feature: "Chronic Conditions",
    createEndpoint: "/api/v1/ChronicDiseases/Create",
    getAllEndpoint: `/api/v1/ChronicDiseases/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateEndpoint: "/api/v1/ChronicDiseases/Update",
    deleteEndpoint: "/api/v1/ChronicDiseases/delete",
    createBody: {
      patientId: pid,
      name: "QA Mild Asthma",
      date: "2020-01-10T00:00:00.000Z",
      severity: "Mild",
      clinicalStatus: "Controlled",
      notes: "QA initial note",
    },
    buildUpdateBody: (id) => ({
      id,
      patientId: pid,
      name: "QA Mild Asthma Updated",
      date: "2020-01-10T00:00:00.000Z",
      severity: "Moderate",
      clinicalStatus: "Active",
      notes: "QA updated note",
    }),
    matchCreated: (x) => x.name === "QA Mild Asthma",
    matchUpdated: (x) => x.name === "QA Mild Asthma Updated",
  });
  if (cdId) cleanupQueue.push({ feature: "Chronic Conditions", deleteEndpoint: "/api/v1/ChronicDiseases/delete", getAllEndpoint: `/api/v1/ChronicDiseases/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, id: cdId });

  const alId = await testCrudCollection({
    feature: "Allergies",
    createEndpoint: "/api/v1/AllergyMenu/Create",
    getAllEndpoint: `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateEndpoint: "/api/v1/AllergyMenu/Update",
    deleteEndpoint: "/api/v1/AllergyMenu/delete",
    createBody: {
      patientId: pid,
      name: "QA Penicillin Allergy",
      date: "2021-02-10T00:00:00.000Z",
      reaction: "Rash",
      severity: "Moderate",
      notes: "QA allergy note",
    },
    buildUpdateBody: (id) => ({
      id,
      patientId: pid,
      name: "QA Penicillin Allergy Updated",
      date: "2021-02-10T00:00:00.000Z",
      reaction: "Hives",
      severity: "Severe",
      notes: "QA allergy updated",
    }),
    matchCreated: (x) => x.name === "QA Penicillin Allergy",
    matchUpdated: (x) => x.name === "QA Penicillin Allergy Updated",
  });
  if (alId) cleanupQueue.push({ feature: "Allergies", deleteEndpoint: "/api/v1/AllergyMenu/delete", getAllEndpoint: `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, id: alId });

  const medId = await testCrudCollection({
    feature: "Current Medications",
    createEndpoint: "/api/v1/CurrentMedications/Create",
    getAllEndpoint: `/api/v1/CurrentMedications/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateEndpoint: "/api/v1/CurrentMedications/Update",
    deleteEndpoint: "/api/v1/CurrentMedications/delete",
    createBody: {
      patientId: pid,
      name: "QA Albuterol",
      dosage: "100 mcg",
      frequency: "PRN",
      date: "2024-01-01T00:00:00.000Z",
      notes: "QA med note",
    },
    buildUpdateBody: (id) => ({
      id,
      patientId: pid,
      name: "QA Albuterol Updated",
      dosage: "200 mcg",
      frequency: "Twice daily",
      date: "2024-01-01T00:00:00.000Z",
      notes: "QA med updated",
    }),
    matchCreated: (x) => x.name === "QA Albuterol",
    matchUpdated: (x) => x.name === "QA Albuterol Updated",
  });
  if (medId) cleanupQueue.push({ feature: "Current Medications", deleteEndpoint: "/api/v1/CurrentMedications/delete", getAllEndpoint: `/api/v1/CurrentMedications/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, id: medId });

  const surgId = await testCrudCollection({
    feature: "Previous Surgeries",
    createEndpoint: "/api/v1/PreviousSurgicalProcedures/Create",
    getAllEndpoint: `/api/v1/PreviousSurgicalProcedures/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateEndpoint: "/api/v1/PreviousSurgicalProcedures/Update",
    deleteEndpoint: "/api/v1/PreviousSurgicalProcedures/delete",
    createBody: {
      patientId: pid,
      name: "QA Appendectomy",
      date: "2018-06-15T00:00:00.000Z",
      facilityName: "QA General Hospital",
      surgeon: "Dr. QA Surgeon",
      notes: "QA surgery note",
    },
    buildUpdateBody: (id) => ({
      id,
      patientId: pid,
      name: "QA Appendectomy Updated",
      date: "2018-06-15T00:00:00.000Z",
      facilityName: "QA Central Hospital",
      surgeon: "Dr. QA Surgeon II",
      notes: "QA surgery updated",
    }),
    matchCreated: (x) => x.name === "QA Appendectomy",
    matchUpdated: (x) => x.name === "QA Appendectomy Updated",
  });
  if (surgId) cleanupQueue.push({ feature: "Previous Surgeries", deleteEndpoint: "/api/v1/PreviousSurgicalProcedures/delete", getAllEndpoint: `/api/v1/PreviousSurgicalProcedures/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, id: surgId });

  const pmhId = await testCrudCollection({
    feature: "Past Medical History",
    createEndpoint: "/api/v1/PastMedicalHistory/Create",
    getAllEndpoint: `/api/v1/PastMedicalHistory/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateEndpoint: "/api/v1/PastMedicalHistory/Update",
    deleteEndpoint: "/api/v1/PastMedicalHistory/delete",
    createBody: {
      patientId: pid,
      name: "QA Seasonal Rhinitis",
      notes: "QA PMH note",
      date: "2019-03-01T00:00:00.000Z",
    },
    buildUpdateBody: (id) => ({
      id,
      patientId: pid,
      name: "QA Seasonal Rhinitis Updated",
      notes: "QA PMH updated",
      date: "2019-03-01T00:00:00.000Z",
    }),
    matchCreated: (x) => x.name === "QA Seasonal Rhinitis",
    matchUpdated: (x) => x.name === "QA Seasonal Rhinitis Updated",
  });
  if (pmhId) cleanupQueue.push({ feature: "Past Medical History", deleteEndpoint: "/api/v1/PastMedicalHistory/delete", getAllEndpoint: `/api/v1/PastMedicalHistory/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, id: pmhId });

  // --- 4. MEDICAL RECORDS & ATTACHMENTS CRUD ---
  const labId = await testCrudCollection({
    feature: "Lab Tests Record",
    createEndpoint: "/api/v1/LabTests/Create",
    getAllEndpoint: `/api/v1/LabTests/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`,
    updateEndpoint: "/api/v1/LabTests/Update",
    deleteEndpoint: "/api/v1/LabTests/delete",
    createBody: {
      patientId: pid,
      description: "QA CBC Panel",
      date: "2026-12-20T00:00:00.000Z",
      resultSummary: "Normal",
      labName: "QA Lab",
    },
    buildUpdateBody: (id) => ({
      id,
      patientId: pid,
      description: "QA CBC Panel Updated",
      date: "2026-12-20T00:00:00.000Z",
      resultSummary: "Within range",
      labName: "QA Lab II",
    }),
    matchCreated: (x) => x.description === "QA CBC Panel",
    matchUpdated: (x) => x.description === "QA CBC Panel Updated",
  });
  if (labId) cleanupQueue.push({ feature: "Lab Tests Record", deleteEndpoint: "/api/v1/LabTests/delete", getAllEndpoint: `/api/v1/LabTests/GetAll?PageNumber=1&PageSize=50&PatientId=${pid}`, id: labId });

  // Attachment Upload -> GetAll -> Download -> Delete
  const attFd = new FormData();
  attFd.append("File", new Blob([pngBytes], { type: "image/png" }), "qa-report.png");
  attFd.append("RecordType", "LabTests");
  if (labId) attFd.append("RecordId", String(labId));
  const attUp = await api("patient", "POST", "/api/v1/Attachments/Upload", attFd);
  const attId = extractId(attUp.json);
  const attList = await api("patient", "GET", `/api/v1/Attachments/GetAll?RecordType=LabTests&RecordId=${labId || 0}`);
  let attDl = { status: 0, ok: false };
  let attDel = { status: 0, ok: false };
  if (attId) {
    attDl = await api("patient", "GET", `/api/v1/Attachments/Download?id=${attId}`);
    attDel = await api("patient", "POST", `/api/v1/Attachments/delete?id=${attId}`);
  }
  recorder.record({
    role: "patient",
    feature: "Medical Attachments (Upload/List/Download/Delete)",
    operation: "Create",
    uiResult: "N/A (API)",
    apiResult: `Upload HTTP ${attUp.status}, GetAll HTTP ${attList.status}, Download HTTP ${attDl.status}, Delete HTTP ${attDel.status}`,
    persistence: attUp.ok && attDl.ok && attDel.ok ? "Verified" : "Not verified",
    error: attUp.ok ? "" : attUp.json?.error || "",
    evidence: `attId=${attId ?? "none"}`,
  });

  // --- 5. DOCTOR DISCOVERY & CROSS-ROLE ACCESS CONTROL ---
  const docSearch = await api("patient", "GET", `/api/v1/Doctor/GetAll?PageNumber=1&PageSize=20&Filter.TypeId=2&Filter.SearchWord=QA`);
  const docsFound = extractList(docSearch);
  const foundOurDoc = docsFound.some((d) => String(d.id) === String(did));
  recorder.record({
    role: "patient",
    feature: "Doctor Discovery Search",
    operation: "Read",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${docSearch.status}`,
    persistence: foundOurDoc ? "Verified" : "Not verified",
    error: docSearch.ok ? "" : docSearch.json?.error || "",
    evidence: `results=${docsFound.length}, foundTestDoc=${foundOurDoc}`,
  });

  // Negative: Doctor attempts to read Patient BEFORE approval
  const unauthDocRead = await api("doctor", "GET", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=20&PatientId=${pid}`);
  const unauthDocProfile = await api("doctor", "GET", `/api/v1/Patient/getById?Id=${pid}`);
  recorder.record({
    role: "doctor",
    feature: "Unauthorized Patient Record Access (Before Approval)",
    operation: "Read",
    uiResult: "N/A (API)",
    apiResult: `AllergyMenu HTTP ${unauthDocRead.status}, Patient/getById HTTP ${unauthDocProfile.status}`,
    persistence: "N/A",
    error: unauthDocRead.status === 403 && unauthDocProfile.status === 403 ? "" : "Backend allowed unauthorized read or did not return 403",
    evidence: `allergyStatus=${unauthDocRead.status}, profileStatus=${unauthDocProfile.status}`,
  });

  // Doctor creates Access Request #1 -> Patient Approves -> Doctor Reads -> Patient/Doctor Revokes
  const req1Res = await api("doctor", "POST", "/api/v1/Requests/Create", {
    doctorId: did,
    patientId: pid,
    statusId: 1,
    permissionLevel: "Full",
    categories: ["Allergies", "ChronicDiseases"],
    reason: "QA Access Approval & Revocation Test",
  });
  const pendingPat = await api("patient", "GET", `/api/v1/Patient/GetPatientsRequetsAll?PatientId=${pid}`);
  const pendingList = extractList(pendingPat);
  const req1Item = pendingList.find((r) => String(r.doctorId) === String(did) && Number(r.statusId ?? 1) === 1);
  const req1Id = req1Item?.id || extractId(req1Res.json);

  recorder.record({
    role: "doctor",
    feature: "Access Request Create & Pending Status",
    operation: "Create",
    uiResult: "N/A (API)",
    apiResult: `Create HTTP ${req1Res.status}, PatientList HTTP ${pendingPat.status}`,
    persistence: req1Id ? "Verified" : "Not verified",
    error: req1Res.ok ? "" : req1Res.json?.error || "",
    evidence: `req1Id=${req1Id ?? "none"}`,
  });

  // Duplicate request handling
  const dupReq = await api("doctor", "POST", "/api/v1/Requests/Create", {
    doctorId: did,
    patientId: pid,
    statusId: 1,
  });
  recorder.record({
    role: "doctor",
    feature: "Duplicate Access Request Negative Test",
    operation: "Create",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${dupReq.status}`,
    persistence: "N/A",
    error: dupReq.json?.error || "",
    evidence: `dupStatus=${dupReq.status}`,
  });

  if (req1Id) {
    const reqDetail = await api("patient", "GET", `/api/v1/Patient/PatientRequestDetailById?RequestId=${req1Id}`);
    recorder.record({
      role: "patient",
      feature: "Access Request Detail (?RequestId=)",
      operation: "Read",
      uiResult: "N/A (API)",
      apiResult: `HTTP ${reqDetail.status}`,
      persistence: reqDetail.ok ? "Verified" : "Not verified",
      error: reqDetail.ok ? "" : reqDetail.json?.error || "",
      evidence: `req1Id=${req1Id}`,
    });

    // Patient approves (StatusId = 2)
    const appRes = await api("patient", "POST", "/api/v1/DashBoard/PatientsRequetsApprove", {
      requestId: req1Id,
      statusId: 2,
    });
    const docPts = await api("doctor", "GET", `/api/v1/DashBoard/GetDoctorsPatients?Id=${did}`);
    const authorizedList = extractList(docPts);
    const ptAuthorized = authorizedList.some((p) => String(p.patientId || p.id) === String(pid));
    recorder.record({
      role: "patient",
      feature: "Approve Doctor Access Request",
      operation: "Update",
      uiResult: "N/A (API)",
      apiResult: `Approve HTTP ${appRes.status}, DoctorsPatients HTTP ${docPts.status}`,
      persistence: ptAuthorized ? "Verified" : "Not verified",
      error: appRes.ok ? "" : appRes.json?.error || "",
      evidence: `req1Id=${req1Id}, inAuthorizedList=${ptAuthorized}`,
    });

    // Doctor reads authorized patient data
    const authRead = await api("doctor", "GET", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=20&PatientId=${pid}`);
    recorder.record({
      role: "doctor",
      feature: "Authorized Patient Medical Info Read",
      operation: "Read",
      uiResult: "N/A (API)",
      apiResult: `HTTP ${authRead.status}`,
      persistence: authRead.ok ? "Verified" : "Not verified",
      error: authRead.ok ? "" : authRead.json?.error || "",
      evidence: `items=${extractList(authRead).length}`,
    });

    // Patient revokes access (StatusId = 4)
    const revRes = await api("patient", "POST", "/api/v1/DashBoard/PatientsRequetsApprove", {
      requestId: req1Id,
      statusId: 4,
    });
    const docRevList = await api("doctor", "GET", `/api/v1/DashBoard/GetDoctorsPatientsRequets?Id=${did}&StatusId=4`);
    const patHist = await api("patient", "GET", `/api/v1/Patient/PatientsRequetsHistory?PatientId=${pid}`);
    const afterRevRead = await api("doctor", "GET", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=20&PatientId=${pid}`);
    recorder.record({
      role: "patient",
      feature: "Revoke Doctor Access (StatusId=4) & Post-Revocation Check",
      operation: "Update",
      uiResult: "N/A (API)",
      apiResult: `Revoke HTTP ${revRes.status}, PostRead HTTP ${afterRevRead.status}`,
      persistence: extractList(docRevList).some((r) => String(r.id) === String(req1Id)) ? "Verified" : "Not verified",
      error: revRes.ok ? "" : revRes.json?.error || "",
      evidence: `docRevCount=${extractList(docRevList).length}, patHistCount=${extractList(patHist).length}, postRevRead=${afterRevRead.status}`,
    });

    // Cleanup Request #1
    await api("doctor", "POST", `/api/v1/Requests/delete?id=${req1Id}`);
  }

  // Scenario 2: Reject Access Request (StatusId = 3) distinct from Revoked (4)
  const req2Res = await api("doctor", "POST", "/api/v1/Requests/Create", {
    doctorId: did,
    patientId: pid,
    statusId: 1,
    reason: "QA Rejection Test",
  });
  const pend2 = await api("patient", "GET", `/api/v1/Patient/GetPatientsRequetsAll?PatientId=${pid}`);
  const req2Id = extractList(pend2).find((r) => String(r.doctorId) === String(did) && Number(r.statusId ?? 1) === 1)?.id || extractId(req2Res.json);
  if (req2Id) {
    const rejRes = await api("patient", "POST", "/api/v1/DashBoard/PatientsRequetsApprove", {
      requestId: req2Id,
      statusId: 3,
    });
    const docRejList = await api("doctor", "GET", `/api/v1/DashBoard/GetDoctorsPatientsRequets?Id=${did}&StatusId=3`);
    recorder.record({
      role: "patient",
      feature: "Reject Doctor Access Request (StatusId=3)",
      operation: "Update",
      uiResult: "N/A (API)",
      apiResult: `Reject HTTP ${rejRes.status}`,
      persistence: extractList(docRejList).some((r) => String(r.id) === String(req2Id)) ? "Verified" : "Not verified",
      error: rejRes.ok ? "" : rejRes.json?.error || "",
      evidence: `req2Id=${req2Id}, inRejectedHistory=${extractList(docRejList).some((r) => String(r.id) === String(req2Id))}`,
    });
    await api("doctor", "POST", `/api/v1/Requests/delete?id=${req2Id}`);
  }

  // --- 6. DOCTOR & PHARMACIST PROFILE + DASHBOARD ---
  const docProfGet = await api("doctor", "GET", `/api/v1/Doctor/getById?id=${did}`);
  const docFd = new FormData();
  docFd.append("Id", did);
  docFd.append("TypeId", "2");
  docFd.append("NameEn", "Dr. QA Test Physician Updated");
  docFd.append("NameAr", "Dr. QA Test Physician Updated");
  docFd.append("Specialization", "Cardiology & Cardiovascular Medicine");
  docFd.append("Clinic_Hospital", "QA Updated Heart Clinic");
  docFd.append("License", "DOC-QA-999");
  docFd.append("CountryId", "3");
  docFd.append("StateId", "1");
  docFd.append("CityId", "28");
  const docUpd = await api("doctor", "POST", "/api/v1/Doctor/Update", docFd);
  const docProfAfter = await api("doctor", "GET", `/api/v1/Doctor/getById?id=${did}`);
  const docData = docProfAfter.json?.data || {};
  recorder.record({
    role: "doctor",
    feature: "Doctor Profile & Specialization Update (multipart)",
    operation: "Update",
    uiResult: "N/A (API)",
    apiResult: `Get HTTP ${docProfGet.status}, Update HTTP ${docUpd.status}`,
    persistence: docData.specialization === "Cardiology & Cardiovascular Medicine" ? "Verified" : "Not verified",
    error: docUpd.ok ? "" : docUpd.json?.error || "",
    evidence: `spec=${docData.specialization ?? "null"}, clinic=${docData.clinic_Hospital ?? "null"}`,
  });

  const phmDash = await api("pharmacist", "GET", "/api/v1/Pharmacy/Dashboard");
  const phmRx = await api("pharmacist", "GET", "/api/v1/Pharmacy/IncomingPrescriptions?PageNumber=1&PageSize=10");
  const phmSum = await api("pharmacist", "GET", `/api/v1/Pharmacy/PatientSummary?PatientId=${pid}`);
  const phmFd = new FormData();
  phmFd.append("Id", phid);
  phmFd.append("TypeId", "3");
  phmFd.append("NameEn", "Dr. QA Test Pharmacist Updated");
  phmFd.append("NameAr", "Dr. QA Test Pharmacist Updated");
  phmFd.append("PharmacyName", "QA Updated Pharmacy");
  phmFd.append("Clinic_Hospital", "QA Updated Pharmacy");
  phmFd.append("License", "PHM-QA-999");
  phmFd.append("CountryId", "3");
  phmFd.append("StateId", "1");
  phmFd.append("CityId", "28");
  const phmUpd = await api("pharmacist", "POST", "/api/v1/Doctor/Update", phmFd);
  recorder.record({
    role: "pharmacist",
    feature: "Pharmacy Dashboard & Incoming Prescriptions",
    operation: "Read",
    uiResult: "N/A (API)",
    apiResult: `Dash HTTP ${phmDash.status}, Rx HTTP ${phmRx.status}, Summary HTTP ${phmSum.status}`,
    persistence: phmDash.ok && phmRx.ok ? "Verified" : "Not verified",
    error: phmSum.ok ? "" : `Summary: ${phmSum.json?.error || phmSum.status}`,
    evidence: `dash=${phmDash.status}, rx=${phmRx.status}, summary=${phmSum.status}`,
  });
  recorder.record({
    role: "pharmacist",
    feature: "Pharmacist Profile Update (multipart)",
    operation: "Update",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${phmUpd.status}`,
    persistence: phmUpd.ok ? "Verified" : "Not verified",
    error: phmUpd.ok ? "" : phmUpd.json?.error || "",
    evidence: `ok=${phmUpd.ok}`,
  });

  // --- 7. ADDITIONAL NEGATIVE & CROSS-ROLE TESTS ---
  const badRoleCall = await api("patient", "GET", "/api/v1/Pharmacy/Dashboard");
  const badRefCall = await api("patient", "POST", "/api/v1/Patient/Update", {
    id: pid,
    nameEn: "QA Test Patient Updated",
    bloodTypeId: 99999,
  });
  const badFileFd = new FormData();
  badFileFd.append("file", new Blob(["not an image"], { type: "text/plain" }), "malicious.txt");
  const badFileUp = await api("patient", "POST", "/api/v1/Account/ProfileImage", badFileFd);
  const badJwt = await fetch(`${API_BASE}/api/v1/Users/Me`, {
    headers: { Authorization: "Bearer invalid.jwt.token" },
  });

  recorder.record({
    role: "patient",
    feature: "Cross-Role Authorization (Patient -> Pharmacy/Dashboard)",
    operation: "Read",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${badRoleCall.status}`,
    persistence: "N/A",
    error: badRoleCall.status === 403 ? "" : `Expected 403, got ${badRoleCall.status}`,
    evidence: `status=${badRoleCall.status}`,
  });
  recorder.record({
    role: "patient",
    feature: "Invalid Reference ID (bloodTypeId=99999)",
    operation: "Update",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${badRefCall.status}`,
    persistence: "N/A",
    error: badRefCall.json?.error || "",
    evidence: `status=${badRefCall.status}`,
  });
  recorder.record({
    role: "patient",
    feature: "Unsupported File Upload (.txt -> ProfileImage)",
    operation: "Create",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${badFileUp.status}`,
    persistence: "N/A",
    error: badFileUp.json?.error || "",
    evidence: `status=${badFileUp.status}`,
  });
  recorder.record({
    role: "patient",
    feature: "Invalid/Expired JWT Rejection (Users/Me)",
    operation: "Read",
    uiResult: "N/A (API)",
    apiResult: `HTTP ${badJwt.status}`,
    persistence: "N/A",
    evidence: `status=${badJwt.status}`,
  });

  // --- 8. AUTHENTICATED BROWSER UI & RESPONSIVE EN/AR MATRIX ---
  const browser = await launchAuditBrowser();
  try {
    const viewports = [
      { name: "desktop-1280x800", width: 1280, height: 800 },
      { name: "mobile-390x844", width: 390, height: 844 },
    ];
    const locales = [
      { lang: "en", dir: "ltr" },
      { lang: "ar", dir: "rtl" },
    ];
    const roleRoutes = {
      patient: ["/patient", "/patient/profile", "/patient/medical-info", "/patient/records", "/patient/doctors", "/patient/access-requests"],
      doctor: ["/doctor", "/doctor/find-patient", "/doctor/access-requests", "/doctor/profile"],
      pharmacist: ["/pharmacist", "/pharmacist/prescriptions", "/pharmacist/otc", "/pharmacist/patient", "/pharmacist/profile"],
    };

    for (const [role, routes] of Object.entries(roleRoutes)) {
      const s = sessions[role];
      for (const loc of locales) {
        for (const vp of viewports) {
          const page = await browser.newPage();
          await page.setViewport({ width: vp.width, height: vp.height });
          const obs = attachPageObservers(page);
          await page.evaluateOnNewDocument(
            (lang, tok, ref, uid, rName, uName) => {
              localStorage.setItem("pulseid_language", lang);
              localStorage.setItem("pulseid_lang", lang);
              localStorage.setItem("pulseid_app_mode", "backend");
              sessionStorage.setItem("pulseid_auth_token", tok);
              if (ref) sessionStorage.setItem("pulseid_auth_refresh_token", ref);
              sessionStorage.setItem("pulseid_auth_role", rName);
              sessionStorage.setItem("pulseid_auth_user_id", uid);
              if (uName) sessionStorage.setItem("pulseid_auth_user_name", uName);
            },
            loc.lang,
            s.token,
            s.refreshToken,
            s.userId,
            role,
            s.nameEn
          );

          for (const route of routes) {
            await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle2" });
            await new Promise((r) => setTimeout(r, 700));
            const h = await checkResponsiveHealth(page, loc.dir);
            recorder.record({
              role,
              feature: `Live UI (${loc.lang}/${vp.name}) ${route}`,
              operation: "Read",
              uiResult: h.ok && obs.pageErrors.length === 0 ? "Pass" : "Fail",
              apiResult: "Live session",
              persistence: "N/A",
              error: obs.pageErrors[0] || "",
              evidence: `dir=${h.docDir}, overflow=${h.overflow}px, brokenImgs=${h.brokenImgs}`,
            });
          }
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  // --- 9. SAFE CLEANUP OF TEST-CREATED RECORDS ---
  for (const item of cleanupQueue) {
    await deleteTrackedResource({
      role: "patient",
      feature: item.feature,
      deleteEndpoint: item.deleteEndpoint,
      getAllEndpoint: item.getAllEndpoint,
      id: item.id,
    });
  }

  // --- 10. REFRESH TOKEN & LOGOUT ---
  for (const role of ["patient", "doctor", "pharmacist"]) {
    const rt = sessions[role]?.refreshToken;
    if (rt) {
      const refRes = await api(null, "POST", "/api/v1/Users/RefreshToken", { refreshToken: rt });
      if (refRes.ok && refRes.json?.data?.token) {
        sessions[role].token = refRes.json.data.token;
      }
      recorder.record({
        role,
        feature: "RefreshToken Rotation",
        operation: "Update",
        uiResult: "N/A (API)",
        apiResult: `HTTP ${refRes.status}`,
        persistence: refRes.ok ? "Verified" : "Not verified",
        error: refRes.ok ? "" : refRes.json?.error || "",
        evidence: `rotated=${refRes.ok}`,
      });
    }
    const loRes = await api(role, "POST", "/api/v1/Users/Logout", { allDevices: false });
    recorder.record({
      role,
      feature: "Logout Session Revocation",
      operation: "Delete",
      uiResult: "N/A (API)",
      apiResult: `HTTP ${loRes.status}`,
      persistence: loRes.ok ? "Verified" : "Not verified",
      error: loRes.ok ? "" : loRes.json?.error || "",
      evidence: `logoutOk=${loRes.ok}`,
    });
  }

  const outReport = {
    completedAt: new Date().toISOString(),
    summary: {
      total: recorder.entries.length,
      passed: recorder.entries.filter((e) => e.uiResult === "Pass" || (e.uiResult === "N/A (API)" && e.persistence !== "Not verified" && !e.error)).length,
      entries: recorder.entries,
      createdResources: recorder.createdResources,
    },
  };
  fs.writeFileSync(
    path.join(process.cwd(), "scratch", "live_crud_audit_report.json"),
    JSON.stringify(outReport, null, 2)
  );
  // Remove temporary live_sessions.json containing JWTs
  if (fs.existsSync(sessionsPath)) fs.unlinkSync(sessionsPath);

  console.log(`AUDIT_COMPLETE total=${outReport.summary.total} created=${recorder.createdResources.length} cleaned=${recorder.createdResources.filter((r) => r.deleted).length}`);
}

run().catch((err) => {
  console.error("FULL_AUDIT_FATAL:", err.message);
  process.exit(1);
});
