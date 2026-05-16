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

## Documentation

- [DESIGN.md](./DESIGN.md) — UI/product design source of truth
- [ARCHITECT.md](./ARCHITECT.md) — Architecture specification
- [docs/progress/](./docs/progress/) — Implementation progress tracking
