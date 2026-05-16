# NovelHive — Web Novel Platform

A responsive, SEO-friendly web novel platform for reading and publishing stories. Built with Next.js, NestJS, PostgreSQL, and TailwindCSS.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router) + TailwindCSS v4 |
| UI Components | shadcn/ui-style + Radix UI + lucide-react |
| Backend API | NestJS on Node.js 24 LTS |
| Database | PostgreSQL 16 |
| ORM | Prisma |
| Auth | Better Auth |
| Media | Cloudinary (MVP) |
| Monorepo | Turborepo + pnpm workspaces |
| Code Quality | Biome + Husky + Commitlint |

## Prerequisites

- Node.js 24 LTS
- pnpm 10+
- Docker and Docker Compose

## Getting Started

### 1. Clone and install

```bash
git clone <repo-url> web-novel-platform
cd web-novel-platform
pnpm install
```

### 2. Start infrastructure

```bash
docker compose -f infra/docker-compose.yml up -d
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env with your values (DATABASE_URL, BETTER_AUTH_SECRET, etc.)
```

Security and platform hardening configuration now also lives in `.env`:
- `CORS_ALLOWED_ORIGINS` for additional trusted frontend origins
- `RATE_LIMIT_*` values for auth, publishing, uploads, and search throttles
- `SENTRY_DSN` for optional error-tracking hook wiring

### 4. Run database migrations

```bash
pnpm db:migrate
```

### 5. Seed the database

```bash
pnpm db:seed
```

### 6. Start development

```bash
pnpm dev
```

This starts:
- **Web** at http://localhost:3000
- **API** at http://localhost:3001
- **Worker** scheduled loop for chapter promotion and feed score refresh

## Project Structure

```
apps/
  web/          # Next.js frontend
  api/          # NestJS API
  worker/       # Scheduled jobs
packages/
  auth/         # Better Auth config
  database/     # Prisma schema, migrations, seeds
  config/       # Shared env validation
  contracts/    # DTOs, Zod schemas, API types
  ui/           # Shared UI components
  media/        # Storage adapters (Cloudinary, S3)
  emails/       # Email templates and adapter
  logger/       # Structured logging
  typescript-config/  # Shared tsconfig presets
```

## Scripts

| Command | Description |
|---------|------------|
| `pnpm dev` | Start all apps in dev mode |
| `pnpm build` | Build all apps |
| `pnpm lint` | Run Biome linter |
| `pnpm format` | Format with Biome |
| `pnpm format:check` | Check formatting |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm test` | Run tests |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:seed` | Seed the database |

## Security Notes

- The Nest API applies request IDs, structured exception handling, API security headers, and fixed-window rate limiting for publishing, uploads, and search.
- The Better Auth route in `apps/web` has its own auth-focused rate limit to protect login and registration endpoints.
- Next.js responses ship baseline browser security headers through `next.config.ts`.

## Container Images

API and worker Dockerfiles now live in:
- `apps/api/Dockerfile`
- `apps/worker/Dockerfile`

Both images now use multi-stage builds:
- `prod-deps` installs production dependencies only
- `builder` performs the full workspace build
- `runner` copies only production dependencies plus compiled outputs

Runtime entrypoints:
- API local production bootstrap: `apps/api/scripts/start-prod.cjs`
- Worker local production bootstrap: `apps/worker/scripts/start-prod.cjs`
- Worker container entrypoint: `dist/apps/worker/src/main.js`

Build commands:

```bash
docker build -f apps/api/Dockerfile -t novelhive-api .
docker build -f apps/worker/Dockerfile -t novelhive-worker .
```

Run commands:

```bash
docker run --env-file .env -p 3001:3001 novelhive-api
docker run --env-file .env novelhive-worker
```

These images build from the workspace root so shared packages remain available during `pnpm --filter` builds.

## Documentation

- [DESIGN.md](./DESIGN.md) — UI/product design source of truth
- [ARCHITECT.md](./ARCHITECT.md) — Architecture specification
- [docs/progress/](./docs/progress/) — Implementation progress tracking
