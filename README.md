# Lena Music Academy

See the [documentation index](doc/README.md) for the architecture decisions, implementation change records, and verification results.

## Foundation development

Install workspace dependencies with `npm install`. The new Angular public website and NestJS API run separately:

```sh
npm run dev:web
npm run dev:api
npm run build:academy
```

The website uses port 4200. The API exposes a health endpoint at `http://localhost:3000/api/v1/health`. The Angular app currently prerenders its initial public page and is a migration starting point.

For local database development, copy `.env.example` to `.env`, choose a local PostgreSQL password, and update the database URL to match. Then run:

```sh
docker compose up -d postgres
npm run db:validate -w @lena/api
npm run db:migrate -w @lena/api
```

The Prisma schema models instruments, courses, users, and sessions. The API requires `DATABASE_URL`; its health endpoint is process-only.

## First owner account

After running the database migrations, configure `OWNER_EMAIL`, `OWNER_NAME`, and `OWNER_PASSWORD` (at least 12 characters) in `.env`, or supply them to the local terminal environment. Run once:

```sh
npm run owner:create -w @lena/api
```

Remove the bootstrap password from the environment file after creating the account. Open `http://localhost:4200/login` after starting the frontend and API. The owner can create and manage staff accounts under `/admin/users`. Each account can change its password under `/account`.

Database-backed catalog operations, media uploads, scheduling, and PWA installation are upcoming milestones. See the [administration change record](doc/changes/2026-12-19-admin-auth.md) for implementation details.

## Existing React prototype

The original React site remains available during the migration with `npm run dev`. The following template information is retained for the existing prototype.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh
