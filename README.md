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

The initial Prisma schema models instruments and courses. The API health endpoint is process-only. Database-backed catalog operations, authentication, administration, uploads, scheduling and PWA installation are upcoming milestones.

## Existing React prototype

The original React site remains available during the migration with `npm run dev`. The following template information is retained for the existing prototype.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh
