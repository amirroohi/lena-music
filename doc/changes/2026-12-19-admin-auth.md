# Authentication and administration foundation

**Date:** 2026-12-19

**Status:** Implemented and verified through API integration tests; browser acceptance testing pending

## Purpose

Connect the NestJS application to PostgreSQL, establish browser authentication and role-based permissions, and give the academy owner a working Persian RTL administration interface for managing accounts.

## Implementation

| Area | Files and changes |
|---|---|
| Database | `apps/api/prisma/schema.prisma`, migration `20261219010000_users_sessions`, and `apps/api/src/database.service.ts` add account/session records, role enum, generated Prisma Client, and PostgreSQL adapter. |
| Authentication | `apps/api/src/auth/password.ts`, `auth.service.ts`, and `auth.controller.ts` implement salted scrypt password hashes, opaque random session tokens stored as hashes, expiration, login, account lookup, logout, and password change with session revocation. |
| Authorization | `apps/api/src/auth/permissions.ts` and `users.controller.ts` define default role permissions and enforce owner-only account management in the API. |
| API bootstrap | `apps/api/src/app.module.ts` and `main.ts` wire services, credential-aware CORS, no-store responses for authenticated routes and shutdown cleanup. |
| First owner | `apps/api/src/bootstrap-owner.ts` creates the first owner using environment configuration and serializes concurrent bootstrap attempts. |
| Dependencies and configuration | API `package.json`, root lockfile, `.env.example`, `.gitignore` add Prisma runtime dependencies, client generation commands, database/owner configuration, and generated-client exclusions. |
| Angular authentication | `apps/web/src/auth.service.ts`, `admin.guard.ts`, `login.component.ts`, and `account.component.ts` provide session lookup, login, logout, password changes, and guarded navigation. |
| Administration | `apps/web/src/admin.component.ts` and `users.component.ts` provide a dashboard, responsive sidebar, account creation, role assignment and account activation/deactivation. |
| Routing and design | `apps/web/src/app.config.ts`, `app.component.ts`, `main.server.ts`, and `styles.css` provide routing, public prerendering, client-rendered account/admin routes, Persian labels and responsive forms/tables. |

## Role model

Initial roles are fixed in the schema and their permission mapping is centralized in source code. The owner assigns receptionists, teachers and students and can activate/deactivate their accounts. The initial owner account is protected from role/status changes through the management API. Editable custom roles, email invitations, and automated password recovery remain future features.

| Role | Initial permissions |
|---|---|
| Owner | Admin access, user management, catalog management, schedule management |
| Receptionist | Admin access, catalog management, schedule management |
| Teacher | Own teaching schedule |
| Student | Own enrolled classes |

Catalog, scheduling and teaching features are future implementations. The permissions currently govern access to the administration and account-management functionality.

## API endpoints

| Method | Path (under `/api/v1`) | Access |
|---|---|---|
| POST | `/auth/login` | Valid account credentials |
| GET | `/auth/me` | Valid session |
| POST | `/auth/logout` | Same-origin request; revokes supplied session |
| POST | `/auth/password` | Valid session and current password; revokes account sessions |
| GET | `/admin/users` | Owner |
| POST | `/admin/users` | Owner |
| PATCH | `/admin/users/:id` | Owner; non-owner target only |

Browser sessions use HTTP-only, SameSite Strict cookies, with Secure cookies in production. Mutating browser requests require the configured web origin. Sessions expire after eight hours. Passwords and raw tokens are excluded from user responses. Login attempts are limited in memory for the initial single-instance backend. Before multi-instance deployment, move throttling into shared state and configure the trusted reverse proxy and production HTTPS origin. Angular reads current permission state from the backend and stores no session token in local storage.

## Local operation

1. Copy `.env.example` to `.env` and set a matching PostgreSQL password and `DATABASE_URL`.
2. Start PostgreSQL using `docker compose up -d postgres` and run `npm run db:migrate -w @lena/api`.
3. Configure `OWNER_EMAIL`, `OWNER_NAME` and a strong `OWNER_PASSWORD` of at least 12 characters; run `npm run owner:create -w @lena/api` once and remove the bootstrap password from `.env`.
4. Start `npm run dev:api` and `npm run dev:web` in separate terminals.
5. Open `/login` on port 4200. Owner accounts can manage users in `/admin/users`; all roles can use `/account` for password changes and logout.

The Angular application and NestJS API use the same-origin development proxy. Production routing must direct `/api/` to NestJS and serve Angular's `index.csr.html` fallback for `/login`, `/account`, and `/admin` routes. The public home page is prerendered.

## Verification

- Nx Angular and NestJS builds passed.
- Prisma schema validation passed.
- Development API startup through TSX and unauthenticated account-management rejection passed.
- Live PostgreSQL 17 integration passed in a disposable Docker container. Both migrations applied successfully, and the first owner was created.
- API integration verified unauthenticated access rejection, owner login, session lookup, cross-origin mutation rejection, staff creation, duplicate email handling, receptionist authorization denial, role change and session revocation, password change, account deactivation, owner protection, and logout.
- The temporary test database container was stopped after verification.

## Remaining work

- Dedicated teacher and student portals and resource-level schedule authorization.
- Owner-managed teacher, course, and instrument CRUD, media uploads, content management and scheduling.
- Custom role/permission editing, email invitations and password recovery.
- Production session maintenance, shared rate limiting if scaling to multiple instances, and frontend/browser acceptance testing.
