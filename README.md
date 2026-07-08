# CampusOS — College Management System

A full-stack **College Management System (ERP)** with **role-based access control (RBAC)** across five roles:
**University → College → HOD → Faculty → Student**. Built with **React (Vite)** + **Node.js (Express)** on a
**SQLite** database, seeded with rich dummy data, and designed with a premium data-dense dashboard UI
(light + dark mode).

> Access is enforced on the **backend** (JWT carries role + scope; every route is guarded and scope-filtered)
> **and** the **frontend** (route guards + role-aware navigation). It is real RBAC — not just hidden buttons.

## Deploy (free)

The whole app runs as **one service** — Express serves the built React client and the API from the
same origin. Deploy it free on **Render** in one click:

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/anubrat1606/college-management)

Sign in with GitHub → it reads `render.yaml`, builds the Docker image, and gives you a public URL.
Full guide (Render / Railway / Fly, env vars, persistence): [docs/DEPLOY.md](docs/DEPLOY.md).

---

## RBAC hierarchy

```
University (super-admin)   — oversees ALL colleges
   └── College (principal) — oversees departments in ONE college
          └── HOD          — oversees ONE department
                 └── Faculty — teaches courses in ONE department
                        └── Student — sees only their own academic record
```

| Role | Can see | Can do |
|------|---------|--------|
| **University** | All colleges, system KPIs, finance, admissions, activity | CRUD colleges, system analytics, broadcast notices |
| **College** | Own college: departments, faculty, students, finance | CRUD departments, review admissions, finance rollups, notices |
| **HOD** | Own department: courses, faculty, students, exams, results | CRUD courses, schedule exams, edit grades, dept notices |
| **Faculty** | Own courses & students | Take attendance, enter exam marks, create/grade assignments |
| **Student** | Own record only | Courses, attendance, results + PDF marksheet, fees + payment, assignments, timetable, notices |

---

## Features

- **Auth & RBAC** — JWT login, role-based redirect, backend-enforced scope on every route
- **Live attendance** — faculty mark per-session present/absent/late; aggregated to percentages
- **Exams & grades** — HOD schedules exams, faculty enter marks, students download **branded PDF marksheets**
- **Fees & finance** — students pay invoices online + **PDF receipts**; college/university finance dashboards
- **Admissions** — public "Apply for admission" form → college review queue → approval creates a real student login
- **Assignments** — faculty create & grade; students submit and track feedback
- **Timetable builder** — HOD schedules classes on a weekly grid; **clashes (double-booked faculty / room) are rejected** with a reason; faculty & students get a real timetable
- **Leave management** — students & faculty request time off; HOD reviews an approve/reject queue; applicants are notified
- **Library** — college manages a book catalog; students browse, borrow and return; copy counts tracked with issue/return loans
- **Engagement** — notification bell (unread badge), scoped activity feed, notice authoring/broadcast
- **Profile & settings** — editable profile, change password, dark-mode toggle
- **Polished tables** — searchable, sortable, paginated rosters with **CSV export**; charts, skeletons, empty states, toasts
- **Cinematic landing page** at `/` — a dark-luxe "Obsidian Aurora" marketing site (Clash Display + Satoshi, WebGL 3D hero, GSAP scroll storytelling, glass bento) code-split so its 3D/animation weight never touches the app bundle

---

## Demo accounts

All accounts use the password **`password`**. Use the quick-select buttons on the login screen.

| Role | Email |
|------|-------|
| University | `university@campus.edu` |
| College | `college@campus.edu` |
| HOD | `hod@campus.edu` |
| Faculty | `faculty@campus.edu` |
| Student | `student@campus.edu` |

New students can also be created live via **Apply for admission** on the login screen → approve as College.

---

## Tech stack

**Frontend** — React 18, Vite, React Router v6, Tailwind CSS, Recharts, Lucide icons, Axios
**Backend** — Node.js, Express, JSON Web Tokens, bcryptjs, **better-sqlite3** (persistent DB), **pdfkit** (PDFs)

Design system (via the `ui-ux-pro-max` skill): *Data-Dense Dashboard* style — primary `#2563EB`,
accent `#059669`, Fira Sans / Fira Code typography, WCAG-AA, full dark mode.

Data persists in `server/data/campus.db` (git-ignored). Reseed anytime with `npm --prefix server run reset-db`.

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
│       ├── data/           # schema.sql + db.js (SQLite) + seed.js (dummy data) + store.js (scope-aware queries)
│       ├── lib/            # marksheet.js + receipt.js (pdfkit PDF generators)
│       ├── middleware/     # auth.js (JWT) + rbac.js (role/scope guards)
│       ├── controllers/    # auth, dashboard, colleges, departments, users, courses, academics,
│       │                   # attendance, exams, finance, admissions, assignments, engagement, notices
│       └── routes/         # guarded route table
└── client/                 # React + Vite SPA
    └── src/
        ├── context/        # AuthContext (JWT session)
        ├── routes/         # ProtectedRoute (role guard)
        ├── components/     # layout shell (+ notification bell), UI kit, charts
        └── pages/          # university / college / hod / faculty / student / shared
```

## Notes

- **Dummy data** is generated deterministically in `server/src/data/seed.js` and inserted into SQLite on
  first boot. Data **persists** across restarts in `server/data/campus.db`. Reseed with
  `npm --prefix server run reset-db`.
- Seeded: 1 university, 5 colleges, 15 departments, 45 faculty, 90 students, 75 courses, ~4,300 attendance
  records, exams + marks, invoices/payments, assignments/submissions, notices, notifications, activity.

---

Built with React + Node.js · UI crafted with the ui-ux-pro-max design system.
