# Enterprise Database Setup

SchoolCore supports two storage modes:

- `STORAGE_DRIVER=json`: zero-setup local development using `data/schoolcore.local.json`
- `STORAGE_DRIVER=postgres`: production-ready PostgreSQL using `database/schema.sql`

The PostgreSQL schema includes enterprise tables for schools, campuses, users, RBAC-backed sessions, students, staff, academics, finance, library, logistics, inventory, compliance, audit logs, and risk signals.

## Local PostgreSQL With Docker

```powershell
docker compose up --build
```

The `postgres` service initializes with:

- `database/schema.sql`
- `database/seed.sql`

The app is then available at `http://127.0.0.1:4173`.

## Manual PostgreSQL Setup

Create a database, then run:

```powershell
psql $env:DATABASE_URL -f database/schema.sql
psql $env:DATABASE_URL -f database/seed.sql
```

Set:

```env
STORAGE_DRIVER=postgres
DATABASE_URL=postgresql://user:password@host:5432/database
DATABASE_SSL=false
RUN_MIGRATIONS=true
RUN_SEED=true
```
