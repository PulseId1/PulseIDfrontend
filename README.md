# PulseID Frontend

Bilingual (**English LTR / Arabic RTL**) healthcare identity and clinical records portal built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

PulseID connects **Patients**, **Doctors**, **Pharmacists**, and **Pharmacy Admins** around patient-consented medical records, prescriptions, dispensing, and Clinical RAG / OCR workflows.

---

## Tech Stack

| Layer | Technology | Version |
| :--- | :--- | :--- |
| Framework | Next.js (App Router, Turbopack, `output: "standalone"`) | `16.4.6` |
| UI Runtime | React / React DOM | `19.3.0` |
| Language | TypeScript (`strict: true`) | `5.x` |
| Styling | Tailwind CSS | `4.x` |
| Icons & Motion | `lucide-react`, `motion` | `1.64.0`, `14.7.1` |
| Package Manager | `pnpm` | `11.6.0` |

---

## Getting Started

### Prerequisites
- **Node.js** `20+`
- **pnpm** `11.6.0` (`corepack enable` or `npm i -g pnpm@11.6.0`)

### Local Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Configuration

Configure environment variables in `.env.local` (never commit `.env*` files):

- `NEXT_PUBLIC_API_BASE_URL` — Backend API base URL (defaults to the configured Cloud Run API in `next.config.ts`)
- `NEXT_PUBLIC_ENABLE_DEMO_MODE` — Set `"true"` only in non-production environments to enable isolated Demo Mode

### Docker

Run PulseID in a standalone container:

```bash
docker compose up --build -d
```

See [DOCKER.md](./DOCKER.md) for multi-OS setup and container details.

---

## Available Scripts

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start Next.js development server |
| `pnpm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `pnpm run lint` | Run ESLint across the repository |
| `pnpm run test:i18n` | Run EN/AR dictionary & RTL localization tests |
| `node --test tests/api-services.test.mjs tests/stabilization-regressions.test.mjs` | Run API service & regression test suites |
| `pnpm run build` | Create production Next.js build |
| `pnpm start` | Serve production build |
| `pnpm run test:e2e:i18n` | Run browser i18n E2E suite |

---

## Project Structure

```text
PulseID/
├── src/
│   ├── app/            # App Router pages, layouts, and AI/OCR proxy route handlers
│   ├── components/     # Shared UI primitives, Header/Footer, RoleGuard, DemoModeBanner
│   ├── features/       # Role modules: ai/, auth/, doctor/, patient/, pharmacist/, admin/, shared/
│   └── lib/            # API services, auth/token storage, EN/AR i18n, DemoService, server helpers
├── public/             # Static & exported Figma assets
├── tests/              # node:test unit/contract/regression suites & E2E verification scripts
└── docs/               # Canonical documentation hub, audits, handoffs, and QA reports
```

---

## Documentation & Contributing

- Documentation hub: [docs/README.md](./docs/README.md)
- Contributing guidelines: [CONTRIBUTING.md](./CONTRIBUTING.md)
- License: [LICENSE](./LICENSE)
