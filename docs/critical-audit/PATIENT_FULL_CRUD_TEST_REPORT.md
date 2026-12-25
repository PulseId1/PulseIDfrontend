# PulseID — Patient Full CRUD Test Report

**Account:** `abdelrahmanataa17+patient@gmail.com` (`19c42d11-7d8a-4ea6-8f17-5a2b95343528`)  
**Execution:** Real live API + browser reload persistence (`tests/live-critical-crud-audit.mjs` + `tests/live-ui-persistence-and-logout.mjs`)  
**Cleanup:** `8/8` created records deleted & verified `stillExists=false`.

| ID | Feature | Operation | Status | HTTP | Verified Persistence / Notes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `PAT-PROF-R` | Patient Profile | READ | **PASS** | `200` | Full `UserListDTO2` fields verified |
| `PAT-PROF-U` | Patient Profile | UPDATE + READ | **PASS** | `200` | `nameEn`, `nameAr`, `bloodTypeId=5`, `genderTypeId=2`, `address` persisted |
| `PAT-IMG-U` | Profile Image | CREATE | **FAIL** | `500` | Backend storage error (`Trace id: 0HNR1O0OMOGS7:00000001`) |
| `PAT-EC-C/U/D` | EmergencyContact | C → R → U → R → D → R | **PASS** | `200` | `id=7`; `name`, `phoneNumber`, `relationShip` updated & deleted (`stillExists=false`) |
| `PAT-CH-C/U/D` | ChronicDiseases | C → R → U → R → D → R | **PASS** | `200` | `id=9`; `clinicalStatus` (`Active`→`Controlled`), `severity`, `notes` persisted & deleted (`stillExists=false`) |
| `UI-PERSIST-01` | ChronicDiseases (UI) | Browser Reload Check | **PASS** | `200` | Visible before reload, persisted after reload, gone after delete + reload (`pageErrors=0`) |
| `PAT-AL-C/U/D` | AllergyMenu | C → R → U → R → D → R | **PASS** | `200` | `id=12`; `reaction`, `severity`, `notes` persisted & deleted (`stillExists=false`) |
| `PAT-MED-C/U/D` | CurrentMedications | C → R → U → R → D → R | **PASS** | `200` | `id=8`; `dosage`, `frequency`, `clinicalStatus`, `notes` persisted & deleted (`stillExists=false`) |
| `PAT-SURG-C/U/D` | PreviousSurgicalProcedures | C → R → U → R → D → R | **PASS** | `200` | `id=6`; `facilityName`, `surgeon`, `notes` persisted & deleted (`stillExists=false`) |
| `PAT-PMH-C/U/D` | PastMedicalHistory | C → R → U → R → D → R | **PASS** | `200` | `id=5`; `clinicalStatus` (`Resolved`→`Controlled`), `notes` persisted & deleted (`stillExists=false`) |
| `PAT-LAB-C/U/D` | LabTests | C → R → U → R → D → R | **PASS** | `200` | `id=6`; `labDescription`, `labName`, `results` persisted & deleted (`stillExists=false`) |
| `PAT-RAD-C/U/D` | RadiologyTests | C → R → U → R → D → R | **PASS** | `200` | `id=2`; `radiologyDescription`, `radiologyCenterName` persisted & deleted (`stillExists=false`) |
| `PAT-ATT-CU` | Attachments | UPLOAD + LIST | **FAIL** | `500` | Backend storage error (`Trace id: 0HNR1O0OMOGT6:00000001`) |
| `PAT-MH-C` | MedicalHistory | CREATE | **FAIL** | `403` | Expected role gate: `"Your role cannot add these records."` |
| `PAT-DIAG-C` | MedicalDiagnoses | CREATE | **FAIL** | `403` | Expected role gate: `"Your role cannot add these records."` |
| `PAT-RX-C` | Prescription | CREATE | **FAIL** | `403` | Expected role gate: `"Your role cannot add these records."` |
| `PAT-OTC-C` | OTC | CREATE | **FAIL** | `400` | Backend requires `PharmacyDoctorName` (`"PharmacyDoctorName is required."`) |
