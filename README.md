# SchoolCore Enterprise

SchoolCore Enterprise is a publishable fullstack school management platform for multi-campus operations, admissions, academics, finance, staff, parent communication, logistics, library, inventory, compliance, and executive analytics.

The app ships with:

- Enterprise browser console in `index.html`, `styles.css`, and `app.js`
- Node.js backend API in `server.mjs`
- Password hashing, signed sessions, RBAC permissions, security headers, and audit logging
- Local JSON persistence for zero-setup development
- PostgreSQL schema and seed data for production deployments
- Docker, Docker Compose, and Render deployment configuration

## Enterprise Modules

- Multi-campus tenant profile and enterprise module health
- Student admissions, class allocation, attendance, behavior/risk indicators, and fee status
- Staff directory, payroll runs, leave requests, and role-based access
- Academic subjects, timetable, exams, results, GPA-ready records, and performance dashboards
- Finance invoices, expenses, payment provider readiness, and fee reminder queue
- Parent portal, notification queue, and communications outbox
- Library catalog, loans, return tracking, and fine calculations
- Hostel rooms, transport routes, vehicles, and pickup records
- Inventory assets, procurement approvals, and asset value tracking
- Compliance reports, document retention, audit trails, and risk signals

## Demo Access

The enterprise console signs in with the seeded super admin:

```text
admin@schoolcore.local
Admin@12345
```

Use these credentials for API login tests:

```http
POST /api/auth/login
```

## Quick Start

```powershell
npm install
npm run reset:data
npm run dev
```

Open:

```text
http://127.0.0.1:4173
```

By default, local enterprise data is stored in:

```text
data/schoolcore.local.json
```

## Verification

```powershell
npm run check
npm run verify
```

`npm run verify` starts an isolated local server, signs in, verifies protected enterprise endpoints, writes sample records, checks audit logs, and confirms private files are not exposed.

## Environment

Copy `.env.example` to `.env` and adjust values.

Use local JSON storage:

```env
STORAGE_DRIVER=json
```

Use PostgreSQL:

```env
STORAGE_DRIVER=postgres
DATABASE_URL=postgresql://user:password@host:5432/database
DATABASE_SSL=false
RUN_MIGRATIONS=true
RUN_SEED=true
JWT_SECRET=replace-with-a-long-random-secret
```

## Protected API Surface

- `POST /api/auth/login`
- `GET /api/health`
- `GET /api/bootstrap`
- `GET /api/enterprise/overview`
- `GET /api/enterprise/:collection`
- `GET /api/audit-logs`
- `GET /api/users`
- `POST /api/users`
- `PATCH /api/users/:userId/status`
- `PATCH /api/school`
- `POST /api/campuses`
- `GET /api/students`
- `POST /api/students`
- `PATCH /api/attendance/:studentId`
- `GET /api/staff`
- `GET /api/expenses`
- `GET /api/messages`
- `POST /api/messages`
- `POST /api/reminders/fees`

All enterprise routes except health and login require a signed bearer token.

## Docker Deployment

```powershell
docker compose up --build
```

This starts the app and PostgreSQL. The database initializes with:

- `database/schema.sql`
- `database/seed.sql`

Open:

```text
http://127.0.0.1:4173
```

## Production Notes

- Set `HOST=0.0.0.0` on hosted environments.
- Set a strong `JWT_SECRET`; never use the demo secret in production.
- Use `STORAGE_DRIVER=postgres` for persistent production deployments.
- Set `DATABASE_SSL=true` when your hosted PostgreSQL provider requires SSL.
- Keep `RUN_MIGRATIONS=true` only when startup migrations are part of your release process.
- Replace demo credentials and rotate seeded passwords before a real launch.
- Payment keys are represented in `.env.example` for Paystack, Flutterwave, and Stripe.
