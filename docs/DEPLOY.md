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

Free tier note: the disk is **ephemeral**, so the seeded demo data **resets on each deploy**
(the app reseeds automatically on boot). For persistent data, switch to a paid plan and
uncomment the `disk:` block in `render.yaml` (mounts `/app/server/data`), and add a disk for
`/app/server/uploads` too.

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

## Environment
| Var | Purpose | Default |
|-----|---------|---------|
| `PORT` | Port to bind (hosts inject their own) | `4000` |
| `JWT_SECRET` | **Set this in production** — signs auth tokens | dev fallback |
| `DB_PATH` | SQLite file location | `server/data/campus.db` |

## Caveats
- **`better-sqlite3`** is a native module — the Dockerfile installs `python3/make/g++` so it
  compiles on the host (Render/Fly). Railway Nixpacks handles it too.
- **SQLite** is single-instance. It's perfect for a demo/single node; for multi-instance scale,
  migrate to Postgres (see `ROADMAP.md`, Phase 0).
- Uploaded files live on `server/uploads` (local disk) — mount a persistent volume there in prod,
  or move to S3/R2 (Phase 1).
