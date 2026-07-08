# Deploying CampusOS

The app ships as **one service**: the Express server serves the REST API **and** the built
React client from the same origin (so there's no CORS/URL config to manage). This was verified
locally — `/` serves the app, `/api/*` serves the API, and SPA routes fall back to `index.html`.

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

Free tier note: the disk is **ephemeral** — but the DB persists across redeploys if you turn on
Litestream (see **Persistence** below). Without it, the seeded demo data reseeds on each deploy.

## Option B — Railway (no Docker needed)
Railway's Nixpacks uses the root `build` / `start` scripts.

1. **https://railway.app** → New Project → Deploy from GitHub → this repo.
2. Set a variable **`JWT_SECRET`** = a long random string.
3. Railway runs `npm run build` then `npm start`; it injects `PORT` automatically.
4. Add a persistent **Volume** mounted at `/app/server/data` (and `/app/server/uploads`) if you
   want data to survive redeploys.

## Option C — Fly.io (Dockerfile)
```bash
fly launch --now            # detects the Dockerfile; pick a name/region
fly secrets set JWT_SECRET=$(openssl rand -hex 32)
# optional persistence:
fly volumes create data --size 1
# then mount it at /app/server/data in fly.toml and redeploy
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

## Persistence — keep data across redeploys (free)

Free hosts have ephemeral disks, so by default the SQLite DB is recreated (and reseeded) on every
deploy. **Litestream** fixes this without any app changes: it continuously replicates the SQLite
file to an S3-compatible bucket and restores it on boot. The Docker image already bundles Litestream
and an entrypoint that does restore-then-replicate — you only provide a bucket + keys.

1. **Create a free bucket** (any S3-compatible store works):
   - **Cloudflare R2** — 10 GB free. Endpoint: `https://<accountid>.r2.cloudflarestorage.com`, region `auto`.
   - or **Backblaze B2** — 10 GB free. Endpoint: `https://s3.<region>.backblazeb2.com`.
   - or **AWS S3**.
   Create an API token / access key pair scoped to the bucket.
2. **Set these env vars** on the host (Render dashboard → Environment; already stubbed in `render.yaml`):

   | Var | Example |
   |-----|---------|
   | `LITESTREAM_BUCKET` | `campusos-db` |
   | `LITESTREAM_ENDPOINT` | `https://<accountid>.r2.cloudflarestorage.com` |
   | `LITESTREAM_REGION` | `auto` (R2) / your region (B2/S3) |
   | `LITESTREAM_ACCESS_KEY_ID` | *(from step 1)* |
   | `LITESTREAM_SECRET_ACCESS_KEY` | *(from step 1)* |

3. Redeploy. On first boot it seeds + starts replicating; on every deploy after, it **restores your
   real data** from the bucket first. Leaving `LITESTREAM_BUCKET` blank runs ephemeral (demo mode).

> Verify it: log in, add a college, trigger a redeploy — the college is still there.
> Note: this replicates the **database**. Uploaded files (`server/uploads`) are separate — move them
> to S3/R2 for full durability (Roadmap Phase 1). For a shared, multi-instance DB instead of
> single-node SQLite, migrate to Postgres (Roadmap Phase 0).

## Environment
| Var | Purpose | Default |
|-----|---------|---------|
| `PORT` | Port to bind (hosts inject their own) | `4000` |
| `JWT_SECRET` | **Set this in production** — signs auth tokens | dev fallback |
| `DB_PATH` | SQLite file location | `server/data/campus.db` |
| `LITESTREAM_*` | Enable durable replication (see Persistence) | off |

## Caveats
- **`better-sqlite3`** is a native module — the Dockerfile installs `python3/make/g++` so it
  compiles on the host (Render/Fly). Railway Nixpacks handles it too.
- **Litestream requires WAL mode** — the app already runs SQLite in WAL, so it works out of the box.
- **SQLite** is single-instance (one web instance). Perfect for a demo/single node; for horizontal
  scale migrate to Postgres (see `ROADMAP.md`, Phase 0).
