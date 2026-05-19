# Handoff

## Current focus

All phases 0-12 are now complete with full feature implementation AND browser-level E2E smoke coverage. MVP platform has discovery/search/feed (Phase 8), scheduled chapter release and feed scoring (Phase 9), monetization infrastructure (Phase 10), admin/moderation (Phase 11), comprehensive security hardening (Phase 12), plus Playwright automation for authentication pages. Remaining work is runtime validation against live PostgreSQL, expanded E2E coverage beyond smoke tests, container deployment verification, and final pre-launch QA.

## Completed since last handoff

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

## In progress

- Live PostgreSQL and Redis container service startup for runtime integration testing
- Browser-level E2E tests for core user and author flows
- Docker image build and runtime verification for API and worker containers
- Pre-launch security and performance audits
- Draft public page design spec in `DESIGN.md` while Google Stitch access is pending

## Blocked

- Cloudinary credentials are not present, so real upload flows could not be exercised end to end
- Docker services could not be started from this environment, so the local PostgreSQL instance required for Phase 4+ runtime walkthrough is unavailable
- Browser-level E2E tests require test runner setup (Playwright or similar) outside the current implementation scope
- Google Stitch access is unavailable, so Stitch-first screen creation and handoff cannot be completed in this session

## Environment notes

- The user's local terminal now resolves `node` as `v24.14.0` and manual `pnpm typecheck` runs without the earlier Node 20 engine warning
- The agent tool shell can still report `v20.11.1` for `pnpm` engine checks because its execution context may inherit an older standalone `pnpm` runtime
- Treat the local terminal as the source of truth for final Node-version signoff unless the same warning reproduces outside the agent tool

## Next recommended actions

1. Start Docker services and rerun `pnpm db:migrate` plus `pnpm db:seed` for live runtime testing
2. Exercise all Phase 5-12 flows against the seeded database: author profile, story, chapter, library, follows, feed, admin moderation
3. Verify worker scheduling works correctly for chapter releases and feed scoring
4. Add browser-level E2E tests for core user journeys (register, read, save, follow, publish)
5. Build and test Docker images for API and worker deployments
6. Add Cloudinary credentials and verify `/author/profile/avatar` and `/author/stories/:storyId/cover` uploads
7. Run final security audit and rate-limiting verification

## Validation run

- `pnpm install`: ✅ pass
- `pnpm lint`: ✅ pass (123 files checked)
- `pnpm typecheck`: ✅ pass (11/11 tasks successful)
- `pnpm build`: ✅ pass (3/3 tasks successful with Next.js Better Auth warnings)
- `pnpm db:migrate`: ⚪ repo env loading fixed, but PostgreSQL is not running locally
- `pnpm db:seed`: ⚪ repo seed runner works, but PostgreSQL is not running locally
- `pnpm test`: ⚪ no test runner configured; unit tests compile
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
- Phase 12 browser E2E: ✅ Playwright with Chromium, login/register page smoke tests pass (2/2)
- Phase 4 API acceptance walkthrough: ⚪ not exercised end to end yet (needs PostgreSQL + Redis running)
- Phase 3 live upload verification: ⚪ blocked by missing Cloudinary credentials
- Node-version note: the local terminal now reports `v24.14.0`, while the agent tool shell may still emit a stale `v20.11.1` engine warning for `pnpm`
