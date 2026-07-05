# CampusOS — Production Roadmap

From **seeded demo prototype** → **real-world College ERP / Student Information System**.

## Where we are today
- Full-stack: React (Vite) SPA + Node/Express REST API + **SQLite** (seeded, resets on reseed).
- JWT auth + **RBAC** across 5 roles (University, College, HOD, Faculty, Student).
- 12 working modules: live attendance, exams + PDF marksheets, fees + PDF receipts + finance
  dashboards, admissions (apply → approve → login), assignments, timetable builder (conflict
  detection), leave workflow, library (borrow/return), notifications + activity feed, notice
  broadcast, profile/settings, searchable/paginated tables + CSV export.
- Cinematic landing page.

**What makes it a demo, not production:** in-memory-style seed data (not real records), mock
payments, no email/SMS, no file uploads, dev-grade auth (no refresh/reset/verify/2FA), no tests,
no deployment/monitoring, and it's missing the deep operational modules real institutions run on.

---

## Phase 0 — Production foundation (do first; non-negotiable)
The unglamorous layer that separates a demo from a system.

**Data & infra**
- Migrate SQLite → **PostgreSQL** with an ORM + migrations (**Prisma** or **Drizzle**). Real
  schema, constraints, indexes, foreign keys, soft-deletes, `createdAt/updatedAt/createdBy`.
- Config via `.env` + a secrets manager; separate dev/staging/prod.
- **Docker** + **docker-compose**; deploy to Render/Railway/Fly/AWS; **GitHub Actions CI/CD**.
- Automated **backups** + restore drills; connection pooling; Redis for cache/queues.

**Auth & security (real)**
- Short-lived access token + **refresh token** in httpOnly cookies; "log out all devices."
- **Email verification**, **password reset**, password policy, account lockout + **rate limiting**
  (brute-force), optional **2FA (TOTP)**.
- `helmet`, strict CORS, **Zod validation on every endpoint**, CSRF protection, request-size limits.
- Full **audit log** (who/what/when/before-after), immutable, exportable.
- SSO later (Google Workspace / Microsoft 365 via OAuth2/SAML).

**Quality & ops**
- Tests: **Vitest** (unit), **supertest** (API/RBAC), **Playwright** (E2E); coverage gate in CI.
- **Sentry** (errors), structured logging (pino), uptime + metrics (Prometheus/Grafana).
- **OpenAPI/Swagger** docs; API versioning; pagination + N+1 fixes.

---

## Phase 1 — The "real" integrations (turns features live)

**Payments (replace the mock)**
- **Razorpay/Stripe**: payment intents, **webhooks** for confirmation, idempotency keys, refunds,
  reconciliation, ledger. Fee **installments**, late fees, scholarships/discounts, **GST/tax**,
  official numbered receipts.

**Communications**
- **Transactional email** (Resend/SendGrid/SES): welcome, admission approved, receipts, password
  reset, leave decisions, notice broadcasts, fee-due reminders, digests.
- **SMS/WhatsApp** (Twilio/MSG91): OTP login, alerts, attendance-shortage warnings.
- **Real-time** via WebSockets (Socket.io): live notification bell, live attendance, chat.

**Files & documents**
- **Object storage** (S3 / Cloudflare R2) with signed URLs, type/size validation, virus scan:
  assignment submissions, profile photos, **admission documents** (marksheets, ID), study material.
- Document generation: branded transcripts, **ID cards**, bonafide/character certificates, hall
  tickets, report cards, fee receipts — with **QR verification** and optional digital signature.

---

## Phase 2 — Academic depth (what a real SIS does)
- **Academic calendar**: sessions/years, semesters/terms, holidays, exam windows.
- **Course catalog**: prerequisites, credits, sections, capacity, **enrollment/add-drop windows**.
- **Gradebook**: weighted components (assignment/quiz/mid/final), grade scales, **credit-weighted
  GPA/CGPA**, transcripts, grade appeals/revaluation.
- **Attendance 2.0**: per-period, **QR/RFID/biometric** capture, leave-adjusted %, shortage
  condonation, parent alerts.
- **Timetable**: constraint-based auto-generation, room/lab allocation, substitutions.
- **Online exams/quizzes**: question banks, randomization, timers, basic proctoring, auto-grading;
  seating plans + invigilation for offline.
- **Assignments+**: rubrics, plagiarism check, peer review, extensions.
- **Mini-LMS**: course content, lectures/resources, discussion forums, live-class links (Zoom/Meet).

---

## Phase 3 — Operational modules (the rest of the institution)
- **Admissions (full)**: application forms, entrance scores, **merit lists**, counseling/seat
  allotment, document verification, pay-on-admission.
- **Student lifecycle**: enrollment → promotion → transfer → **alumni** / dropout / re-admission.
- **HR & Payroll**: staff records, leave balances, **payroll**, appraisals, recruitment.
- **Finance/Accounting**: fee heads, budgets, income/expense, scholarships, refunds, reports, audit.
- **Hostel**: room allocation, mess, hostel fees, in/out register, complaints.
- **Transport**: routes/vehicles/drivers, **GPS tracking**, student mapping, transport fees.
- **Library (full)**: ISBN catalog, reservations, **fines**, e-books/digital library.
- **Parent/Guardian portal**: linked accounts — attendance, results, fees, notices.
- **Certificates + verification**: public "verify certificate" via QR/serial (optionally
  blockchain-anchored).
- Grievance/complaint system, events/clubs, inventory/assets, health/infirmary records.

---

## Phase 4 — Analytics, compliance, scale
- **BI dashboards**: trends, cohort analysis, **at-risk-student** detection, custom report builder,
  scheduled exports (Excel/PDF).
- **Compliance/accreditation** reports (e.g. NAAC/AICTE/UGC/NIRF), data retention policies.
- **Privacy** (GDPR/India DPDP): consent, data export, right-to-erasure.
- **Multi-tenancy** (host many institutions) if going SaaS; per-tenant branding.
- **Mobile**: PWA now, **React Native** app later (push notifications).
- **i18n / localization / timezones**.

---

## Suggested execution order
1. **Phase 0** (Postgres + real auth + deploy + tests) — foundation everything else needs.
2. **Payments + Email/SMS + File uploads** (Phase 1) — makes fees, admissions, assignments *real*.
3. **Gradebook + Academic calendar + Attendance 2.0** (Phase 2) — core academic value.
4. **Parent portal + Admissions(full) + Certificates + HR/Payroll** (Phase 3).
5. **Analytics + compliance + mobile + multi-tenancy** (Phase 4).

## First concrete milestone (2–3 focused steps)
- Swap SQLite → Postgres via Prisma with migrations (keep the same `store.js` API surface).
- Add refresh tokens + email verification + password reset + rate limiting.
- Wire Razorpay/Stripe for one fee flow end-to-end (intent → webhook → receipt), replacing the mock.
- Add file upload (R2/S3) for assignment submissions + admission documents.
- Stand up CI (tests + build) and deploy to a staging URL.
