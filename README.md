# DewRoute

Multi-tenant, domain-agnostic SaaS for **route-based distribution** (dairy, grocery,
agri, food, water — the catalog is fully configurable per tenant). Phase 1 is a
responsive web platform plus a public marketing site.

- **Standing orders & change requests** per customer, route and shift
- **Nightly route reports** & product-wise load-out
- **Delivery capture** (responsive web) with reconciliation
- **Monthly billing** on WhatsApp with **e-payment links**
- **Ledger, collections & aging**
- **Reports** with XLSX + PDF export
- **English + Malayalam** UI (fully label-driven)

## Monorepo layout

```
apps/
  api/       Node + Express + TypeScript + Prisma + PostgreSQL (REST API)
  web/       React + Vite + MUI (authenticated console) + react-i18next
  site/      Public marketing site + demo/rate enquiry
packages/
  shared/    Types, zod schemas, provider interfaces, enums
docs/        Specs, ER diagram, runbooks
infra/       Dockerfile, deployment notes
```

## Prerequisites

- Node.js 20+
- PostgreSQL 16 (or `docker compose up -d db`)

## Quick start

```bash
# 1. install
npm install

# 2. configure env
cp .env.example .env            # adjust DATABASE_URL if needed

# 3. database (either use your own Postgres or docker)
docker compose up -d db

# 4. build shared types, generate client, migrate, seed
npm run build -w @dewroute/shared
npm run prisma:generate
npm run prisma:migrate -w @dewroute/api
npm run seed

# 5. run everything (api :4000, web :5173, site :5174)
npm run dev
```

Health check: <http://localhost:4000/health>

## Scripts (root)

| Script | Purpose |
|---|---|
| `npm run dev` | Run api + web + site concurrently |
| `npm run build` | Build all workspaces |
| `npm run lint` | ESLint across workspaces |
| `npm run typecheck` | TypeScript across workspaces |
| `npm test` | Vitest across workspaces |
| `npm run seed` | Seed super admin (+ demo data) |

## Providers (mock by default)

Every external integration is behind a provider interface and ships a **MOCK**
adapter, so the app runs end-to-end with **zero real secrets**. Set the real keys
in `.env` and switch `*_PROVIDER` to enable live adapters:

- **Payments** — `PAYMENT_PROVIDER=razorpay` (HDFC is a reserved stub)
- **Messaging (WhatsApp/OTP)** — `MESSAGING_PROVIDER=chatico`
- **Captcha** — `CAPTCHA_PROVIDER=turnstile`

## Build progress

See [`PROGRESS.md`](./PROGRESS.md) for the batch-by-batch status and
[`DECISIONS.md`](./DECISIONS.md) for assumptions made during the build.
