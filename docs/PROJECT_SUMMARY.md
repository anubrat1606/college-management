# CampusOS — College Management System (ERP)
**A full-stack, role-based campus management platform**

## 1. Overview
CampusOS is a multi-tenant College ERP that models a real academic hierarchy with **five roles** —
**University → College → HOD → Faculty → Student** — each with its own dashboard and permissions.
Access is **enforced on the backend** (every API route is guarded and scope-filtered by role) *and*
mirrored on the frontend (route guards + role-aware navigation) — i.e. genuine RBAC, not just hidden
buttons.

It's a single deployable web service: the Node/Express API also serves the compiled React app from the
same origin. The whole thing runs on Postgres, with durable file storage, and is packaged for one-click
cloud deployment.

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite 6, React Router v6, Tailwind CSS (token-driven theming), Recharts (charts), GSAP + ScrollTrigger + Lenis (landing animations), Motion, lucide-react, Axios |
| **Backend** | Node.js + Express, JWT auth, bcrypt (password hashing), express-rate-limit, express-async-errors |
| **Database** | PostgreSQL — `node-postgres` (pg) in production (Neon / Render), **PGlite** (embedded WASM Postgres) for local dev — same SQL dialect both sides |
| **File storage** | Pluggable: local disk by default, **S3-compatible** (AWS S3 / Cloudflare R2 / Backblaze B2) via `@aws-sdk/client-s3` when configured |
| **Documents** | `pdfkit` — server-generated PDF marksheets & payment receipts |
| **Uploads** | `multer` (memory storage → storage driver) |
| **Deployment** | Docker (multi-stage), `render.yaml` blueprint (one-click, provisions Postgres) |

## 3. Architecture
Clean layered backend:
```
routes → controllers → middleware (auth · RBAC · rate-limit) → data layer (store → db)
```
- **`db.js`** — async data layer that speaks Postgres over either `pg` (prod) or PGlite (dev), chosen by
  `DATABASE_URL`. Includes transaction support and a compatibility shim.
- **`store.js`** — ~50 scope-aware query functions (all data access + role scoping lives here).
- **`seed.js`** — deterministic demo-data generator (batched bulk inserts).
- Controllers are thin; RBAC is centralized in middleware; errors flow to a single handler.

## 4. Backend — modules & features
- **Auth & RBAC** — JWT (role + scope in the token), bcrypt passwords, `requireRole` guards, scope
  filtering in every query. 5-role hierarchy.
- **Admissions** — public application form (with document uploads), college review queue; **approve
  creates a student login**, reject closes it; public status tracking.
- **Attendance** — faculty create sessions and mark students; students get session-by-session history;
  HOD sees department aggregates.
- **Exams & Results** — HOD schedules exams, faculty enter marks, GPA/CGPA computed, **downloadable PDF
  marksheets**.
- **Fees & Finance** — invoices, mock payment gateway, **PDF receipts**, collected-vs-pending rollups for
  college & university.
- **Assignments** — faculty create + grade; students submit text and/or file attachments.
- **Timetable** — weekly slot builder with **conflict detection** (faculty/room clashes).
- **Leave management** — apply, review queue, approve/reject with notifications.
- **Library** — catalog, issue/return with copy tracking.
- **Staff & access management** — create faculty accounts, assign HODs, assign principals.
- **Notifications & activity feed**, **notice authoring/broadcast** with scope targeting.
- **File uploads** — avatars, submission attachments, admission documents (access-controlled serving;
  public route for avatars only).
- **CSV exports** across rosters and tables.
- **Security hardening** — rate limiting on login / password-reset / public forms; **token-based password
  reset** (single-use, 30-min expiry, no account-existence leak).

## 5. Frontend
- **Structure** — role-scoped page trees (`/university`, `/college`, `/hod`, `/faculty`, `/student`), a
  shared dashboard shell, protected routes, and a marketing **landing page** with full-page GSAP scroll
  animations.
- **Design system** — "Solid Futurism": a token-driven Tailwind theme (near-black + electric-lime accent),
  Clash Display / Satoshi / Space Mono type, light **and** dark mode, reusable UI kit (tables, modals,
  fields, toasts, KPI cards, charts).
- **UX** — auth-aware Home button, searchable/sortable/paginated tables, notification bell, profile &
  settings (edit name, avatar upload, change password), branded PDFs, responsive + accessible.

## 6. Data model (Postgres)
~25 tables: `universities, colleges, departments, users, courses, enrollments,
attendance_sessions/records, exams, exam_marks, results, fee_plans, invoices, payments, applications,
assignments, submissions, notices, notifications, activity_log, timetable_slots, leave_requests, books,
book_loans, files, password_resets`.

Seeded demo dataset: **1 university, 5 colleges, 15 departments, 60 faculty, 90 students**, plus courses,
attendance, exams, fees, admissions, and more.

## 7. Deployment & DevOps
- **Single-service Docker image** (builds the React app, serves it + the API on one port). No native
  modules → fast, compiler-free builds.
- **`render.yaml` blueprint** — one-click deploy that provisions a free Postgres and wires `DATABASE_URL`
  + `JWT_SECRET` automatically. (Neon documented as an always-free DB alternative.)
- Full `docs/DEPLOY.md` covering Render / Railway / Fly, environment variables, Postgres, and S3 storage.
- **Verified locally** end-to-end (all roles, reads/writes, transactions, PDFs, data persistence across
  restarts, uploads, auth flows). Fully deploy-ready; going live is a one-click Render step.

## 8. Running it
```bash
git clone https://github.com/anubrat1606/college-management
cd college-management && npm run install:all
npm run dev          # client + API; no database server needed (uses embedded PGlite)
```
**Demo accounts** (password: `password`): `university@campus.edu`, `college@campus.edu`,
`hod@campus.edu`, `faculty@campus.edu`, `student@campus.edu`.
