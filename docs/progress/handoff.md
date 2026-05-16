# Handoff

## Current focus

Phase 12 hardening now includes rate limiting, stricter CORS/security headers, request IDs, structured API exception handling, optional error-tracking hooks, unit tests, first-pass API integration tests, and API/worker Dockerfiles. Remaining work is runtime verification against PostgreSQL, browser-level E2E coverage, and container build verification.

## Completed since last handoff

- Implemented `CloudinaryMediaStorageService` and `S3CompatibleMediaStorageService` placeholder in `packages/media`
- Added server-side upload validation for MIME type, file size, and image dimensions
- Added author-only avatar and story cover upload endpoints in `apps/api`
- Persisted uploaded asset metadata into `media_assets` and linked it to `user_profiles` or `stories`
- Added a 10MB multipart transport cap and kept Nest media service injection runtime-safe
- Updated root typecheck to `turbo typecheck` so web and api alias imports validate independently
- Implemented Phase 4 backend APIs for author profiles, stories, chapters, public reads, access checks, and audit logs
- Added shared Zod-backed DTO schemas plus chapter content sanitizing, plain-text extraction, and reading metrics
- Fixed `packages/database` scripts so Prisma and seed commands load the repo root `.env` reliably
- Implemented public homepage, author, story, chapter, genre, tag, search, and sitemap routes in `apps/web`
- Added shared `StoryCard` and `LockedChapter` components to `packages/ui`
- Updated `DESIGN.md` to reflect completed public UI components and the temporary editorial fixture data source
- Added fixture-backed author dashboard content source and reusable `DashboardShell` layout in `apps/web`
- Implemented dashboard overview, onboarding, story list, story create/edit, chapter list, chapter create/edit, chapter scheduling, analytics, and monetization pages
- Re-ran lint, typecheck, and build after Phase 6 route additions and fixed label-to-input accessibility issues in dashboard forms
- Installed TipTap packages in `apps/web` and added a restricted chapter editor client component for create/edit chapter routes
- Replaced chapter editor placeholders with live authoring surfaces, toolbar actions, draft metrics, and editor placeholder styling
- Added server-only author dashboard API helpers that forward request cookies to the Nest author routes
- Connected author onboarding plus story create/edit pages to live author APIs with graceful fixture fallback for reads
- Connected chapter list, create, edit, publish, archive, and schedule screens to the Phase 4 author APIs
- Added authenticated reader API endpoints for library, continue-reading, follows, and reading progress updates
- Added reader-facing web helpers plus `/library` and `/continue-reading` pages in `apps/web`
- Added save-to-library, follow, and progress tracker components to public story, author, and chapter routes
- Added Phase 8 public API helper and wired home, genre, tag, and search pages to live API data
- Added search page filters for query, genre, tag, and sort order through the API
- Added backend feed score calculation logic in `StoryService.calculateFeedScores`
- Added a real Phase 9 worker job loop in `apps/worker` for scheduled chapter promotion, story counter refresh, and feed score recalculation
- Added `WORKER_POLL_INTERVAL_MINUTES` env validation and documented the worker loop in `.env.example` plus `README.md`
- Added monetization APIs in `apps/api` for author pass plans, admin subscriber grants, Stripe webhooks, and disabled checkout/customer portal stubs
- Added Stripe signature verification with Nest raw-body support so incoming webhook payloads can be verified before storage
- Connected the dashboard monetization page to live author-plan and support-config reads while keeping checkout disabled in the UI
- Added a dedicated `apps/api/src/admin` backend surface for admin summary, users, moderation, reports, taxonomy, and audit-log reads
- Added server-rendered `/admin` pages in `apps/web` with guarded overview, users, moderation, reports, taxonomy, and audit screens
- Added inline admin action forms in the web console for user status, story publication, chapter visibility, report resolution, genre edits, and tag blocking
- Added a shared fixed-window rate limiter in `packages/config` and applied it to Better Auth plus Nest publishing, upload, and search routes
- Added periodic sweep cleanup plus oldest-entry eviction to the shared rate limiter so expired or abandoned keys do not accumulate in memory
- Added Nest request-ID, security-header, and exception-filter hardening so API errors now return structured JSON with consistent logging
- Added optional shared error-tracking hooks tied to `SENTRY_DSN` without enabling any third-party SDK by default
- Added baseline browser security headers for Next responses and documented new security env vars in `.env.example` and `README.md`
- Added Node 24 unit tests for limiter cleanup, chapter access rules, story sanitization/slug utilities, and worker release/feed score helpers
- Added root-context multi-stage Dockerfiles for the API and worker plus `.dockerignore` and README container usage notes
- Corrected `@app/api` runtime boot with a production bootstrap script that resolves compiled `@app/*` workspace artifacts from `apps/api/dist`
- Corrected `@app/worker` runtime boot and Docker entrypoint to use the compiled Phase 9 worker plus built `@app/*` workspace artifacts
- Split the shared logger factory out of the logger barrel so built API and worker runtimes no longer trip a circular-import crash before env validation
- Added live author dashboard and analytics snapshots in the API so Phase 6 overview metrics no longer depend on fixture-only content
- Connected `/dashboard` and `/dashboard/analytics` to the new author snapshot endpoints with graceful fallback when local services are unavailable
- Installed `@nestjs/testing`, `supertest`, `@playwright/test`, and `tsx` so Phase 12 acceptance coverage can expand beyond unit tests
- Added API controller integration tests for story validation, monetization validation, admin dashboard delegation, and admin role-guard enforcement
- Switched `@app/api` tests to `node --import tsx --test` so decorated Nest controllers can run under the Node 24 test runner

## In progress

- Phase 7, Phase 9, Phase 10, Phase 11, and Phase 12 acceptance verification once local PostgreSQL is available
- Browser-level E2E coverage for the remaining core flows
- Runtime walkthrough verification for author, reader, admin, worker, and monetization flows once PostgreSQL is available

## Blocked

- Cloudinary credentials are not present, so real upload flows could not be exercised end to end
- Docker services could not be started from this environment, so the local PostgreSQL instance required for the Phase 4, Phase 7, Phase 9, Phase 10, Phase 11, and Phase 12 walkthroughs is unavailable
- Sandbox networking forbids binding local listen sockets, so HTTP `supertest` flows had to be covered with controller-level integration harnesses instead of in-process server requests

## Environment notes

- The user's local terminal now resolves `node` as `v24.14.0` and manual `pnpm typecheck` runs without the earlier Node 20 engine warning
- The agent tool shell can still report `v20.11.1` for `pnpm` engine checks because its execution context may inherit an older standalone `pnpm` runtime
- Treat the local terminal as the source of truth for final Node-version signoff unless the same warning reproduces outside the agent tool

## Next recommended actions

1. Start Docker services and rerun `pnpm db:migrate` plus `pnpm db:seed`
2. Exercise author profile, story, chapter, library, follow, continue-reading, worker promotion, and monetization grant flows against the seeded database
3. Exercise admin dashboard, user disable, story hide, chapter block, report resolve, genre update, and tag block flows against the seeded database
4. Add browser-level E2E coverage for rate limiting, access control, scheduling, moderation, and reader flows once runtime services are available
5. Build the new API and worker Dockerfiles in a Docker-enabled shell and verify startup against `.env`
6. Add Cloudinary credentials and verify `/author/profile/avatar` and `/author/stories/:storyId/cover`

## Validation run

- `pnpm install`: ✅ pass
- `pnpm lint`: ✅ pass
- `pnpm typecheck`: ✅ pass
- `pnpm build`: ✅ pass
- `pnpm db:migrate`: ⚪ repo env loading fixed, but PostgreSQL is not running locally
- `pnpm db:seed`: ⚪ repo seed runner works, but PostgreSQL is not running locally
- `pnpm test`: ✅ pass
- `pnpm --filter @app/api test`: ✅ decorated controller and role-guard integration tests now pass under `node --import tsx --test`
- `pnpm --filter @app/api start:prod`: ✅ missing-entrypoint and workspace-alias runtime failures fixed; runtime now reaches shared env validation
- `pnpm --filter @app/worker start`: ✅ stale placeholder, workspace-alias, and logger circular-import runtime failures fixed; runtime now reaches shared env validation
- Phase 5 public route build: ✅ homepage, author, story, chapter, genre, tag, search, and sitemap compile successfully
- Phase 6 dashboard route build: ✅ dashboard overview, onboarding, stories, chapters, analytics, and monetization routes compile successfully
- Phase 6 dashboard live metrics: ✅ overview and analytics routes now compile against live author dashboard snapshot helpers
- Phase 6 chapter editor build: ✅ create and edit chapter routes compile with the restricted TipTap editor
- Phase 6 author API integration: ✅ onboarding, story forms, chapter forms, and schedule page build against live API helpers
- Phase 7 reader pages: ✅ library and continue-reading routes compile with authenticated server-side data helpers
- Phase 7 reader actions: ✅ save/remove library, story follow, author follow, and chapter progress APIs compile
- Phase 9 worker build: ✅ scheduled release and feed refresh loop compiles inside `apps/worker`
- Phase 10 monetization APIs: ✅ author plan, grant, webhook, and disabled checkout routes compile
- Phase 10 monetization dashboard: ✅ dashboard monetization route compiles against live author plan/config helpers
- Phase 11 admin APIs: ✅ admin summary, users, moderation, reports, taxonomy, and audit endpoints compile
- Phase 11 admin pages: ✅ `/admin`, `/admin/users`, `/admin/moderation`, `/admin/reports`, `/admin/taxonomy`, and `/admin/audit` compile
- Phase 12 auth rate limiting: ✅ Better Auth route now throttles repeated auth requests
- Phase 12 limiter cleanup: ✅ expired limiter entries are pruned on access and by a background sweep, with capped key growth
- Phase 12 API hardening: ✅ Nest now applies request IDs, consistent exception JSON, stricter CORS, and security headers
- Phase 12 search and mutation throttling: ✅ publishing, upload, and search routes now use fixed-window limits
- Phase 12 unit tests: ✅ rate limiter, chapter access, story util, and worker scheduling/scoring tests pass under Node 24
- Phase 12 integration tests: ✅ API controller and role-guard integration tests pass without requiring PostgreSQL
- Phase 12 Dockerfiles: ✅ API and worker multi-stage Dockerfiles plus `.dockerignore` are present and documented
- Phase 4 API acceptance walkthrough: ⚪ not exercised end to end yet
- Phase 3 live upload verification: ⚪ blocked by missing Cloudinary credentials
- Phase 9 worker runtime walkthrough: ⚪ blocked until local PostgreSQL is available
- Phase 10 webhook and grant walkthrough: ⚪ blocked until local PostgreSQL is available
- Phase 11 admin runtime walkthrough: ⚪ blocked until local PostgreSQL is available
- Phase 12 E2E and container walkthrough: ⚪ blocked until local PostgreSQL is available and Docker is runnable here
- Node-version note: the local terminal now reports `v24.14.0`, while the agent tool shell may still emit a stale `v20.11.1` engine warning for `pnpm`
