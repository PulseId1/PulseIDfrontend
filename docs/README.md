# PulseID Documentation Hub

**Current Authoritative Baseline:** `2026-12-30` · Branch: `demo/patient-doctor`  
**Stack:** Next.js `16.4.6` (App Router) · React `19.3.0` · TypeScript `5.x` (`strict`) · Tailwind CSS `4.x` · `pnpm` · Cloud Run `.NET` API (`v1`, `208` paths)

> **Documentation Policy:** `docs/` is organized into 7 clean domains (`tracking/`, `handoffs/`, `audits/`, `integration/`, `testing/`, `guides/`, `archive/`) managed by the `documentation-specialist` agent (`.agents/agents/documentation-specialist.md`). Use the **Authoritative Current Sources** below rather than historical folders in `archive/`.

---

## 1. Authoritative Current Sources (Start Here)

| Domain | Document | Purpose |
| :--- | :--- | :--- |
| **Tracking** | [`tracking/MASTER_ISSUE_REGISTER.md`](./tracking/MASTER_ISSUE_REGISTER.md) | Single Source of Truth issue register (`STAB-*`, `FE-*`, `BE-*`, `AUTHZ-*`, `AI-*`, `RT-*`, `PD-*`) |
| **Tracking** | [`tracking/RELEASE_READINESS.md`](./tracking/RELEASE_READINESS.md) | Release blockers & Go/No-Go status |
| **Tracking** | [`tracking/DOCUMENTATION_INDEX.md`](./tracking/DOCUMENTATION_INDEX.md) | Complete directory map & archive inventory |
| **Handoffs** | [`handoffs/BACKEND_DEVELOPER_HANDOFF.md`](./handoffs/BACKEND_DEVELOPER_HANDOFF.md) | Backend tasks, authZ spec, DTO gaps & Pharmacy Admin status |
| **Handoffs** | [`handoffs/FRONTEND_HANDOFF.md`](./handoffs/FRONTEND_HANDOFF.md) | Frontend routing, auth & UI stabilization tasks |
| **Handoffs** | [`handoffs/PRODUCT_DECISIONS_REQUIRED.md`](./handoffs/PRODUCT_DECISIONS_REQUIRED.md) | Unresolved product, clinical, and CTO decisions |
| **Audits** | [`audits/DROPDOWN_AND_ENUM_COMPATIBILITY_AUDIT.md`](./audits/DROPDOWN_AND_ENUM_COMPATIBILITY_AUDIT.md) | All dropdowns verified against live `Lookups/Values` |
| **Audits** | [`audits/MEDICAL_RECORD_FIELD_MAPPING_AUDIT.md`](./audits/MEDICAL_RECORD_FIELD_MAPPING_AUDIT.md) | Form → DTO → POST → GET → Mapper → UI → Edit matrix |
| **Integration** | [`integration/ROUTING_AND_NAVIGATION_AUDIT.md`](./integration/ROUTING_AND_NAVIGATION_AUDIT.md) | Full route inventory & navigation verification |
| **Integration** | [`integration/AUTHORIZATION_AND_PERMISSION_MATRIX.md`](./integration/AUTHORIZATION_AND_PERMISSION_MATRIX.md) | Role, resource, category & API permission matrix |
| **Testing** | [`testing/FULL_E2E_TEST_PLAN.md`](./testing/FULL_E2E_TEST_PLAN.md) · [`testing/FULL_E2E_EXECUTION_REPORT.md`](./testing/FULL_E2E_EXECUTION_REPORT.md) | Live E2E test inventory & execution evidence |
| **Testing** | [`testing/CROSS_ROLE_WORKFLOWS.md`](./testing/CROSS_ROLE_WORKFLOWS.md) · [`testing/FIGMA_IMPLEMENTATION_GAP_REPORT.md`](./testing/FIGMA_IMPLEMENTATION_GAP_REPORT.md) | Cross-role scenarios (`1–7`) & Figma parity report |

---

## 2. Active Developer & Architecture Guides (`guides/`)

- **Architecture:** [`guides/APP_ARCHITECTURE.md`](./guides/APP_ARCHITECTURE.md) · [`guides/ARCHITECTURE.md`](./guides/ARCHITECTURE.md) · [`archive/audits/system-audit/QUICK_SYSTEM_OVERVIEW.md`](./archive/audits/system-audit/QUICK_SYSTEM_OVERVIEW.md)
- **Engineering Workflow:** [`guides/CONTRIBUTING.md`](./guides/CONTRIBUTING.md) · [`guides/DEMO_SETUP.md`](./guides/DEMO_SETUP.md) · [`guides/TESTING.md`](./guides/TESTING.md) · [`guides/SECURITY.md`](./guides/SECURITY.md) · [`guides/CHANGELOG.md`](./guides/CHANGELOG.md)
- **Design System, DB & DevOps:** [`guides/DESIGN_SYSTEM.md`](./guides/DESIGN_SYSTEM.md) · [`guides/design-system/`](./guides/design-system/) · [`guides/database/`](./guides/database/) · [`guides/devops/`](./guides/devops/)

---

## 3. Historical Archives (`archive/`)

All earlier audit waves and Phase 1–2 planning files are preserved intact under [`archive/audits/`](./archive/audits/) and [`archive/phase-1-2/`](./archive/phase-1-2/). See [`tracking/DOCUMENTATION_INDEX.md`](./tracking/DOCUMENTATION_INDEX.md) for the complete map.
