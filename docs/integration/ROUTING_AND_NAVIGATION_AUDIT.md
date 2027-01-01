# PulseID — 48-Route Inventory, Navigation Audit & CTO Findings

**Date:** `2026-12-30` · **Total `page.tsx` Routes:** `48` (`52` build entries) · **Server `middleware.ts`:** None

---

## 1. Confirmed Routing & Navigation Defects (`RT-01`–`RT-08`)

| ID | Severity | Defect & Exact Location | Expected Behavior | Actual Behavior |
| :--- | :---: | :--- | :--- | :--- |
| `RT-01` | **High** | **Cross-role AI links** — `VERIFIED FIXED` (`2026-12-30`): `doctor-ai-workbench.tsx` → `/doctor/find-patient`, `admin-ai-console.tsx` → `/`, `rag-safety-states-view.tsx` scoped by `useAuth().userRole` | Users stay within their own authorized role routes | Fixed |
| `RT-02` | **High** | **Dispense link query param** — `VERIFIED FIXED` (`2026-12-30`): `prescriptions/page.tsx` passes `?rx=${encodeURIComponent(rx.id)}&patient=...`; `dispense/page.tsx` matches `p.id \|\| p.rxNumber` | Exact prescription opens in `/pharmacist/dispense` | Fixed |
| `RT-03` | **High** | **Dispense stepper query params** — `VERIFIED FIXED` (`2026-12-30`): `goToStep()` preserves `rx`/`id`/`patient` in `URLSearchParams` | Reload keeps selected prescription/patient | Fixed |
| `RT-04` | **Medium** | **Duplicate & inconsistent route patterns:**<br>- Patient: `/patient/doctor` + `/patient/doctor/[id]` + `/patient/doctors` + `/patient/doctors/[id]`; `/patient/pharmacist/[id]` + `/patient/pharmacists/[id]` (no `/patient/pharmacists` list)<br>- Doctor: `/doctor/patient/[id]` + `/doctor/patients/[id]`<br>- Pharmacist: `/pharmacist/patient?id=...` (`pharmacist/patient/page.tsx:628,643,661`) vs `/pharmacist/patient/[id]` | Single canonical route per resource + clean redirects | Two competing URL patterns for the same screens; no `/patient/pharmacists` directory |
| `RT-05` | **Low** | **Redundant profile dropdown destinations** — `VERIFIED FIXED` (`2026-12-30`): `Header.tsx` hides Row 2 when `personalInfoHref === profileHref` | Distinct edit/view targets or single menu row | Fixed |
| `RT-06` | **Medium** | **AI routes absent from primary navigation:**<br>`/patient/ai`, `/doctor/ai`, `/pharmacist/ai` are omitted from `Header.tsx:144-160` and `mobile-bottom-nav.tsx` | Clear, consistent role entry point if AI is in scope (`PD-01`) | Only reachable via modal/chart buttons or direct URL |
| `RT-07` | **Medium** | **Legacy dev-preview bypass** — `VERIFIED FIXED` (`2026-12-30`): removed `isActiveDevPreview` from `RoleGuard.tsx` | Standard Demo Mode (`loginDemo`) without bypass flags | Fixed |

---

## 2. CTO Findings Section (`RT-08` — Missing Input)

- **Repository Search Result (`2026-12-30`):** Searched all `.md` files and workspace directories for CTO recordings, transcripts, or review notes. **No CTO recording, transcript, or dedicated CTO note exists in the repository** (only `Mohamed Helmy: Co-founder & CTO` in `docs/CHANGELOG.md` team roster).
- **Status:** **`MISSING INPUT` (`RT-08` / `NEEDS DECISION`)** — We have **not** invented or attributed unrecorded CTO quotes. The confirmed routing, navigation, and cross-role defects above (`RT-01`–`RT-07`, `AUTHZ-01`–`AUTHZ-04`) were independently reproduced from source code, Swagger, and live testing.
- **Required from User:** Please share the CTO's review notes or transcript so each specific CTO observation can be mapped and verified individually.

---

## 3. Complete 48-Route Inventory

| Group | Routes | Layout / Guard | Auth Required | Status |
| :--- | :--- | :--- | :---: | :--- |
| **Public (`8`)** | `/`, `/about`, `/awards`, `/contact`, `/data-protection`, `/privacy`, `/spark`, `/terms` | Root `layout.tsx` | No | Working |
| **Auth (`7`)** | `/auth` *(redirects `/auth/role`)*, `/auth/info`, `/auth/login`, `/auth/register`, `/auth/register/info`, `/auth/role`, `/auth/verify` | `(auth)/auth/layout.tsx` | No | Working (`FE-15` same-origin proxy fixed prod CORS) |
| **Patient (`14`)** | `/patient`, `/patient/profile`, `/patient/profile/edit`, `/patient/medical-info`, `/patient/records`, `/patient/access-requests`, `/patient/access-requests/history`, `/patient/doctors`, `/patient/doctor`, `/patient/doctor/[id]`, `/patient/doctors/[id]`, `/patient/pharmacist/[id]`, `/patient/pharmacists/[id]`, `/patient/ai` | `patient/layout.tsx` → `RoleGuard(["patient"])` + `MobileBottomNav` | Yes (`typeId: 1`) | Working (except `RT-04`, `RT-06`, AI `503`) |
| **Doctor (`7`)** | `/doctor`, `/doctor/profile`, `/doctor/find-patient`, `/doctor/access-requests`, `/doctor/patient/[id]`, `/doctor/patients/[id]`, `/doctor/ai` | `doctor/layout.tsx` → `RoleGuard(["doctor"])` | Yes (`typeId: 2`) | Working (except `RT-01`, `RT-04`, `RT-06`, AI `503`) |
| **Pharmacist (`10`)** | `/pharmacist`, `/pharmacist/profile`, `/pharmacist/patient`, `/pharmacist/patient/[id]`, `/pharmacist/access-requests`, `/pharmacist/prescriptions`, `/pharmacist/dispense`, `/pharmacist/otc`, `/pharmacist/activities`, `/pharmacist/ai` | `pharmacist/layout.tsx` → `RoleGuard(["pharmacist"])` | Yes (`typeId: 3`) | Working (except `RT-02`, `RT-03`, `RT-04`, `RT-06`, AI `503`) |
| **Admin / Shared AI (`2`)** | `/admin/ai`, `/ai/safety-states` | Page-level `useAuth` / `RoleGuard(["patient","doctor","pharmacist"])` | Yes | `/admin/ai` blocks non-demo live users (`BE-07`); `/ai/safety-states` guarded (`FE-01`) |
