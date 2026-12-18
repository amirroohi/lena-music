# Angular and NestJS foundation

**Date:** 2026-12-19

**Commit:** `4db8f21` — Initialize Angular and NestJS academy foundation

**Architecture:** [Agreed architecture decision](../architecture.md)

## Purpose

Begin migrating the React prototype to the agreed Angular, NestJS, PostgreSQL, Prisma and Nx architecture. Establish a buildable frontend and backend alongside the existing website.

## Changes by area

### Workspace and dependencies

| File | Change |
|---|---|
| [`package.json`](../../package.json) | Added npm workspaces for `apps/*`, Nx 24.1.1 and commands for frontend/API development and combined builds. |
| [`package-lock.json`](../../package-lock.json) | Locked the newly installed workspace dependencies alongside the existing React dependencies. |
| [`nx.json`](../../nx.json) | Added workspace configuration and build caching with project-local output directories. |
| [`.gitignore`](../../.gitignore) | Excluded local environment files, Angular/Nx caches and TypeScript build metadata. |

### Angular frontend

| File | Change |
|---|---|
| [`apps/web/package.json`](../../apps/web/package.json) | Declared Angular 21, Angular CLI, SSR and TypeScript dependencies. |
| [`apps/web/angular.json`](../../apps/web/angular.json) | Configured application build, static prerendering and development server. |
| [`apps/web/tsconfig.json`](../../apps/web/tsconfig.json) | Enabled strict TypeScript and template checking. |
| [`apps/web/proxy.conf.json`](../../apps/web/proxy.conf.json) | Routes development `/api/**` requests to NestJS on port 3000. |
| [`apps/web/src/index.html`](../../apps/web/src/index.html) | Added Persian language, RTL, title, description and viewport metadata. |
| [`apps/web/src/main.ts`](../../apps/web/src/main.ts) | Added browser application bootstrap. |
| [`apps/web/src/main.server.ts`](../../apps/web/src/main.server.ts) | Added server bootstrap and prerender route definition. |
| [`apps/web/src/app.config.ts`](../../apps/web/src/app.config.ts) | Configured Angular routing and client hydration. |
| [`apps/web/src/app.component.ts`](../../apps/web/src/app.component.ts) | Added initial public application layout and router outlet. |
| [`apps/web/src/home.component.ts`](../../apps/web/src/home.component.ts) | Added a minimal Persian academy homepage. |
| [`apps/web/src/styles.css`](../../apps/web/src/styles.css) | Introduced foundation color, spacing, typography and responsive layout tokens. |

The public homepage is currently prerendered at build time. Dynamic content rendering, the admin portal, PrimeNG and PWA installation are future implementation milestones.

### NestJS backend

| File | Change |
|---|---|
| [`apps/api/package.json`](../../apps/api/package.json) | Declared NestJS 11, Prisma 7, TypeScript, development/build commands and database commands. |
| [`apps/api/tsconfig.json`](../../apps/api/tsconfig.json) | Configured strict TypeScript, CommonJS output and decorator metadata. |
| [`apps/api/src/main.ts`](../../apps/api/src/main.ts) | Bootstraps NestJS, loads root environment configuration, sets the API prefix and local CORS origin. |
| [`apps/api/src/app.module.ts`](../../apps/api/src/app.module.ts) | Registers the initial health controller. |
| [`apps/api/src/health.controller.ts`](../../apps/api/src/health.controller.ts) | Provides a process health endpoint at `GET /api/v1/health`. |

The health endpoint returns the API service status. Database connectivity and business operations are not yet part of that endpoint.

### PostgreSQL and Prisma

| File | Change |
|---|---|
| [`compose.yaml`](../../compose.yaml) | Configured PostgreSQL 17 with a persistent Docker volume, health check, configurable credentials and local-only port binding. |
| [`.env.example`](../../.env.example) | Documents the local database name, user, password placeholder, connection URL, API port and web origin. |
| [`apps/api/prisma.config.ts`](../../apps/api/prisma.config.ts) | Configured schema/migration paths and database URL loading. |
| [`apps/api/prisma/schema.prisma`](../../apps/api/prisma/schema.prisma) | Added `Instrument` and `Course` entities with UUIDs, unique slugs, a course publication flag, timestamps and an instrument foreign key. |
| [`migration.sql`](../../apps/api/prisma/migrations/20261219000000_initial_catalog/migration.sql) | Added the initial catalog migration with tables, indexes and referential integrity. |
| [`migration_lock.toml`](../../apps/api/prisma/migrations/migration_lock.toml) | Records PostgreSQL as the migration provider. |

```mermaid
erDiagram
    INSTRUMENT ||--o{ COURSE : categorizes
    INSTRUMENT {
        uuid id PK
        string slug UK
        string name
    }
    COURSE {
        uuid id PK
        string slug UK
        string title
        string description
        boolean published
        uuid instrumentId FK
        datetime createdAt
        datetime updatedAt
    }
```

The initial schema establishes the catalog relationship. Full scheduling, teacher/student profiles, RBAC, enrollment, content and media models will be added through future migrations.

### Development documentation

[`README.md`](../../README.md) gained workspace setup, local database configuration and information about the existing React prototype.

## Running the foundation

From the repository root, install locked dependencies using `npm ci`.

Run the frontend and API in separate terminals.

```powershell
npm.cmd run dev:web
npm.cmd run dev:api
```

- Angular website: `http://localhost:4200`
- NestJS API: `http://localhost:3000/api/v1/health`

Use `npm.cmd run build:academy` to build both projects with Nx. Use `npm.cmd run dev` for the existing React prototype.

For database development, create a local `.env` from `.env.example`, replace the placeholder password and update `DATABASE_URL` to match, then start the PostgreSQL service and apply the migration.

```powershell
docker compose up -d postgres
npm.cmd run db:validate -w @lena/api
npm.cmd run db:migrate -w @lena/api
```

## Verification results

| Check | Result |
|---|---|
| Angular production build | Passed; one public route prerendered |
| Persian homepage in generated HTML | Passed |
| NestJS TypeScript build | Passed |
| Nx combined frontend/API build | Passed |
| API health request | HTTP success with `{"status":"ok","service":"lena-academy-api"}` |
| Prisma schema validation | Passed |
| Prisma SQL diff against empty schema | Checked against initial migration |
| Docker Compose configuration validation | Passed |
| Existing React production build | Passed |
| Git diff whitespace check | Passed |
| Live PostgreSQL migration | Pending; Docker engine was unavailable |

Installed versions during verification included Angular core 21.2.28, NestJS 11.2.14, Prisma 7.10.1 and TypeScript 5.9.3. See the lockfile for the complete resolved dependency versions.

## Remaining work

- Verify the initial migration against a running PostgreSQL instance and implement runtime database access.
- Implement authentication, users, roles and permissions.
- Build the owner administration portal and database-backed course/teacher management.
- Add hosted media storage, upload verification and dynamic content management.
- Implement availability, class recurrence, sessions, enrollment and conflict prevention.
- Complete the dynamic public website, design system, SEO/GEO and PWA installation.
- Add future Capacitor mobile applications when required.
