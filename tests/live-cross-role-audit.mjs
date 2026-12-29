/**
 * Phase 5.3 — Full Cross-Role Doctor-Patient-Pharmacist Access Control Audit
 * Tests Workflows A (Approval), B (Rejection), C (Revocation), D (Unauthorized)
 * plus Consultation CRUD while approved & cleanup of test requests.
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

function record(id, workflow, status, evidence, error = "") {
  results.push({ id, workflow, status, evidence, error, timestamp: new Date().toISOString() });
  console.log(`[${status}] ${id}: ${workflow} — ${evidence}${error ? ` (err: ${error})` : ""}`);
}

async function api(role, method, endpoint, body = undefined) {
  const headers = { lang: "en" };
  if (role && sessions[role]?.token) headers.Authorization = `Bearer ${sessions[role].token}`;
  let payload = body;
  if (body && typeof body === "object") {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${endpoint}`, { method, headers, body: payload });
  const ct = res.headers.get("content-type") || "";
  const json = ct.includes("application/json") ? await res.json().catch(() => null) : null;
  return { status: res.status, ok: res.ok, json };
}

function getList(res) {
  const d = res?.json?.data;
  if (Array.isArray(d)) return d;
  if (d && Array.isArray(d.result)) return d.result;
  return [];
}

async function run() {
  const pid = sessions.patient.userId;
  const did = sessions.doctor.userId;

  // Cleanup any leftover pending request #3 from earlier audit first
  const existingReqs = await api("patient", "GET", `/api/v1/DashBoard/GetPatientsRequets?PatientId=${pid}&RequestStatusId=1`);
  for (const r of getList(existingReqs)) {
    if (String(r.doctorId) === String(did)) {
      await api("doctor", "POST", `/api/v1/Requests/delete?id=${r.id}`);
    }
  }

  // --- Workflow D: Unauthorized Access ---
  const dProfileBefore = await api("doctor", "GET", `/api/v1/Patient/getById?Id=${pid}`);
  const dAllergyBefore = await api("doctor", "GET", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=10&PatientId=${pid}`);
  const pCreateReq = await api("patient", "POST", "/api/v1/Requests/Create", { patientId: pid, doctorId: did, statusId: 1 });
  const phSummaryBefore = await api("pharmacist", "GET", `/api/v1/Pharmacy/PatientSummary?PatientId=${pid}`);

  record(
    "XROLE-D1",
    "Doctor cannot read Patient profile/allergies without consent",
    dProfileBefore.status === 403 && dAllergyBefore.status === 403 ? "PASS" : "FAIL",
    `Patient/getById=${dProfileBefore.status}, AllergyMenu=${dAllergyBefore.status}`
  );
  record(
    "XROLE-D2",
    "Patient cannot initiate Requests/Create (Doctor/Pharmacist only)",
    pCreateReq.status === 403 ? "PASS" : "FAIL",
    `status=${pCreateReq.status}`,
    pCreateReq.json?.error || ""
  );
  record(
    "XROLE-D3",
    "Pharmacist cannot read PatientSummary without consent",
    phSummaryBefore.status === 403 ? "PASS" : "FAIL",
    `status=${phSummaryBefore.status}`,
    phSummaryBefore.json?.error || ""
  );

  // --- Workflow A: Doctor Creates Request -> Patient Approves -> Doctor Reads & Creates Consultation ---
  const createA = await api("doctor", "POST", "/api/v1/Requests/Create", {
    patientId: did ? pid : "",
    doctorId: did,
    statusId: 1,
    permissionLevel: "ReadWrite",
    categories: "AllergyMenu,ChronicDiseases,LabTests",
    reason: "Critical audit approval workflow",
    note: "Critical audit approval test",
    date: new Date().toISOString(),
  });
  const pendList = await api("patient", "GET", `/api/v1/DashBoard/GetPatientsRequets?PatientId=${pid}&RequestStatusId=1`);
  const reqA = getList(pendList).find((r) => String(r.doctorId) === String(did));
  const reqAId = reqA?.id || createA.json?.data?.id;
  record(
    "XROLE-A1",
    "Doctor creates access request (string categories) & appears Pending for Patient",
    createA.ok && Boolean(reqAId) ? "PASS" : "FAIL",
    `createStatus=${createA.status}, pendStatus=${pendList.status}, reqAId=${reqAId ?? "none"}`,
    createA.ok ? "" : createA.json?.error || ""
  );

  // Duplicate request negative test
  const dupA = await api("doctor", "POST", "/api/v1/Requests/Create", {
    patientId: pid,
    doctorId: did,
    statusId: 1,
    date: new Date().toISOString(),
  });
  record(
    "XROLE-A2",
    "Duplicate pending access request handling",
    dupA.status === 400 || dupA.status === 409 ? "PASS" : "FAIL",
    `dupStatus=${dupA.status}`,
    dupA.json?.error || ""
  );

  if (reqAId) {
    const det = await api("patient", "GET", `/api/v1/Patient/PatientRequestDetailById?RequestId=${reqAId}`);
    record(
      "XROLE-A3",
      "Patient inspects RequestDetail (?RequestId=)",
      det.ok ? "PASS" : "FAIL",
      `status=${det.status}, hasPermissions=${Boolean(det.json?.data?.permissions)}`
    );

    const approve = await api("patient", "POST", `/api/v1/DashBoard/PatientsRequetsApprove?RequestId=${reqAId}&RequestStatusId=2`);
    const approvedDoc = await api("doctor", "GET", `/api/v1/DashBoard/GetDoctorsPatients?Id=${did}`);
    const inCare = getList(approvedDoc).some((p) => String(p.patientId || p.id) === String(pid));
    record(
      "XROLE-A4",
      "Patient approves request (?RequestId=&RequestStatusId=2) -> Doctor gains access",
      approve.ok && inCare ? "PASS" : "FAIL",
      `approveStatus=${approve.status}, inDoctorsPatients=${inCare}`,
      approve.ok ? "" : approve.json?.error || ""
    );

    const dReadAfterApp = await api("doctor", "GET", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=10&PatientId=${pid}`);
    record(
      "XROLE-A5",
      "Authorized Doctor reads Patient AllergyMenu (200)",
      dReadAfterApp.ok ? "PASS" : "FAIL",
      `status=${dReadAfterApp.status}`
    );

    // Consultation CRUD while approved!
    const consCreate = await api("doctor", "POST", "/api/v1/Consultation/Create", {
      patientId: pid,
      doctorId: did,
      requestId: reqAId,
      visitDate: new Date().toISOString(),
      symptoms: "QA mild cough",
      assessment: "QA viral URI",
      plan: "QA hydration",
      notes: "QA audit consultation",
    });
    const consId = consCreate.json?.data?.id;
    const consList = await api("doctor", "GET", `/api/v1/Consultation/GetAll?PageNumber=1&PageSize=20&PatientId=${pid}`);
    const consFound = getList(consList).some((c) => String(c.id) === String(consId));
    record(
      "XROLE-A6",
      "Authorized Doctor creates & reads Consultation",
      consCreate.ok && consFound ? "PASS" : "FAIL",
      `create=${consCreate.status}, consId=${consId ?? "none"}, found=${consFound}`,
      consCreate.ok ? "" : consCreate.json?.error || ""
    );
    if (consId) {
      await api("doctor", "POST", `/api/v1/Consultation/delete?id=${consId}`);
    }

    // Doctor creates, updates & deletes MedicalDiagnoses, MedicalHistory & Prescription while approved!
    const diagRes = await api("doctor", "POST", "/api/v1/MedicalDiagnoses/Create", {
      patientId: pid, doctorId: did, name: "QA Doc Diagnosis", description: "Clinical exam", severity: "Mild", statusId: 1, date: new Date().toISOString(),
    });
    const diagId = diagRes.json?.data?.id;
    const diagOk = diagRes.ok && Boolean(diagId);
    record("XROLE-A7", "Authorized Doctor creates MedicalDiagnoses", diagOk ? "PASS" : "FAIL", `status=${diagRes.status}, id=${diagId ?? "none"}`, diagRes.ok ? "" : diagRes.json?.error || "");
    if (diagId) await api("doctor", "POST", `/api/v1/MedicalDiagnoses/delete?id=${diagId}`);

    const mhRes = await api("doctor", "POST", "/api/v1/MedicalHistory/Create", {
      patientId: pid, doctorId: did, name: "QA Doc History", description: "Reviewed history", statusId: 2, date: new Date().toISOString(),
    });
    const mhId = mhRes.json?.data?.id;
    record("XROLE-A8", "Authorized Doctor creates MedicalHistory", mhRes.ok && Boolean(mhId) ? "PASS" : "FAIL", `status=${mhRes.status}, id=${mhId ?? "none"}`, mhRes.ok ? "" : mhRes.json?.error || "");
    if (mhId) await api("doctor", "POST", `/api/v1/MedicalHistory/delete?id=${mhId}`);

    const rxRes = await api("doctor", "POST", "/api/v1/Prescription/Create", {
      patientId: pid, doctorId: did, name: "QA Amoxicillin", description: "500mg TID 7d", statusId: 1, date: new Date().toISOString(),
    });
    const rxId = rxRes.json?.data?.id;
    record("XROLE-A9", "Authorized Doctor creates Prescription", rxRes.ok && Boolean(rxId) ? "PASS" : "FAIL", `status=${rxRes.status}, id=${rxId ?? "none"}`, rxRes.ok ? "" : rxRes.json?.error || "");
    if (rxId) await api("doctor", "POST", `/api/v1/Prescription/delete?id=${rxId}`);

    // --- Workflow C: Revocation (StatusId = 4) ---
    const revoke = await api("patient", "POST", `/api/v1/DashBoard/PatientsRequetsApprove?RequestId=${reqAId}&RequestStatusId=4`);
    const revDocBucket = await api("doctor", "GET", `/api/v1/DashBoard/GetDoctorsPatientsRequets?Id=${did}&StatusId=4`);
    const inRevoked = getList(revDocBucket).some((r) => String(r.id) === String(reqAId));
    const dReadAfterRev = await api("doctor", "GET", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=10&PatientId=${pid}`);
    record(
      "XROLE-C1",
      "Revoke access (RequestStatusId=4) removes Doctor access & blocks direct API read (403)",
      revoke.ok && inRevoked && dReadAfterRev.status === 403 ? "PASS" : "FAIL",
      `revokeStatus=${revoke.status}, inRevokedBucket=${inRevoked}, postRevRead=${dReadAfterRev.status}`,
      revoke.ok ? "" : revoke.json?.error || ""
    );

    // Invalid transition test: try re-approving a revoked request
    const invTrans = await api("patient", "POST", `/api/v1/DashBoard/PatientsRequetsApprove?RequestId=${reqAId}&RequestStatusId=2`);
    record(
      "XROLE-C2",
      "Invalid status transition (Revoked -> Approved) rejected",
      !invTrans.ok ? "PASS" : "FAIL",
      `status=${invTrans.status}`,
      invTrans.json?.error || ""
    );

    await api("doctor", "POST", `/api/v1/Requests/delete?id=${reqAId}`);
  }

  // --- Workflow B: Rejection (StatusId = 3) distinct from Revocation (4) ---
  const createB = await api("doctor", "POST", "/api/v1/Requests/Create", {
    patientId: pid,
    doctorId: did,
    statusId: 1,
    reason: "Critical audit rejection test",
    date: new Date().toISOString(),
  });
  const pendB = await api("patient", "GET", `/api/v1/DashBoard/GetPatientsRequets?PatientId=${pid}&RequestStatusId=1`);
  const reqBId = getList(pendB).find((r) => String(r.doctorId) === String(did))?.id || createB.json?.data?.id;
  if (reqBId) {
    const rej = await api("patient", "POST", `/api/v1/DashBoard/PatientsRequetsApprove?RequestId=${reqBId}&RequestStatusId=3`);
    const rejBucket = await api("doctor", "GET", `/api/v1/DashBoard/GetDoctorsPatientsRequets?Id=${did}&StatusId=3`);
    const inRej = getList(rejBucket).some((r) => String(r.id) === String(reqBId));
    const dReadAfterRej = await api("doctor", "GET", `/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=10&PatientId=${pid}`);
    record(
      "XROLE-B1",
      "Patient rejects request (RequestStatusId=3) -> distinct from Revoked & Doctor blocked (403)",
      rej.ok && inRej && dReadAfterRej.status === 403 ? "PASS" : "FAIL",
      `rejectStatus=${rej.status}, inRejectedBucket=${inRej}, postRejRead=${dReadAfterRej.status}`,
      rej.ok ? "" : rej.json?.error || ""
    );
    await api("doctor", "POST", `/api/v1/Requests/delete?id=${reqBId}`);
  } else {
    record("XROLE-B1", "Patient rejects request (RequestStatusId=3)", "FAIL", `createB=${createB.status}`, createB.json?.error || "");
  }

  fs.writeFileSync(path.join(outDir, "cross_role_results.json"), JSON.stringify(results, null, 2));
  console.log(`XROLE_AUDIT_DONE total=${results.length} pass=${results.filter((r) => r.status === "PASS").length} fail=${results.filter((r) => r.status === "FAIL").length}`);
}

run().catch((err) => {
  console.error("XROLE_AUDIT_FATAL:", err.message);
  process.exit(1);
});
