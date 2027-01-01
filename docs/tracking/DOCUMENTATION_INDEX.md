# PulseID — Documentation Inventory & Organization Index

**Date:** `2026-12-30` · **Maintainer Agent:** [`documentation-specialist`](../../.agents/agents/documentation-specialist.md)

---

## 1. Clean Top-Level Layout (`docs/`)

```text
docs/
├── README.md                  # Main Documentation Hub (only root-level file)
├── tracking/                  # Current Single Source of Truth trackers
├── handoffs/                  # Actionable Backend, Frontend & Product handoffs
├── audits/                    # Current Enum & Medical Field Mapping audits
├── integration/               # Current Routing & Authorization matrices
├── testing/                   # Current Live E2E plans, reports & workflows
├── guides/                    # Active developer, architecture, DB & DevOps guides
└── archive/                   # Preserved historical audits & Phase 1–2 docs
    ├── audits/                # Nov–Dec 2026 historical audit waves & screenshots
    └── phase-1-2/             # Early Phase 1–2 scope, roadmap & milestone docs
```

---

## 2. Current Authoritative Documents

| Path | Purpose | Status |
| :--- | :--- | :--- |
| `docs/README.md` | Top-level navigation hub | **Current** |
| `docs/tracking/MASTER_ISSUE_REGISTER.md` | Single Source of Truth issue register | **Current** |
| `docs/tracking/RELEASE_READINESS.md` | Release blockers & Go/No-Go status | **Current** |
| `docs/tracking/DOCUMENTATION_INDEX.md` | This directory & archive map | **Current** |
| `docs/handoffs/BACKEND_DEVELOPER_HANDOFF.md` | Backend tasks, authZ spec & Pharmacy Admin status | **Current** |
| `docs/handoffs/FRONTEND_HANDOFF.md` | Frontend routing, auth & UI tasks | **Current** |
| `docs/handoffs/PRODUCT_DECISIONS_REQUIRED.md` | Unresolved product, legal & CTO decisions | **Current** |
| `docs/audits/DROPDOWN_AND_ENUM_COMPATIBILITY_AUDIT.md` | Global dropdowns verified against `Lookups/Values` | **Current** |
| `docs/audits/MEDICAL_RECORD_FIELD_MAPPING_AUDIT.md` | Complete medical entity field lifecycle matrix | **Current** |
| `docs/integration/ROUTING_AND_NAVIGATION_AUDIT.md` | All routes, navigation audit & CTO review | **Current** |
| `docs/integration/AUTHORIZATION_AND_PERMISSION_MATRIX.md` | Role, resource, category & API permission audit | **Current** |
| `docs/testing/*` (`4` files) | Live E2E plan, execution report, cross-role & Figma gaps | **Current** |

---

## 3. Active Reference Guides (`docs/guides/`)

- **Architecture & Setup:** `APP_ARCHITECTURE.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `DEMO_SETUP.md`, `DESIGN_SYSTEM.md`, `TESTING.md`, `SECURITY.md`, `CHANGELOG.md`
- **Subfolders:** `guides/database/`, `guides/design-system/`, `guides/devops/`

---

## 4. Historical Archives (`docs/archive/`)

- **`docs/archive/audits/`** *(preserved intact, superseded by `tracking/`, `handoffs/`, `audits/`, `integration/`, `testing/`)*:
  `backend-audit/`, `backend-handoff/`, `backend-handover/`, `critical-audit/`, `e2e-audit/`, `figma-implementation/`, `full-audit/`, `integration-audit/`, `manual-test/`, `stabilization/`, `system-audit/`, `technical-overview/`, `screenshots/`
- **`docs/archive/phase-1-2/`** *(early Nov 2026 planning & milestone logs)*:
  `API_INTEGRATION.md`, `DECISIONS.md`, `INTEGRATION_STATUS.md`, `MILESTONE_3_VERIFICATION_REPORT.md`, `PATIENT_DOCTOR_UI_AUDIT.md`, `PRODUCT_SCOPE.md`, `ROADMAP.md`, `SCREEN_INVENTORY.md`, `TECHNICAL_DEBT.md`, `USER_JOURNEYS.md`, `product-discovery/`
