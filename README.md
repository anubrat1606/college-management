# CampusOS — College Management System

A full-stack **College Management System** with **role-based access control (RBAC)** across four roles:
**University → College → HOD → Student**. Built with **React (Vite)** + **Node.js (Express)**, seeded with
dummy data, and designed with a premium data-dense dashboard UI (light + dark mode).

> Access is enforced on the **backend** (JWT carries role + scope; every route is guarded and scope-filtered)
> **and** the **frontend** (route guards + role-aware navigation). It is real RBAC — not just hidden buttons.

---

## RBAC hierarchy

```
University (super-admin)   — oversees ALL colleges
   └── College (principal) — oversees departments in ONE college
          └── HOD          — oversees ONE department
                 └── Student — sees only their own academic record
```

| Role | Can see | Can do |
|------|---------|--------|
| **University** | All colleges, aggregate KPIs, all departments/faculty/students | CRUD colleges, system-wide analytics |
| **College** | Own college: departments, faculty, students | CRUD departments, manage college roster |
| **HOD** | Own department: courses, faculty, students, results | CRUD courses, edit student grades |
| **Student** | Own record only | View courses, attendance, results, timetable, notices |

---

## Demo accounts

All accounts use the password **`password`**. Use the quick-select buttons on the login screen.

| Role | Email |
|------|-------|
| University | `university@campus.edu` |
| College | `college@campus.edu` |
| HOD | `hod@campus.edu` |
| Student | `student@campus.edu` |

---

## Tech stack

**Frontend** — React 18, Vite, React Router v6, Tailwind CSS, Recharts, Lucide icons, Axios
**Backend** — Node.js, Express, JSON Web Tokens, bcryptjs (in-memory seeded data store)

Design system (via the `ui-ux-pro-max` skill): *Data-Dense Dashboard* style — primary `#2563EB`,
accent `#059669`, Fira Sans / Fira Code typography, WCAG-AA, full dark mode.

---

## Getting started

```bash
# 1. install everything (root, server, client)
npm run install:all

# 2. run both API (:4000) and client (:5173) together
npm run dev
```

Then open **http://localhost:5173** and sign in with any demo account above.

Run pieces individually if you prefer:

```bash
npm run server   # Express API on http://localhost:4000
npm run client   # Vite dev server on http://localhost:5173
```

> The client dev server proxies `/api` → `http://localhost:4000`, so no CORS/env setup is needed locally.

---

## Project structure

```
college-management/
├── server/                 # Express REST API
│   └── src/
│       ├── data/           # seed.js (dummy data) + store.js (in-memory, scope-aware)
│       ├── middleware/     # auth.js (JWT) + rbac.js (role/scope guards)
│       ├── controllers/    # auth, dashboard, colleges, departments, users, courses, academics, notices
│       └── routes/         # guarded route table
└── client/                 # React + Vite SPA
    └── src/
        ├── context/        # AuthContext (JWT session)
        ├── routes/         # ProtectedRoute (role guard)
        ├── components/     # layout shell, UI kit, charts
        └── pages/          # university / college / hod / student / shared
```

## Notes

- **Dummy data** is generated deterministically in `server/src/data/seed.js` and held in memory —
  it resets on server restart (intended for this demo). Swapping in MongoDB/SQLite later only touches
  `store.js`.
- Data seeded: 1 university, 5 colleges, 15 departments, ~60 faculty, 90 students, courses,
  enrollments, attendance and results.

---

Built with React + Node.js · UI crafted with the ui-ux-pro-max design system.
