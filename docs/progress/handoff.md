# Handoff

## Current focus

Core implementation across phases 0-12 is in place, local PostgreSQL plus Redis startup is proven, the full active Playwright suite passes locally, both API plus worker containers boot from their production images, and live Cloudinary avatar plus story-cover uploads now pass. The current focus is a route-aware public page design spec in `DESIGN.md` while Google Stitch access remains blocked and a few public-route/API gaps still need follow-up.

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
- Stabilized the lifecycle E2E harness by switching Playwright to compiled API and web runtimes, waiting for admin moderation PATCH completion, and cleaning up moderation and audit relations during teardown
- Verified from the user shell on 2026-05-20 that the full active Playwright suite now passes locally with 3 of 3 specs green
- Removed the custom web env bootstrap script and added per-app `.env.example` files for `apps/web`, `apps/api`, and `apps/worker`
- Reworked API and worker Docker packaging to reuse builder and workspace `node_modules` together with the existing production bootstrap scripts
- Verified from the user shell on 2026-05-20 that `novelhive-api:latest` serves `GET /health` with `200 OK`
- Verified from the user shell on 2026-05-20 that `novelhive-worker:latest` starts, runs one maintenance cycle, and logs a clean completion
- Added `scripts/verify-cloudinary-live.ts` to exercise live avatar and story-cover uploads against Cloudinary with DB-backed metadata persistence and cleanup
- Verified from the user shell on 2026-05-20 that Cloudinary env values are present, but live upload still fails with `401 Invalid api_key`
- Verified from the user shell on 2026-05-21 that `scripts/verify-cloudinary-live.ts` now passes and returns successful Cloudinary URLs for both avatar and cover uploads
- Forwarded the full browser cookie jar into Playwright API request contexts so Better Auth sessions survive direct API assertions across the web and API origins
- Verified from the user shell on 2026-05-21 that `pnpm test:e2e` now passes with all 3 current Playwright specs green
- Added a shared root-env wrapper for `@app/api` and `@app/worker` dev scripts so `pnpm dev` no longer depends on a manual `source .env` step
- Tightened shared env validation so `BETTER_AUTH_SECRET` now requires at least 32 characters
- Added full public-page route specs and shared public component contracts to `DESIGN.md`
- Audited current public routes and public API helpers against the design spec and recorded missing route and metadata gaps in `docs/progress/blockers.md`
- Synced README launch status, browser test coverage notes, and E2E examples with the current repo state
- Verified during the final audit that `pnpm lint`, `pnpm typecheck`, and standalone `pnpm --filter @app/web build` all pass after the release-readiness updates

## In progress

- Google Stitch sync for the new public-page specs
- Follow-up implementation for missing public routes and richer discovery-page API metadata

## Blocked

- Google Stitch access is unavailable, so Stitch-first screen creation and handoff cannot be completed in this session
- The agent sandbox still cannot self-run browser E2E or Docker startup, so local terminal evidence must remain the source of truth for those steps
- The final public-page spec now depends on follow-up implementation for `/genres`, `/authors/[authorSlug]/stories`, and the static public/legal routes
- Rich listing-page UI states still need additional public API metadata such as counts, descriptions, related tags, and pagination totals

## Environment notes

- The user's local terminal now resolves `node` as `v24.14.0` and manual `pnpm typecheck` runs without the earlier Node 20 engine warning
- The user's local terminal also proved PostgreSQL, Redis, migrations, seeding, Playwright install, and Playwright auth smoke execution on 2026-05-19
- The agent tool shell can still report `v20.11.1` for `pnpm` engine checks because its execution context may inherit an older standalone `pnpm` runtime
- Treat the local terminal as the source of truth for final Node-version signoff unless the same warning reproduces outside the agent tool

## Next recommended actions

1. Exercise any optional manual QA flows you want beyond the current automated suite, especially search/feed sorting and admin report handling
2. Keep a 32+ character `BETTER_AUTH_SECRET` in all local and deployed env files
3. Polish any remaining deployment or operations documentation
4. Revisit Stitch-first design generation when external access becomes available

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
- Phase 12 security: ✅ rate limiting, security headers, request IDs, validation, error handling, tests, Dockerfiles build, and API plus worker containers boot locally
- `pnpm test:e2e:install`: ✅ pass in the user's local terminal on 2026-05-19
- `pnpm test:e2e`: ✅ pass in the user's local terminal on 2026-05-21 with all 3 current Playwright specs green
- Root-env wrapper check: ✅ `apps/api` and `apps/worker` dev commands now resolve `DATABASE_URL` and `API_BASE_URL` from the repo `.env`
- `pnpm --filter @app/web build`: ✅ pass in the agent shell on 2026-05-21 during the final audit rerun
- Public-page design-spec audit: ✅ route and API coverage reviewed on 2026-05-21, with missing-route and missing-metadata issues recorded in blockers
- `docker build -f apps/api/Dockerfile -t novelhive-api:latest .`: ✅ pass in the user's local terminal on 2026-05-20
- `docker build -f apps/worker/Dockerfile -t novelhive-worker:latest .`: ✅ pass in the user's local terminal on 2026-05-20
- `docker run ... novelhive-api:latest` + `curl http://127.0.0.1:3001/health`: ✅ pass in the user's local terminal on 2026-05-20
- `docker run ... novelhive-worker:latest`: ✅ pass in the user's local terminal on 2026-05-20 with startup plus one maintenance cycle logged
- `node packages/database/scripts/run-with-root-env.mjs node --import tsx scripts/verify-cloudinary-live.ts`: ✅ pass in the user's local terminal on 2026-05-21
- `playwright test --list`: ✅ pass in the agent shell; the auth smoke specs plus the new lifecycle spec all register cleanly
- Playwright lifecycle helper import fix: ✅ `logoutThroughUi` now imports `expect` correctly for runtime assertions
- Playwright local lifecycle harness: ✅ config now starts `@app/api` plus `@app/web` and aligns both on `127.0.0.1`
- API local dev bootstrap: ✅ `@app/api` no longer uses `nest start --watch`, and Playwright now uses a non-watch `dev:e2e` entry
- API E2E bootstrap: ✅ Playwright now uses the compiled API runtime to preserve Nest dependency injection metadata
- RolesGuard DI: ✅ compiled metadata now points to `Reflector` instead of `Function`
- Homepage SSR resilience: ✅ home feed now returns `storyTags`, and the web home page tolerates missing tag arrays
- Phase 12 browser E2E: ✅ auth smoke and lifecycle specs now pass locally in the user's terminal
- Phase 4 API acceptance walkthrough: ✅ local lifecycle E2E now exercises the core author, reader, admin, and worker flow end to end
- Phase 12 container runtime verification: ✅ API and worker images now build and boot locally against the PostgreSQL Docker runtime
- Phase 3 live upload verification: ✅ avatar and story-cover uploads now pass against live Cloudinary credentials
- Node-version note: the local terminal now reports `v24.14.0`, while the agent tool shell may still emit a stale `v20.11.1` engine warning for `pnpm`
