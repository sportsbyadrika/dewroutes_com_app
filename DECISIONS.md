# DewRoute — Build Decisions & Assumptions

Decisions made autonomously during the build (per the operating protocol: make a
reasonable choice, record it, proceed). Open questions from the spec's Part A3 are
answered here with sensible defaults; the client can revise any of them.

## Batch 0 — Foundation

- **Package manager / workspaces:** npm workspaces (no extra tooling needed on cPanel).
- **ORM output:** Prisma client generated to `apps/api/src/generated/prisma` (kept out of lint/format).
- **Money type:** all monetary/quantity columns are Postgres `Decimal` (never floats) to keep money math exact.
- **URL identifiers:** every business record carries an opaque `hashId` (nanoid, unambiguous alphabet) exposed in URLs; numeric/UUID PKs are never exposed. Ownership is always re-checked server-side.
- **i18n:** react-i18next with `en.json` + `ml.json`; Malayalam via bundled `@fontsource/noto-sans-malayalam`. Language persisted in `localStorage` (public/site) and on the user profile (app).
- **UI kit:** MUI v6 (enterprise look, fast), themed to the approved marketing palette (teal-green brand).
- **Lockout policy (spec A3):** both — 15-minute auto-cooldown **and** admin manual unlock (defaults in `.env`).
- **Captcha (spec A3):** Cloudflare Turnstile behind a swappable `CaptchaProvider` (MOCK until keys provided).
- **Tax (spec A3):** tax fields (rate + HSN) modeled from day one; shown on invoices.
- **Responsive delivery screens (spec A3):** yes — delivery partners work from the browser in Phase 1.
- **Languages (spec A3):** English + Malayalam at launch; adding a language is a new locale file only.
