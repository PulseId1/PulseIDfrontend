# PulseID Database Test-Data Seeding Guide & Execution Report

**Date:** 2026-11-28  
**Seed Engine:** API-driven idempotent seeder ([seed-test-data.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/scripts/seed-test-data.mjs)) + manifest ([seed-manifest.json](file:///e:/Technology/GitHub%20REPOS/PulseID/scripts/seed-manifest.json))  
**Target API:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Clincs Plus API V1`)

---

## 1. Environment & Database Architecture Discovery

Inspection of this workspace confirmed:
- This repository contains **only the Next.js frontend** (`src/`, `docs/`, `scripts/`). **No local backend source code repository, Entity Framework Core migrations, SQL schema files, or SQL Server connection string/credentials exist anywhere in the workspace** (`.env.local` contains only `NEXT_PUBLIC_API_BASE_URL`).
- Live runtime probes against `https://pulseid-api-566271518532.europe-west1.run.app` confirmed the backend database engine is **Microsoft SQL Server** with **ASP.NET Core Identity** (evidenced by live `TCP Provider, error: 35` errors and `88`-character Identity password hashes returned from `Registration/Registration`).
- Direct SQL `INSERT` into `AspNetUsers` without ASP.NET Identity PBKDF2 password hashing is unsafe and unsupported without backend code; therefore, the clean, framework-native seeding strategy is **idempotent API-based seeding via `Registration/Registration` (Identity hashing) + `Users/Login` (JWT) + REST `Create` / `PatientsRequetsApprove` endpoints**.

---

## 2. Seed Dataset Design ([seed-manifest.json](file:///e:/Technology/GitHub%20REPOS/PulseID/scripts/seed-manifest.json))

All seeded entities are 100% synthetic (no real patient PII), culturally authentic Egyptian healthcare records, and mapped field-for-field to the `30` Swagger v2 DTO schemas:

1. **Geographic & Reference Lookups (`31` records):**
   - **Countries (`2`):** Egypt (`مصر` / `Egypt`), Saudi Arabia (`السعودية` / `Saudi Arabia`)
   - **States / Governorates (`5`):** Cairo, Giza, Alexandria, Dakahlia, Sharqia (Arabic & English names)
   - **Cities (`8`):** Nasr City, Maadi, Heliopolis, Dokki, 6th of October, Smouha, Mansoura, Zagazig (`stateId` linked)
   - **Blood Types (`8`):** Complete ABO + Rh matrix (`O+`, `O-`, `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`)
   - **Request Status Types (`3`):** `Pending`, `Approved`, `Rejected`
   - **Places Types (`5`):** `Hospital`, `Specialist Clinic`, `Diagnostic Laboratory`, `Radiology Center`, `Clinical Pharmacy`
2. **Healthcare Facilities (`4` `Places` records):**
   - Dar Al Fouad Medical Center (Giza), Al Borg Diagnostics - Maadi (Cairo), Cairo Scan Radiology - Heliopolis (Cairo), Al-Shifa Clinical Pharmacy (Cairo) — FK-linked to `countryId`, `stateId`, `cityId`, and `typeId`.
3. **Multi-Role Accounts (`7` Users):**
   - **Patients (`3`, `typeId=1`):** `Karim Abdelrahman Mansour` (`pat-karim`), `Salma Ibrahim El-Masry` (`pat-salma`), `Youssef Tarek El-Shenawy` (`pat-youssef`)
   - **Doctors (`2`, `typeId=2`):** `Dr. Sherif Gamal Mansour` (`doc-sherif`), `Dr. Laila Mostafa El-Naggar` (`doc-laila`)
   - **Pharmacists (`2`, `typeId=3`):** `Dr. Nadia Adel El-Sayed` (`phm-nadia`), `Dr. Tarek Hassan Bayoumi` (`phm-tarek`)
   - Password source: `PULSEID_SEED_PASSWORD` environment variable (never printed to stdout/logs or committed to git).
4. **Patient Clinical Profiles (`22` records across 6 tables):**
   - Allergies (`AllergyMenu`), chronic conditions (`ChronicDiseases`), active medications (`CurrentMedications`), emergency contacts (`EmergencyContact` using exact schema key `relationShip`), resolved past history (`PastMedicalHistory` using `userId`), and surgeries (`PreviousSurgicalProcedures`).
5. **Cross-Role Clinical Workflows (`12` records across 7 tables):**
   - Doctor–Patient Access Requests (`Requests` covering `Approved`, `Pending`, and `Rejected` + `DashBoard/PatientsRequetsApprove`), `LabTests` (with `labDoctorName`), `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription` (`Pending Dispensing` & `Completed`), and pharmacist `OTC` dispensing records honoring Patient allergies.

---

## 3. Safe Execution Modes & Guardrails ([seed-test-data.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/scripts/seed-test-data.mjs))

The script uses Node.js built-in `fetch` (`0` extra npm dependencies) and enforces three strict modes plus pre-write safety checks:

```bash
# 1. Read-only live backend inspection & login/schema health probe (ZERO writes)
node scripts/seed-test-data.mjs --check

# 2. Simulate full dependency-ordered seed DAG & inspect redacted payloads (ZERO writes)
node scripts/seed-test-data.mjs --dry-run

# 3. Execute idempotent seed against verified backend (once Users/Login + SQL Server are healthy)
PULSEID_SEED_PASSWORD="YourStrongSeedPassword!" \
node scripts/seed-test-data.mjs --seed --confirm-target="http://localhost:5000"

# Targeting Cloud Run test environment requires explicit --confirm-target + --allow-nonlocal:
PULSEID_SEED_PASSWORD="YourStrongSeedPassword!" \
node scripts/seed-test-data.mjs --seed \
  --confirm-target="https://pulseid-api-566271518532.europe-west1.run.app" \
  --allow-nonlocal
```

### Built-In Safety Protections
- **Target Lock & Remote Opt-In:** `--seed` refuses unless `--confirm-target=<baseUrl>` exactly matches the target URL, and refuses non-localhost URLs unless `--allow-nonlocal` is explicitly passed.
- **Orphan-Prevention Preflight:** Before calling `Registration/Registration`, `--seed` runs the `Users/Login` health probe. If login returns `NullReferenceException` (`"Object reference not set..."`) or SQL Server timeout (`TCP Provider, error: 35`), seeding **aborts with exit code `2` before creating any new user accounts**, preventing un-deletable orphan rows in `AspNetUsers`.
- **Natural-Key Idempotency:** Each lookup and clinical record helper checks existing `GetAll` records by normalized natural keys (`nameEn`, `name` + `patientId`, `note` + `patientId`, `email`/`phone`) before issuing `POST`, skipping duplicates safely on re-runs.

---

## 4. Observed Verification Results (Executed Nov 28, 2026)

| Mode Executed | Outcome | Observed Findings |
| :--- | :--- | :--- |
| `--dry-run` | **PASS (exit `0`)** | Validated 11 dependency stages covering `35` lookup/facility rows, `7` users, `22` patient clinical records, and `12` cross-role workflow records. |
| `--check` (live Cloud Run API) | **PASS (exit `0`)** | Confirmed Swagger `200` (`140` paths, `30` schemas); CORS preflight `204` (`ACAO: http://localhost:3000`, `ACAC: true`); observed existing placeholder rows (`Countries=1 ["string"]`, `States=2`, `Cities=1 ["ff"]`, `BloodType=1 ["C"]`, `RequestsStatusType=3`, `PlacesType=500`, `Places=200 null in 15.1s`, `Doctor/GetAll=21` rows with `0` seed accounts and `0` non-null `userId`); confirmed **`isLoginHealthy: false`** (`unmatched` & `matched` `Users/Login` probes both returned `400 {"code":404,"error":"Object reference not set to an instance of an object."}`). |
| `--seed --confirm-target=... --allow-nonlocal` | **SAFE ABORT (exit `2`)** | Triggered `LOGIN_HEALTH_PROBE_FAILED` and halted **before inserting any accounts or clinical records**, proving zero orphan creation while `Users/Login` is broken. |

### Post-Fix Unblock Instructions
Once the backend team restores Cloud Run SQL Server connectivity, fixes `Users/Login` token generation, resolves `PlacesType`/`Places` HTTP 500/timeouts, and cleans/opens the seed target:
1. Run `node scripts/seed-test-data.mjs --check` and confirm `"isLoginHealthy": true` and `PlacesType` HTTP `200`.
2. Run `node scripts/seed-test-data.mjs --seed --confirm-target="<TARGET_URL>"` (plus `--allow-nonlocal` for non-local URLs).
3. Verify `postSeedAudit` in stdout confirms expected row counts (`Countries >= 2`, `States >= 5`, `Cities >= 8`, `BloodTypes >= 8`, `RequestsStatusTypes >= 3`, `PlacesTypes >= 5`, `Places >= 4`, `usersCount === 7`, plus Patient/Doctor/Pharmacist cross-role clinical records).
