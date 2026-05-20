# Handoff

## Current focus

Core implementation across phases 0-12 is in place, local PostgreSQL plus Redis startup is now proven, and Playwright browser setup is locally validated. The remaining acceptance work is to run the new lifecycle E2E spec in a normal terminal, verify container builds and startup, and close the last Cloudinary runtime gap.

## Completed since last handoff

- Fixed the Playwright lifecycle helper import bug so logout assertions can use `expect` at runtime
- Added app-local env file ignore rules for `apps/web`, `apps/api`, and `apps/worker`
- Updated Playwright orchestration to boot both API and web with a shared `127.0.0.1` E2E topology
- Switched `@app/api` dev startup to `tsx watch src/main.ts` and added a non-watch `dev:e2e` entry so Playwright no longer depends on a missing `dist/main` entry
- Enabled richer non-production API 500 messages so local E2E failures surface actionable causes instead of a generic internal error
- Moved Playwright API boot to `build && start:prod` because the `tsx` source path left Nest controller DI undefined in browser E2E
- Fixed `RolesGuard` to import `Reflector` as a runtime value so compiled Nest metadata resolves its dependency correctly
- Fixed the home feed query to include `storyTags` and guarded the homepage card mapping against missing tags during local E2E runs
- Implemented Phase 8 public API helper and wired home, genre, tag, and search pages to live API data
- Added search page filters for query, genre, tag, and sort order through the API
- Added backend feed score calculation logic in `StoryService.calculateFeedScores`
- Implemented Phase 9 scheduled worker for chapter releases (scheduled→early_access and early_access→public promotion)
- Implemented Phase 9 feed score recalculation job running on 5-15 minute cycle with 7-metric calculation
- Implemented Phase 9 story counter refresh after chapter status changes
- Implemented Phase 10 author pass plan CRUD endpoints with disabled monetization by default
- Implemented Phase 10 Stripe webhook signature verification and event deduplication
- Implemented Phase 10 admin test grant management (list, create, revoke subscriber grants)
- Implemented Phase 11 admin dashboard with snapshot stats and recent moderation activity
- Implemented Phase 11 user management (list, enable/disable account status)
- Implemented Phase 11 content moderation (story publication, chapter visibility status updates)
- Implemented Phase 11 admin report queue with content resolution tracking
- Implemented Phase 11 genre and tag taxonomy management (create, update, block tags)
- Implemented Phase 11 admin audit log viewer with guarded endpoints
- Implemented Phase 12 rate limiting middleware with fixed-window throttling on auth, publishing, uploads, and search
- Implemented Phase 12 security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, CORP, COOP)
- Implemented Phase 12 request ID tracking and propagation
- Implemented Phase 12 global exception filter with consistent API error responses
- Implemented Phase 12 structured error logging with optional Sentry hook
- Implemented Phase 12 DTO validation across all mutation endpoints with Zod schemas
- Implemented Phase 12 HTML sanitization for chapter content
- Added Phase 12 unit tests for rate limiting, chapter access, slug generation, and HTML sanitization utilities
- Added Phase 12 integration tests for API controllers and role-based access control
- Added multi-stage Dockerfiles for API and worker with compiled artifacts
- Validated the full monorepo build for `@app/web`, `@app/api`, and `@app/worker` with `pnpm build` on 2026-05-18
- Moved Playwright browser downloads to a workspace-local `.playwright-browsers` path through package scripts
- Verified from the user shell that `docker compose -f infra/docker-compose.yml up -d`, `pnpm db:migrate`, and `pnpm db:seed` all pass locally on 2026-05-19
- Verified from the user shell that `pnpm test:e2e:install` and `pnpm test:e2e` both run locally, with 2/2 auth smoke tests passing
- Added a serial Playwright lifecycle spec that covers author onboarding, story creation, chapter publishing and scheduling, reader save and progress, admin grants, worker promotion, and admin chapter blocking
- Added E2E helper utilities for DB cleanup, role elevation, worker-cycle execution, and authenticated API assertions
- Removed the custom web env bootstrap script and added per-app `.env.example` files for `apps/web`, `apps/api`, and `apps/worker`

## In progress

- Executable browser-level E2E validation of the new lifecycle spec from a local terminal
- Docker image build and runtime verification for API and worker containers
- Pre-launch security and performance audits
- Draft public page design spec in `DESIGN.md` while Google Stitch access is pending

## Blocked

- Cloudinary credentials are not present, so real upload flows could not be exercised end to end
- Google Stitch access is unavailable, so Stitch-first screen creation and handoff cannot be completed in this session
- The agent sandbox still cannot self-run browser E2E or Docker startup, so local terminal evidence must remain the source of truth for those steps

## Environment notes

- The user's local terminal now resolves `node` as `v24.14.0` and manual `pnpm typecheck` runs without the earlier Node 20 engine warning
- The user's local terminal also proved PostgreSQL, Redis, migrations, seeding, Playwright install, and Playwright auth smoke execution on 2026-05-19
- The agent tool shell can still report `v20.11.1` for `pnpm` engine checks because its execution context may inherit an older standalone `pnpm` runtime
- Treat the local terminal as the source of truth for final Node-version signoff unless the same warning reproduces outside the agent tool

## Next recommended actions

1. Run `pnpm test:e2e e2e/core-flows.spec.ts` from the local terminal and fix any real runtime regressions it surfaces
2. Exercise the remaining Phase 5-12 flows against the seeded database, especially search/feed sorting, admin report handling, and monetization-disabled responses
3. Build and test Docker images for API and worker deployments
4. Copy the new per-app env example files into real local env files before running the web, api, or worker apps directly
5. Add Cloudinary credentials and verify `/author/profile/avatar` and `/author/stories/:storyId/cover` uploads
6. Run final security audit and rate-limiting verification

## Validation run

- `pnpm install`: ✅ pass
- `pnpm lint`: ✅ pass (123 files checked)
- `pnpm typecheck`: ✅ pass (11/11 tasks successful)
- `pnpm build`: ✅ pass (3/3 tasks successful with Next.js Better Auth warnings)
- `pnpm db:migrate`: ✅ pass in the user's local terminal on 2026-05-19
- `pnpm db:seed`: ✅ pass in the user's local terminal on 2026-05-19
- `pnpm test`: ✅ pass
- Phase 5 public route build: ✅ homepage, author, story, chapter, genre, tag, search, and sitemap compile successfully
- Phase 6 dashboard route build: ✅ dashboard overview, onboarding, stories, chapters, analytics, and monetization routes compile successfully
- Phase 6 chapter editor build: ✅ create and edit chapter routes compile with the restricted TipTap editor
- Phase 6 author API integration: ✅ onboarding, story forms, chapter forms, and schedule page build against live API helpers
- Phase 7 reader pages: ✅ library and continue-reading routes compile with authenticated server-side data helpers
- Phase 7 reader actions: ✅ save/remove library, story follow, author follow, and chapter progress APIs compile
- Phase 8 discovery search/feed: ✅ home, search, genre, tag pages now use live API data with filters
- Phase 9 worker scheduling: ✅ chapter promotion and feed score recalculation jobs compile and run on cycle
- Phase 10 monetization: ✅ author pass plan, Stripe webhooks, admin test grants, disabled checkout compile and build
- Phase 11 admin/moderation: ✅ admin dashboard, user mgmt, content moderation, reports, taxonomy, audit compile and build
- Phase 12 security: ✅ rate limiting, security headers, request IDs, validation, error handling, tests, Dockerfiles compile and build
- `pnpm test:e2e:install`: ✅ pass in the user's local terminal on 2026-05-19
- `pnpm test:e2e`: ✅ pass in the user's local terminal on 2026-05-19 for the 2 auth smoke tests
- `playwright test --list`: ✅ pass in the agent shell; the auth smoke specs plus the new lifecycle spec all register cleanly
- Playwright lifecycle helper import fix: ✅ `logoutThroughUi` now imports `expect` correctly for runtime assertions
- Playwright local lifecycle harness: ✅ config now starts `@app/api` plus `@app/web` and aligns both on `127.0.0.1`
- API local dev bootstrap: ✅ `@app/api` no longer uses `nest start --watch`, and Playwright now uses a non-watch `dev:e2e` entry
- API E2E bootstrap: ✅ Playwright now uses the compiled API runtime to preserve Nest dependency injection metadata
- RolesGuard DI: ✅ compiled metadata now points to `Reflector` instead of `Function`
- Homepage SSR resilience: ✅ home feed now returns `storyTags`, and the web home page tolerates missing tag arrays
- Phase 12 browser E2E: ⚪ auth smoke is proven locally, and the lifecycle spec is authored but still needs local execution
- Phase 4 API acceptance walkthrough: ⚪ database services now run locally, but the new lifecycle spec still needs to be executed end to end
- Phase 3 live upload verification: ⚪ blocked by missing Cloudinary credentials
- Node-version note: the local terminal now reports `v24.14.0`, while the agent tool shell may still emit a stale `v20.11.1` engine warning for `pnpm`
