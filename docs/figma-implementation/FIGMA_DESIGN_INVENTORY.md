# PulseID — New Figma Design Inventory

**Source Figma File:** `J3PP41Oqdb6Jaw2OgRVAKV` (`F-Pulse-ID--Copy-`)  
**Retrieval Method:** Local Figma Desktop MCP (`figma-dev-mode-mcp-server`) — remote `figma_figma` MCP returned access denied for this file key and was not retried.  
**Audit Date:** 2026-12-24

## 1. Summary Counts

| Role | Root Node ID | Desktop Frames (`1280px`) | Modal Frames | Mobile Frames (`375/390/430px`) | Total Inventoried |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Patient** | `353:11437` | 23 | 19 | 0 | **42** |
| **Doctor** | `353:11434` | 24 | 21 | 0 | **45** |
| **Pharmacist** | `609:3674` | 22 | 12 | 0 | **34** |
| **Total** | — | — | — | **0** | **121** |

> **Important Finding — Missing Mobile Frames:** None of the three supplied Figma sections (`353:11437`, `353:11434`, `609:3674`) contain `375px`, `390px`, or `430px` mobile artboards. All responsive `390×844` layouts were therefore implemented and verified using the project's responsive Tailwind breakpoints and RTL/LTR rules rather than fabricated mobile Figma specs.

## 2. Cached Figma Reference Screenshots (`22` PNGs)

Stored locally under `scratch/figma-cache/screenshots/` (gitignored):

- `1006-10046_pharmacist-history.png`
- `1041-13720_doctor-otc-dispensing.png`
- `1041-14437_home-doctor.png`
- `1041-14908_doctor-info.png`
- `1041-15739_doctor-find-patient-selected.png`
- `1041-16022_doctor-access-requests.png`
- `1177-6263_home-pharmacist.png`
- `1177-6735_find-patient-pharmacist.png`
- `1177-7000_pharmacist-find-patient-selected.png`
- `1177-7259_access-requests-pharmacist.png`
- `1177-7615_pharmacist-my-patients.png`
- `1184-6984_pharmacist-information.png`
- `1206-15496_pharmacist-patient-prescriptions.png`
- `1206-16157_dispensing-review.png`
- `1206-21187_pharmacist-info-with-activities.png`
- `1206-21606_my-dispensing-activities.png`
- `1206-21889_doctor-rx-details-modal.png`
- `1206-21954_otc-details-modal.png`
- `299-4931_home-patient.png`
- `526-10081_patient-otc-dispensing.png`
- `583-4970_patient-access-requests.png`
- `971-5766_patient-info.png`

## 3. Patient Section (`353:11437`, `42` nodes)

| Node ID | Type | Frame Name | Size (px) |
| :--- | :---: | :--- | :---: |
| `116:903` | desktop | Create an account | 1280×1024 |
| `116:956` | desktop | Create an account | 1280×1024 |
| `116:1028` | desktop | Personal Information | 1280×1050 |
| `116:1127` | desktop | otb | 1280×1024 |
| `238:664` | desktop | Create an account | 1280×1024 |
| `990:5529` | desktop | Create an account | 1280×1024 |
| `299:4931` | desktop | Home Patient ff | 1280×2223 |
| `299:5298` | modal | Container | 896×816 |
| `971:5766` | desktop | Patient Information / My Profile | 1280×1913 |
| `583:4970` | desktop | Access Requests | 1280×2224 |
| `583:5341` | modal | Review and approve access | 600×996 |
| `583:5407` | modal | Reject request confirmation | 600×732 |
| `583:5457` | modal | Revoke access confirmation | 600×776 |
| `973:5381` | desktop | Request History — All decisions | 1280×1897 |
| `999:14032` | desktop | Doctor Profile & Visit History | 1280×2711 |
| `999:14365` | modal | Visit Details | 944×648 |
| `583:6134` | desktop | Doctor Profile & Visit History | 1280×1944 |
| `583:6370` | modal | Read-only record • RX-0408-01 | 560×622 |
| `583:6399` | modal | Read-only record • RX-1028-02 | 560×637 |
| `583:6428` | modal | Read-only record • REQ-1028-01 | 560×601 |
| `583:6457` | modal | Read-only record • REQ-1028-02 | 560×601 |
| `583:6486` | modal | Read-only record • REQ-0715-01 | 560×601 |
| `1005:6695` | desktop | Frame 1707481928 | 1280×1558 |
| `1005:7286` | desktop | Medical Records | 1280×1558 |
| `1005:7617` | modal | Add New Lab Test | 552×632 |
| `1005:7902` | desktop | Medical Records — Radiology & X-rays | 1280×1558 |
| `1005:8213` | modal | Add New Radiology Record | 552×650 |
| `1005:8499` | desktop | Medical Records — Medical Diagnoses | 1280×1560 |
| `1005:8810` | modal | Add Medical Diagnosis | 552×814 |
| `1006:9485` | modal | Prescription Details – Dispensed | 704×586 |
| `1006:9557` | modal | Prescription Details – Patient Added | 704×484 |
| `1006:9616` | desktop | Medical Records | 1280×1839 |
| `1006:9955` | modal | Section - CreateNewPrescriptionForm | 811×754 |
| `1006:10046` | desktop | Pharmacist History | 1280×1179 |
| `526:10081` | desktop | Patient App — OTC Dispensing | 1280×1906 |
| `999:11725` | desktop | Chronic Conditions | 1280×1839 |
| `999:12085` | modal | Add New Chronic Disease | 552×478 |
| `1004:5818` | desktop | Allergies | 1280×1839 |
| `1004:6244` | modal | Add New Allergy | 552×478 |
| `999:13013` | desktop | Previous Surgeries | 1280×1839 |
| `999:13353` | modal | Add New Surgery | 552×478 |
| `567:2221` | desktop | Current Medications | 1280×1839 |

## 4. Doctor Section (`353:11434`, `45` nodes)

| Node ID | Type | Frame Name | Size (px) |
| :--- | :---: | :--- | :---: |
| `353:9640` | desktop | Create an account | 1280×1024 |
| `353:9685` | desktop | Create an account | 1280×1024 |
| `353:9738` | desktop | otb | 1280×1024 |
| `353:9772` | desktop | Personal Information | 1280×1050 |
| `353:9868` | desktop | Create an account | 1280×1050 |
| `353:9926` | desktop | Create an account | 1280×1024 |
| `1041:10518` | desktop | Doctor Profile & Visit History | 1280×2565 |
| `1041:10917` | desktop | Doctor Profile & Visit History | 1280×1700 |
| `1041:11190` | modal | Visit Details | 944×648 |
| `1041:14437` | desktop | Home home doctor | 1280×2681 |
| `1041:14908` | desktop | doctor info | 1280×2396 |
| `1041:15220` | modal | Upload New Document | 552×744 |
| `1041:15304` | modal | View Verification Documents | 552×474 |
| `1041:15348` | modal | View Medical License | 552×558 |
| `1041:15401` | modal | View Professional ID | 552×558 |
| `1041:15459` | modal | Delete account confirmation | 880×620 |
| `1041:15474` | desktop | Find Patient · Desktop | 1280×1886 |
| `1041:15739` | desktop | Access Requests · Desktop | 1280×2300 |
| `1041:16022` | desktop | Access Requests · Desktop | 1280×1354 |
| `1051:6508` | modal | Visit Details | 944×648 |
| `1041:16283` | desktop | Access Requests · Desktop | 1280×1146 |
| `1041:16725` | desktop | Patient Medical Profile | 1280×2307 |
| `423:6415` | modal | AI Medical Assistant · expandable workspace | 1216×1188 |
| `423:6535` | modal | Medical Records · permission controlled | 1216×452 |
| `1041:17673` | modal | Add New Chronic Disease | 552×478 |
| `1041:17801` | desktop | Patient Medical Profile | 1280×2307 |
| `1041:18591` | modal | Add New Allergy | 552×478 |
| `1041:18783` | desktop | Patient Medical Profile | 1280×2047 |
| `1041:19571` | modal | Add New Surgery | 552×478 |
| `1041:19678` | desktop | Current Medications | 1280×1839 |
| `1041:11409` | desktop | Medical Records · Restricted | 1280×1874 |
| `1041:12089` | desktop | Lab Tests & Biomarkers | 1280×1776 |
| `1041:12251` | modal | Authorized record cards | 811×302 |
| `1041:12405` | modal | New lab request | 811×633 |
| `1041:12430` | desktop | Radiology & X-rays | 1280×1893 |
| `1041:12592` | modal | Authorized record cards | 811×512 |
| `1041:12734` | modal | Modal Content Card Container | 1024×1597 |
| `1041:12948` | modal | New imaging request | 811×741 |
| `1041:12991` | desktop | Prescriptions & Medications | 1280×2030 |
| `1041:13153` | modal | MainContentArea | 811×649 |
| `1041:13317` | modal | Section - CreateNewPrescriptionForm | 811×754 |
| `1041:13409` | desktop | Medical Diagnoses | 1280×1776 |
| `1041:13697` | modal | New diagnosis | 811×517 |
| `1041:13720` | desktop | OTC Dispensing | 1280×1902 |
| `1041:13880` | modal | Authorized record cards | 811×521 |

## 5. Pharmacist Section (`609:3674`, `34` nodes)

| Node ID | Type | Frame Name | Size (px) |
| :--- | :---: | :--- | :---: |
| `1177:6263` | desktop | Home  pharmacist | 1280×2681 |
| `1177:6735` | desktop | Find Patient · Pharmacist | 1280×1886 |
| `1177:7000` | desktop | Find Patient · Selected Patient | 1280×1518 |
| `1177:7259` | desktop | Access Requests · Request Management | 1280×1346 |
| `1177:7615` | desktop | Frame 1707481950 | 1280×1183 |
| `1177:8041` | desktop | Patient Medical Profile – History | 1280×2059 |
| `1208:7116` | desktop | Patient Medical Profile – History | 1280×1954 |
| `1206:18101` | desktop | Patient Medical Profile | 1280×1651 |
| `1206:18833` | desktop | Patient Medical Profile | 1280×1651 |
| `1206:19565` | desktop | Current Medications | 1280×1839 |
| `1206:19929` | desktop | Patient Medical Profile | 1280×1391 |
| `1206:15496` | desktop | Patient Medical Profile – Prescriptions | 1280×2381 |
| `1206:15656` | modal | MainContentArea | 811×1097 |
| `1206:15894` | modal | Section - CreateNewPrescriptionForm | 811×676 |
| `1206:15978` | modal | OTC Dispensing Details | 704×572 |
| `1206:16033` | modal | Dispensed Prescription Details | 704×519 |
| `1206:16078` | modal | Select Medications to Dispense | 704×555 |
| `1206:16157` | desktop | Dispensing Review | 1280×1666 |
| `1206:16415` | desktop | Medical Records · Restricted | 1280×1673 |
| `1206:16572` | modal | Restricted record workspace | 779×354 |
| `1206:16684` | desktop | Frame 1707481905 | 1280×1603 |
| `1206:16833` | modal | Authorized record cards | 811×302 |
| `1206:16982` | desktop | Medical Records · Restricted | 1280×1673 |
| `1206:17139` | modal | Restricted record workspace | 779×354 |
| `1206:17251` | desktop | Radiology & X-rays | 1280×1893 |
| `1206:17406` | modal | Authorized record cards | 811×512 |
| `1206:17542` | modal | Modal Content Card Container | 1024×1325 |
| `1184:6984` | desktop | Pharmacist Information | 1280×2369 |
| `1189:8536` | desktop | Pharmacist Information | 1280×1941 |
| `1206:21187` | desktop | Pharmacist Information | 1280×2336 |
| `1206:21606` | desktop | My Dispensing Activities | 1280×1416 |
| `1206:21889` | modal | Doctor Prescription Details | 742×610 |
| `1206:21954` | modal | OTC Transaction Details | 742×557 |
| `1189:8095` | desktop | Pharmacist Profile – Patient Search | 1280×1202 |

