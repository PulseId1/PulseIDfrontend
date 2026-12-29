# PulseID — Cross-Role Live Workflows Verification (`Scenarios 1–7`)

**Date:** `2026-12-29`  
**Environment:** Live Cloud Run API (`pulseid-api-566271518532.europe-west1.run.app`) + Next.js `16.4.6` (`http://localhost:3000`)  
**Actors:**
- Patient: `qa-patient@example.test` *(local `.env.test`)* (`19c42d11-7d8a-4ea6-8f17-5a2b95343528`)
- Doctor: `qa-doctor@example.test` *(local `.env.test`)* (`52862850-66cc-4500-a73e-0609b02a1196`)
- Pharmacist: `qa-pharmacist@example.test` *(local `.env.test`)* (`8eda0575-1fc8-468e-9996-e0caf7bfb7c4`)

---

## Summary Table

| Scenario | Workflow | Result | Key Evidence |
| :--- | :--- | :---: | :--- |
| **Scenario 1** | Doctor requests access → Patient approves → Doctor views scoped records | **`PASS`** | Req `7` approved (`DashBoard/PatientsRequetsApprove` `200`); all 7 categories returned `200` (`alg=3, chr=3, med=2, pmh=2, srg=1, lab=2, rad=2`) |
| **Scenario 2** | Doctor adds authorized clinical record → Patient sees it → Pharmacist scoped view | **`PASS`** | Full-access req `10` → `Consultation` (`id=1`), `Diagnosis` (`id=3`), `Rx` (`6,7,8`) all `200`; Patient sees `dx=1, rx=3, con=1`; Pharmacist blocked from `LabTests` (`403`) |
| **Scenario 3** | Doctor Rx → Patient view → Pharmacist retrieves & dispenses → Status synced | **`PASS`** | `RX-6` Azithromycin (`statusId: 2` FULL), duplicate blocked (`409`), `RX-7` Vitamin D3 (`statusId: 4` PARTIAL), `RX-8` Atorvastatin (`statusId: 1` PENDING); Patient & Doctor saw `6:2,7:4,8:1` |
| **Scenario 4** | Allergy safety visibility across Doctor & Pharmacist | **`PASS`** | Patient `Penicillin` (`id=9`), `Dust Mites` (`id=10`), `Sulfa Drugs` (`id=13`) visible in Doctor chart & Pharmacist `PatientSummary` (`200`) |
| **Scenario 5** | Medical history & surgery cross-role continuity | **`PASS`** | `Childhood Asthma` (`id=6`), `Vitamin D Deficiency` (`id=7`), `Laparoscopic Appendectomy` (`id=7`) visible in Patient `/records` & Doctor chart (`200`) |
| **Scenario 6** | Patient OCR prescription → review/confirm → cross-role visibility | **`BLOCKED`** | Live `POST /api/v1/OCR/ScanPrescription` returned `HTTP 503` (upstream OCR service offline); frontend fail-closed guard (`FE-02`) prevents saving failed OCR |
| **Scenario 7** | Revoke Doctor access → immediate `403` → Re-grant for populated final state | **`PASS`** | Revoking req `7` (`statusId: 4`) caused immediate `403` (`"The patient revoked your access."`); active full-access req `10` re-granted afterward |

---

## Final Persisted Live State (Ready for Manual Inspection)

When signing into any of the three `.env.test` accounts, the following **clean, consistent synthetic data** is persisted live:
- **Active Consent Grants:**
  - Doctor (`requestId: 10`): **Approved (`statusId: 2`), `ReadWrite`, ALL categories (`""`)** incl. `Consultation`.
  - Pharmacist (`requestId: 8`): **Approved (`statusId: 2`), `ReadWrite`, `AllergyMenu,CurrentMedications,Prescription,OTC`**.
- **Patient Medical Information:**
  - Allergies (`3`): `Penicillin` (pre-existing), `Dust Mites` (pre-existing), `Sulfa Drugs` (`id=13`).
  - Chronic Diseases (`3`): `string` (pre-existing `id=7`), `Mild Hypertension` (pre-existing `id=8`), `Type 2 Diabetes Mellitus` (`id=11`).
  - Current Medications (`2`): `Metformin 500 mg` (`id=9`), `Lisinopril 10 mg` (`id=10`).
  - Surgeries (`1`): `Laparoscopic Appendectomy` (`id=7`).
- **Patient Medical Records:**
  - Past Medical History (`2`): `Childhood Asthma` (`id=6`), `Vitamin D Deficiency` (`id=7`).
  - Lab Tests (`1`): `HbA1c & Fasting Lipid Panel` (`id=9`) with attached synthetic PDF (`id=1`).
  - Radiology (`1`): `Chest X-Ray (PA View)` (`id=5`).
  - Diagnoses (`1`): `Acute Bacterial Sinusitis` (`id=3`, created by Doctor).
  - Consultations (`1`): Synthetic follow-up visit (`id=1`, created by Doctor).
  - Prescriptions (`3`): `RX-6` Azithromycin (`statusId: 2` Fully Dispensed), `RX-7` Vitamin D3 (`statusId: 4` Partially Dispensed), `RX-8` Atorvastatin (`statusId: 1` Pending).
  - OTC (`1`): `OTC-6` Paracetamol 500 mg (Dispensed by Pharmacist).
- **Cleanup Done:** Temporary 1x1 test avatar deleted (`Account/ProfileImage/delete` `200`); duplicate `Lab=10` & `Rad=6` deleted; temp allergy `id=14` & chronic `id=12` deleted during CRUD tests.
