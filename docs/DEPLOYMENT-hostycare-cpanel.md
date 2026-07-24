# DewRoute — Deploying to Hostycare (shared cPanel), multi-project server

This runbook deploys DewRoute to a **shared cPanel account on Hostycare** where
**other projects already live on the same server**. The guiding principle is
**isolation**: every project gets its own subdomain(s), its own application root
folder, its own database, and its own Node application — nothing is shared, so a
DewRoute deploy can never disturb your existing sites.

> ⚠️ **Reality check.** Node + PostgreSQL on shared cPanel is workable but
> fragile (limited memory, processes get killed, cron is coarse). If you can run
> a small VPS (even ₹400–600/mo) with PM2 + Nginx, that removes ~90% of the pain
> and the app is already portable to it (see §11). This guide covers the shared
> cPanel path you asked for, with mitigations.

---

## 0. Target architecture on your server

We use **three subdomains**, all under `dewroute.com`, so DewRoute is completely
separate from your other projects:

| URL | What runs there | Type |
|---|---|---|
| `https://dewroute.com` | Public marketing site (`apps/site` build) | **Static files** |
| `https://app.dewroute.com` | Authenticated console (`apps/web` build) | **Static files** |
| `https://api.dewroute.com` | REST API (`apps/api`) | **Node app (Passenger)** |

Only **one** Node application is registered in cPanel for DewRoute — the API. The
two front-ends are plain static bundles (HTML/CSS/JS), which are cheap and
reliable on shared hosting.

Folder layout inside your cPanel home (`/home/<cpuser>/`):

```
/home/<cpuser>/
├── dewroute.com/            → document root for the marketing site (static)
├── app.dewroute.com/        → document root for the console (static)
└── nodeapps/
    └── dewroute-api/        → application root for the Node API (NOT web-served)
```

Keeping the Node app under `nodeapps/` (outside any document root) means its
source and `.env` are never directly downloadable over the web.

---

## 1. Before you start — check PostgreSQL availability

DewRoute needs **PostgreSQL**. Many cPanel plans (Hostycare included) ship
**MySQL/MariaDB only**. Check first:

1. Log in to cPanel → search the **Databases** section.
2. If you see **"PostgreSQL Databases"**, you're good → use §2A.
3. If you only see **"MySQL Databases"**, use an **external managed Postgres**
   (recommended: [Neon](https://neon.tech) free tier, or Supabase/Railway) →
   §2B. Open a ticket with Hostycare too, asking if Postgres can be enabled.

> Do **not** try to port DewRoute to MySQL — it uses Postgres-specific types.
> External managed Postgres over TLS is the clean answer and works fine from a
> cPanel Node app.

---

## 2A. Database — native cPanel PostgreSQL

1. cPanel → **PostgreSQL Databases**.
2. **Create Database**: name it e.g. `dewroute` (cPanel prefixes it, so the real
   name becomes `<cpuser>_dewroute`).
3. **Create User**: e.g. `dewroute_app` with a strong password.
4. **Add User To Database** → grant **ALL PRIVILEGES**.
5. Your connection string (used later as `DATABASE_URL`):

   ```
   postgresql://<cpuser>_dewroute_app:<password>@localhost:5432/<cpuser>_dewroute?schema=public
   ```

## 2B. Database — external managed PostgreSQL (if no cPanel Postgres)

1. Create a free project at Neon → you get a ready connection string like:

   ```
   postgresql://user:password@ep-xxx.ap-southeast-1.aws.neon.tech/dewroute?sslmode=require
   ```
2. Use that verbatim as `DATABASE_URL`. Keep `sslmode=require`.
3. (Neon is serverless/auto-suspends — fine for this workload.)

---

## 3. Create the subdomains

cPanel → **Domains** (or **Subdomains**):

1. Create `app.dewroute.com` → document root `app.dewroute.com` (accept default).
2. Create `api.dewroute.com` → document root `api.dewroute.com` (we'll repoint
   this to the Node app in §6; the folder is just a placeholder).
3. `dewroute.com` already exists as your main/addon domain root.

> Because each project uses its **own** subdomains and document roots, none of
> this touches your other sites.

---

## 4. Build the three artifacts (on your machine or CI)

You do **not** build on the shared server (not enough memory). Build locally, then
upload.

```bash
# from the repo root, with Node 20+ installed
cp .env.example .env
# set DATABASE_URL etc. for the build (front-end builds don't need secrets)

npm ci
npm run build -w @dewroute/shared
npm run prisma:generate
npm run build            # builds shared, api (dist), web (dist), site (dist)
```

This produces:

- `apps/site/dist/` → the marketing site static files
- `apps/web/dist/`  → the console static files
- `apps/api/dist/`  → the compiled API (Node)

### 4.1 Point the front-ends at the API

The front-ends call `/api`. Since the API is on a **different subdomain**, set the
API base URL at build time (or via a small runtime config). Two options:

- **Simplest:** put the API under the same host with a proxy (advanced on shared
  hosting) — skip this.
- **Recommended:** build the web/site to call `https://api.dewroute.com`.
  In `apps/web/src/api/client.ts` the axios `baseURL` is `'/api'`; change it to
  `import.meta.env.VITE_API_BASE ?? '/api'` and build with
  `VITE_API_BASE=https://api.dewroute.com/api`. The enquiry form in `apps/site`
  posts to `/api/public/leads` — likewise point it at
  `https://api.dewroute.com/api/public/leads`.

Then set `CORS_ORIGINS=https://dewroute.com,https://app.dewroute.com` on the API
(§7) so the browsers are allowed.

---

## 5. Upload the files

Use cPanel **File Manager** (or FTP/SFTP):

1. **Marketing site:** upload the **contents** of `apps/site/dist/` into
   `/home/<cpuser>/dewroute.com/`.
2. **Console:** upload the **contents** of `apps/web/dist/` into
   `/home/<cpuser>/app.dewroute.com/`.
3. **API:** create `/home/<cpuser>/nodeapps/dewroute-api/` and upload into it:
   - `apps/api/dist/`  → so you have `nodeapps/dewroute-api/dist/server.js`
   - `apps/api/package.json`
   - `apps/api/prisma/` (schema + migrations)
   - the repo-root `packages/shared/` **built** (`packages/shared/dist` +
     its `package.json`) — the API imports `@dewroute/shared`.

### 5.1 SPA routing (.htaccess) for the two static front-ends

Both front-ends are single-page apps; deep links must fall back to `index.html`.
In **each** of `dewroute.com/` and `app.dewroute.com/` create a `.htaccess`:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

This `.htaccess` lives only in the DewRoute document roots, so it can't affect
your other projects.

---

## 6. Register the Node API in cPanel

cPanel → **Setup Node.js App** → **Create Application**:

| Field | Value |
|---|---|
| **Node.js version** | 20.x (or the highest 20+ offered) |
| **Application mode** | Production |
| **Application root** | `nodeapps/dewroute-api` |
| **Application URL** | `api.dewroute.com` |
| **Application startup file** | `dist/server.js` |

Click **Create**. cPanel provisions a Passenger app and shows you a command to
**enter its virtualenv** (something like `source /home/<cpuser>/nodevenv/...`).

Then:

1. In the app panel, **Run NPM Install** (installs the API's production deps in
   the app root). If the button isn't present, open **Terminal**, run the
   `source ...activate` line it gave you, `cd ~/nodeapps/dewroute-api`, then
   `npm install --omit=dev`.
2. Passenger sets `PORT` automatically; `dist/server.js` already binds to it.

> **Multiple Node projects:** each project you register here gets its **own**
> application root, its **own** virtualenv, and its **own** Passenger process and
> auto-assigned port. Never point two apps at the same application root or URL.

---

## 7. Environment variables for the API

In the **Setup Node.js App** panel there's an **Environment variables** section.
Add these (values are examples — use your real ones). Never commit secrets.

```
NODE_ENV=production
DATABASE_URL=postgresql://<cpuser>_dewroute_app:<pw>@localhost:5432/<cpuser>_dewroute?schema=public
CORS_ORIGINS=https://dewroute.com,https://app.dewroute.com
APP_PUBLIC_URL=https://app.dewroute.com
API_PUBLIC_URL=https://api.dewroute.com
USE_SECURE_COOKIES=true

JWT_ACCESS_SECRET=<64+ random chars>
JWT_REFRESH_SECRET=<different 64+ random chars>

SUPERADMIN_MOBILE=<your login mobile>
SUPERADMIN_PASSWORD=<strong password>

JOB_TRIGGER_TOKEN=<random token for cron auth>

# Providers — leave as mock until you have live keys, then switch:
PAYMENT_PROVIDER=mock          # -> razorpay when keys are ready
MESSAGING_PROVIDER=mock        # -> chatico when Chatico creds + templates ready
CAPTCHA_PROVIDER=mock          # -> turnstile when site+secret keys are ready
```

Generate secrets with: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.

Click **Save**, then **Restart** the app.

---

## 8. Run database migrations + seed (once)

Open cPanel → **Terminal** (or SSH):

```bash
source /home/<cpuser>/nodevenv/nodeapps/dewroute-api/20/bin/activate   # the line cPanel gave you
cd ~/nodeapps/dewroute-api

# apply the schema
npx prisma migrate deploy

# create your super admin
node -r dotenv/config ./node_modules/@dewroute/api-seed 2>/dev/null || npx tsx prisma/seed.ts
```

If `tsx` isn't installed in production, run the seed once from your machine
against the same `DATABASE_URL`, or temporarily `npm install tsx` in the app root.

Then **Restart** the Node app.

---

## 9. Enable HTTPS (AutoSSL) + force redirect

1. cPanel → **SSL/TLS Status** → select `dewroute.com`, `app.dewroute.com`,
   `api.dewroute.com` → **Run AutoSSL**.
2. Force HTTPS: cPanel → **Domains** → toggle **Force HTTPS Redirect** for each,
   or add to each document root `.htaccess`:

   ```apache
   RewriteCond %{HTTPS} off
   RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   ```
   The API already sends HSTS via Helmet.

---

## 10. Cron jobs (nightly route reports + monthly billing)

DewRoute's jobs are **idempotent and re-runnable** and are triggered by a
**token-protected HTTP endpoint** (added in the route-report/billing batches), so
cPanel cron just needs to `curl` them.

cPanel → **Cron Jobs** → add:

```bash
# Nightly route-report generation — 03:00 IST every day
0 3 * * *  curl -fsS -X POST "https://api.dewroute.com/api/jobs/route-reports/run" -H "x-job-token: <JOB_TRIGGER_TOKEN>" >/dev/null 2>&1

# Monthly invoice + WhatsApp run — 04:00 IST on the 1st
0 4 1 * *  curl -fsS -X POST "https://api.dewroute.com/api/jobs/monthly-billing/run" -H "x-job-token: <JOB_TRIGGER_TOKEN>" >/dev/null 2>&1
```

Because cron on shared hosting can be flaky, the admin UI also exposes a manual
**"re-run for date"** button, and re-runs are safe (they skip completed items).

> **Multiple projects & cron:** each cron line targets its own project's URL and
> token, so DewRoute's cron never touches another project's jobs.

---

## 11. Backups & portability

- **DB backups:** cPanel → schedule regular dumps, or rely on Neon's built-in
  backups if external. Don't trust a single copy.
- **Portability:** DewRoute ships a `Dockerfile` (see `/infra`). To move to a VPS
  later: install Node + Postgres (or point at the same managed DB), `git clone`,
  `npm ci && npm run build && npx prisma migrate deploy`, run the API under
  **PM2**, and serve the two static bundles with **Nginx**. Same env vars, no
  code changes.

---

## 12. Post-deploy smoke test

```bash
curl -s https://api.dewroute.com/health                       # {"status":"ok",...}
# submit a test enquiry from https://dewroute.com and confirm it appears
# under Leads after logging in at https://app.dewroute.com
```

Log in at `https://app.dewroute.com` with the super-admin mobile/password you
seeded, create an institution, and you're live.

---

## Multi-project isolation checklist (recap)

- ✅ Own subdomains: `dewroute.com`, `app.`, `api.` — separate document roots.
- ✅ Own database + DB user (or external managed) — not shared with other apps.
- ✅ Own Node application root under `nodeapps/dewroute-api` with its own
  Passenger process/port and its own env vars.
- ✅ `.htaccess` files live only inside DewRoute's document roots.
- ✅ Cron lines call only DewRoute's URLs with DewRoute's token.
- ✅ Nothing in this guide edits or restarts your other projects.
```
