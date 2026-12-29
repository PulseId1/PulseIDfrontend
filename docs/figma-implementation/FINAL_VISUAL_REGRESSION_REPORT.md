# PulseID — Final Visual Regression Report

**Date:** 2026-12-26  
**Test Scripts:** `tests/figma-visual-qa.mjs` & `tests/dark-mode-and-browser-qa.mjs`  
**Mode:** Automated Playwright (`Demo Mode` UI rendering — **not** proof of live API write persistence)

---

## 1. Automated Viewport & Locale Coverage

| Suite | Viewports | Locales | Routes Checked | Result |
| :--- | :---: | :---: | :---: | :---: |
| **Light Mode Visual QA** (`scratch/figma-cache/visual_qa_results.json`) | `1280×800`, `390×844` | `en` (LTR), `ar` (RTL) | `17` routes × `4` combinations | **`68 / 68 PASS`** (`0px` overflow, `brokenImgs=0`, `pageErrors=0`) |
| **Dark Mode Visual QA** (`scratch/figma-cache/dark_qa_results.json`) | `1280×800`, `390×844` | `en` (LTR) | `17` routes × `2` combinations | **`34 / 34 PASS`** (`dark=true`, `bg=rgb(1, 9, 30)`, `0px` overflow, `brokenImgs=0`, `pageErrors=0`) |
| **Theme Persistence Check** (`tests/dark-mode-and-browser-qa.mjs`) | `1280×800` | `en` | ThemeToggle + `page.reload()` | **`PASS`** (`hasDarkClass=true`, `stored="dark"`, `bodyBg="rgb(1, 9, 30)"` persisted) |

---

## 2. Side-by-Side Dark Mode Screenshot Inspection (`1280×800`)

Inspected all 6 captured Dark Mode app screenshots against the 6 cached Figma Dark PNGs:

| Screen | App Screenshot | Figma Dark Reference | Result | Notes |
| :--- | :--- | :--- | :---: | :--- |
| Patient Home (Dark) | `patient-home-dark-1280.png` | `862-29652_patient-dark-home.png` | **PASS** | Exact `#01091e` canvas, `#1a2332`/`#232b3b` cards, hero gradient, Quick Actions, Activity cards |
| Patient Profile (Dark) | `patient-profile-dark-1280.png` | `862-30065_patient-dark-profile.png` | **PASS** | Header, blue profile banner, Personal/Contact/Emergency cards match; includes consistent Delete Account card |
| Doctor Home (Dark) | `doctor-home-dark-1280.png` | `859-3540_doctor-dark-home.png` | **PASS** | Banner, KPI cards, Access Requests tabs, Recent Patients match; Quick Action Find Patient uses CTA link vs inline input |
| Doctor Profile (Dark) | `doctor-profile-dark-1280.png` | `859-4574_doctor-dark-info.png` | **PASS** | Exact layout, Personal/Contact/Professional Info, Professional Documents, Delete Account card |
| Pharmacist Home (Dark) | `pharmacist-home-dark-1280.png` | `859-11161_pharmacist-dark-home.png` | **PASS** | Exact KPIs, inline Find Patient search, Pending Prescriptions, Recently Served Patients |
| Pharmacist Profile (Dark) | `pharmacist-profile-dark-1280.png` | `859-11633_pharmacist-dark-info.png` | **PASS** | Exact banner, Personal/Contact/Professional cards, My Recent Activities, Pharmacist Join Requests, Delete Account |

---

## 3. Non-Blocking Visual Notes

- **Mobile (`390×844`):** `0` mobile artboards exist in the Figma file (`0` across all 6 sections); mobile passes `0px` horizontal overflow and touch-target checks as a responsive interpretation.
- **Footer Social Icons:** White SVGs (`fb.svg`, `in.svg`, `ig.svg`) use `<Image>` without `priority`; in fast headless full-page captures they occasionally paint slightly after the inline Lucide `<Mail>` icon.
