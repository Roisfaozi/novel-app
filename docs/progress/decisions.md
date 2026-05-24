# Implementation Decisions

| Date | Decision | Reason |
|------|----------|--------|
| 2026-05-16 | Use Prisma as ORM | Architecture spec prefers Prisma for contractor familiarity; team hasn't expressed Drizzle preference |
| 2026-05-16 | Use TailwindCSS v4 with @theme tokens | v4 is stable, @theme directive provides native CSS custom properties matching DESIGN.md tokens |
| 2026-05-16 | Use Inter font for all typography | Cal Sans is proprietary; Inter 600 with negative tracking is the documented substitute |
| 2026-05-16 | Use Biome instead of ESLint+Prettier | Architecture spec recommends Biome for formatting and fast linting |
| 2026-05-16 | Brand name "NovelHive" | Working product name distinct from Cal.com design source |
| 2026-05-16 | Use pnpm onlyBuiltDependencies | pnpm 10 requires explicit approval for build scripts; configured for Prisma/esbuild/sharp |
| 2026-05-16 | Create user_profiles in Better Auth database hook | Keeps auth user creation centralized and ensures profiles exist for email and OAuth signups |
| 2026-05-16 | Resolve auth envs safely at runtime in shared package | Next app builds from `apps/web` and should not fail if repo-root env files are not loaded at compile time |
| 2026-05-16 | Remove generated JS and DTS artifacts from `packages/*/src` | Stale emitted files caused Next to resolve outdated code instead of live TypeScript sources |
| 2026-05-16 | Use extensionless internal imports in shared source packages | Source-first imports work for Next bundling and avoid dependence on emitted sibling `.js` files |
| 2026-05-16 | Narrow app tsconfig include globs to required shared sources | Prevents worker and API builds from compiling unrelated UI files and JSX |
| 2026-05-16 | Run root typecheck through `turbo typecheck` | Per-app `@` aliases in web and api conflict under one root `tsc --noEmit` pass |
| 2026-05-16 | Validate avatars up to 5MB and story covers up to 10MB | Keeps upload limits practical for MVP while enforcing server-side rejection before provider upload |
| 2026-05-16 | Expose media upload routes under author-only API endpoints | Keeps upload authorization server-side and avoids app-to-app imports |
| 2026-05-16 | Cap multipart transport uploads at 10MB in the API layer | Rejects oversized files earlier while still allowing the largest supported story cover uploads |
| 2026-05-16 | Keep Phase 4 DTO schemas in `packages/contracts` and parse them in API controllers | Reuses domain validation across apps without placing business rules inside React or Nest controllers |
| 2026-05-16 | Return locked early-access chapter metadata with null content | Supports future locked-reader UI without leaking chapter body in HTML or API responses |
| 2026-05-16 | Treat active grants and active subscriptions the same in chapter access checks | Matches the monetization-ready architecture and future admin test-grant acceptance criteria |
| 2026-05-16 | Run Prisma and seed commands through a root-env wrapper in `packages/database` | Keeps package-local database scripts aligned with the repo root `.env` file during local development |
| 2026-05-16 | Build Phase 5 public routes against server-side editorial fixtures first | Unblocks responsive SEO page implementation while backend runtime verification remains environment-blocked |
| 2026-05-16 | Build Phase 6 author dashboard as server-rendered shells over fixture data first | Keeps onboarding, story management, analytics, and monetization reviewable before live author APIs are exercised end to end |
| 2026-05-16 | Keep the TipTap chapter editor in a client-only component imported from server routes | Preserves App Router server pages while isolating editor bundle cost and browser-only APIs to create and edit screens |
| 2026-05-16 | Read Phase 6 dashboard data through server-only helpers that forward request cookies | Keeps author authorization server-side while letting Next dashboard routes call the Nest author APIs safely |
| 2026-05-16 | Keep fixture fallback for Phase 6 author reads while wiring live mutations | The dashboard stays reviewable when local API or database services are unavailable, but real forms can still target the author APIs |
| 2026-05-16 | Resolve Phase 7 reader actions by public slugs instead of exposing internal UUIDs in public pages | Story, author, and chapter pages can stay fixture-backed while authenticated reader actions still target stable server-side lookups |
| 2026-05-16 | Track reader progress from a lightweight client-side scroll tracker with authenticated API writes | Satisfies MVP continue-reading and completion requirements without moving business logic into React components |
| 2026-05-17 | Keep Phase 9 worker logic inside `apps/worker` with shared package imports only | Respects the no app-to-app imports rule while letting the worker use Prisma directly for release and scoring jobs |
| 2026-05-17 | Run the worker on startup and then on a non-overlapping 5-15 minute interval | Matches the scheduling requirement and keeps repeated cycles idempotent inside one worker process |
| 2026-05-17 | Keep Phase 10 Stripe flows behind disabled stubs even after adding APIs | Satisfies the monetization-ready requirement without violating `STRIPE_ENABLED=false` at launch |
| 2026-05-17 | Verify Stripe webhook signatures with a local HMAC helper plus Nest raw-body support | Avoids a new dependency while still validating signed webhook payloads before storing events |
| 2026-05-17 | Implement Phase 11 as a dedicated `admin` API surface plus separate `/admin` web console | Keeps moderation concerns out of author routes and makes server-side role gating explicit for sensitive tools |
| 2026-05-17 | Use a shared in-memory fixed-window limiter for Phase 12 throttling | Covers auth, publishing, upload, and search hot spots without introducing Redis or another dependency before launch |
| 2026-05-17 | Add a periodic sweep plus max-entry eviction to the in-memory limiter | Prevents stale entry buildup when traffic stops and bounds key-cardinality growth for the MVP process |
| 2026-05-17 | Apply API hardening through explicit middleware plus a global exception filter | Keeps request IDs, security headers, structured errors, and CORS logic centralized in Nest bootstrap |
| 2026-05-17 | Use Node 24's built-in test runner with `--experimental-strip-types` for Phase 12 unit coverage | Avoids introducing another test runtime while keeping TypeScript unit tests lightweight across the monorepo |
| 2026-05-17 | Add root-context Dockerfiles for API and worker first | Keeps shared workspace packages available during container builds without introducing deploy-specific packaging yet |
| 2026-05-17 | Convert API and worker images to multi-stage Docker builds | Reduces runtime image scope to production dependencies plus compiled artifacts while preserving monorepo builds |
| 2026-05-17 | Start the API through a small production bootstrap script | The compiled Nest app still imports `@app/*` workspace packages, so local runtime needs alias resolution pointed at `apps/api/dist/packages/*` |
| 2026-05-17 | Start the worker through a small production bootstrap script and update its Docker entrypoint | The real Phase 9 worker runs from `dist/apps/worker/src/main.js`, while the old `dist/main.js` output is only a stale placeholder |
| 2026-05-17 | Split `createLogger` out of the logger barrel export | Prevents compiled ESM runtime cycles between `index` and `error-tracker` when API or worker boot shared logging from built artifacts |
| 2026-05-17 | Serve author overview and analytics from live author metric snapshots with fixture fallback | Removes the last Phase 6 fixture-only blocker while keeping the dashboard reviewable when local API or database services are unavailable |
| 2026-05-17 | Run API integration coverage through `node --import tsx --test` and controller-level harnesses | Node strip-types cannot execute Nest decorators cleanly, while sandbox port limits prevent `supertest` socket binding in this environment |
| 2026-05-19 | Keep Playwright browsers in a workspace-local cache path | Avoids `$HOME/.cache/ms-playwright` setup drift and makes missing-browser failures explicit inside the repo |
| 2026-05-19 | Cover the final acceptance gap with one serial Playwright lifecycle spec plus DB and API helpers | The public reading pages still use fixture prose, so the most reliable acceptance proof is a mixed UI, API, worker, and DB-backed browser flow |
| 2026-05-19 | Prefer per-app `.env.example` files over a custom web env bootstrap script | Keeps app startup conventional and makes each runtime's env contract explicit without adding another launcher layer |
| 2026-05-20 | Run Playwright against compiled API and web servers instead of dev-mode web startup | `build + start` removes Next dev route churn and keeps Nest DI metadata stable for the local lifecycle E2E run |
| 2026-05-20 | Package Docker runners with builder and workspace `node_modules` plus the existing `start-prod` scripts | This keeps pnpm workspace runtime symlinks, Prisma, `reflect-metadata`, and `@app/*` alias resolution intact without adding another deploy system |
| 2026-05-21 | Forward the full browser cookie jar into Playwright API request contexts | Better Auth sessions are created on the web origin, so duplicate reader API assertions need explicit cookies when they hit the API origin directly |
| 2026-05-21 | Load the repo root `.env` for API and worker dev scripts through a shared wrapper | `pnpm dev` should boot from the monorepo root without requiring a separate `source .env` step before Turborepo starts app watchers |
| 2026-05-21 | Enforce a 32-character minimum for `BETTER_AUTH_SECRET` in shared env validation | Aligns startup validation with Better Auth's own security requirement and prevents launch with an undersized session secret |
| 2026-05-21 | Keep the public chapter route spec on `/chapters/[chapterSlug]` instead of `/chapter/[chapterSlug]` | The implemented App Router and public APIs already use the plural route, so the design spec should match the codebase instead of inventing a second URL shape |
| 2026-05-21 | Ship a text-first public page spec in `DESIGN.md` while marking every page `pending_stitch_design` | Google Stitch MCP currently returns `Auth required`, so the safest handoff is a complete route-aware textual UI contract plus explicit pending Stitch sync |
