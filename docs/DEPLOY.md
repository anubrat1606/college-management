# Deploying CampusOS

The app ships as **one service**: the Express server serves the REST API **and** the built
React client from the same origin (so there's no CORS/URL config to manage). This was verified
locally — `/` serves the app, `/api/*` serves the API, and SPA routes fall back to `index.html`.

**Database.** The data layer speaks Postgres. Set `DATABASE_URL` in production to a managed
Postgres (Neon / Render / Supabase) and data persists across redeploys. With **no** `DATABASE_URL`
(local dev), it uses **PGlite** — an embedded Postgres (WASM) persisted to `server/data` — so dev
needs no database server and the SQL dialect matches production exactly.

**Demo logins** (all password `password`): `university@`, `college@`, `hod@`, `faculty@`,
`student@` — all `@campus.edu`.

---

## Option A — Render (recommended, one-click)
Uses `render.yaml` (Docker) at the repo root.

1. Push to GitHub (already done).
2. Go to **https://render.com** → sign in with GitHub.
3. **New + → Blueprint** → pick the `college-management` repo → **Apply**.
   Render reads `render.yaml`, builds the Dockerfile, and generates a `JWT_SECRET` for you.
4. Wait for the build → you get a public URL like `https://campusos.onrender.com`.
   Health check: `GET /api/health`.

The Blueprint provisions a **free Render Postgres** and wires `DATABASE_URL` automatically, so data
persists across redeploys out of the box. (Render's free Postgres expires after 30 days — for an
always-free DB, use Neon instead; see **Persistence** below.)

## Option B — Railway (no Docker needed)
Railway's Nixpacks uses the root `build` / `start` scripts.

1. **https://railway.app** → New Project → Deploy from GitHub → this repo.
2. Add a **Postgres** plugin (Railway gives you `DATABASE_URL`), and set **`JWT_SECRET`**.
3. Railway runs `npm run build` then `npm start`; it injects `PORT` automatically.

## Option C — Fly.io (Dockerfile)
```bash
fly launch --now            # detects the Dockerfile; pick a name/region
fly secrets set JWT_SECRET=$(openssl rand -hex 32)
fly postgres create         # then attach it — sets DATABASE_URL automatically:
fly postgres attach <db-app-name>
fly deploy
```

---

## Run the production build locally
```bash
npm --prefix client install && npm --prefix client run build   # build the SPA
npm --prefix server install
JWT_SECRET=dev-secret PORT=4000 node server/src/index.js        # serves app + API on :4000
# open http://localhost:4000
```

## Persistence — Postgres (free, always-on with Neon)

Production data lives in Postgres, so it survives redeploys and scales to multiple web instances.
Point the app at any Postgres by setting `DATABASE_URL`.

**Option 1 — Render Postgres (one-click via `render.yaml`).** The Blueprint already provisions it
and injects `DATABASE_URL`. Nothing to do. (Free tier expires after 30 days.)

**Option 2 — Neon (recommended, free forever, no card).**
1. Create a project at **https://neon.tech** → copy the connection string
   (`postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`).
2. Set it as `DATABASE_URL` on your host (Render → Environment). On Render, remove the managed DB
   from `render.yaml` (or just override the var) so it uses Neon instead.
3. Redeploy. First boot seeds the demo data; after that your real data persists.

> Verify: log in, add a college, redeploy — the college is still there. (Verified locally against
> PGlite, the same Postgres engine, incl. writes, transactions, and a restart.)

### Uploaded files (avatars / submissions / admission docs)
By default files are written to local disk (`server/uploads`), which is ephemeral on free hosts.
For durable, shared storage, set `S3_BUCKET` + credentials and the app writes to any S3-compatible
store — **AWS S3**, **Cloudflare R2**, or **Backblaze B2** (all have free tiers):

| Var | Notes |
|-----|-------|
| `S3_BUCKET` | bucket name (enables S3 mode) |
| `S3_ENDPOINT` | set for R2/B2/MinIO; **omit for AWS S3** |
| `S3_REGION` | `auto` for R2; your region for S3/B2 |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | access keys scoped to the bucket |

Leave `S3_BUCKET` unset to keep using local disk.

## Environment
| Var | Purpose | Default |
|-----|---------|---------|
| `PORT` | Port to bind (hosts inject their own) | `4000` |
| `JWT_SECRET` | **Set this in production** — signs auth tokens | dev fallback |
| `DATABASE_URL` | Postgres connection string. Unset → embedded PGlite (local dev) | unset |
| `PGSSL` | Set to `disable` for a local non-SSL Postgres | ssl on |
| `DB_PATH` | PGlite data directory (only when `DATABASE_URL` is unset) | `server/data/campus-pg` |

## Caveats
- **No native modules** — `node-postgres` is pure JS and PGlite ships a prebuilt WASM binary, so the
  image builds fast with no compilers.
- The app **seeds on first boot** only when the DB is empty; existing data is never overwritten.
- For a fresh DB, run `npm --prefix server run reset-db` (wipes + reseeds).
