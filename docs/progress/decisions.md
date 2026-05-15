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
