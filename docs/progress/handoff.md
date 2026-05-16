# Handoff

## Current focus

Phase 6 author dashboard shells are implemented with server-rendered fixture data — pending live author API integration, TipTap wiring, and unresolved Phase 3/4 environment verification.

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

## In progress

- Phase 6 acceptance verification and eventual replacement of dashboard fixture data with live author APIs

## Blocked

- Local validation is still running on Node 20.11.1 even though the repo target is Node 24 LTS
- Cloudinary credentials are not present, so real upload flows could not be exercised end to end
- Docker services could not be started from this environment, so the local PostgreSQL instance required for Phase 4 walkthrough is unavailable

## Next recommended actions

1. Start Docker services and rerun `pnpm db:migrate` plus `pnpm db:seed`
2. Exercise author profile, story, chapter, and locked chapter flows against the seeded database
3. Replace Phase 6 dashboard fixtures with live author API reads and mutations
4. Wire TipTap into chapter create and edit pages with restricted formatting rules
5. Add Cloudinary credentials and verify `/author/profile/avatar` and `/author/stories/:storyId/cover`
6. Re-run the validation suite on Node 24 before release signoff

## Validation run

- `pnpm install`: ✅ pass
- `pnpm lint`: ✅ pass
- `pnpm typecheck`: ✅ pass
- `pnpm build`: ✅ pass
- `pnpm db:migrate`: ⚪ repo env loading fixed, but PostgreSQL is not running locally
- `pnpm db:seed`: ⚪ repo seed runner works, but PostgreSQL is not running locally
- `pnpm test`: ⚪ no test tasks are defined yet
- Phase 5 public route build: ✅ homepage, author, story, chapter, genre, tag, search, and sitemap compile successfully
- Phase 6 dashboard route build: ✅ dashboard overview, onboarding, stories, chapters, analytics, and monetization routes compile successfully
- Phase 4 API acceptance walkthrough: ⚪ not exercised end to end yet
- Phase 3 live upload verification: ⚪ blocked by missing Cloudinary credentials
- Note: every command warns that the current shell is Node `20.11.1` while `package.json` targets Node `>=24.0.0`
