# Implementation Decisions

| Date | Decision | Reason |
|------|----------|--------|
| 2026-05-16 | Use Prisma as ORM | Architecture spec prefers Prisma for contractor familiarity; team hasn't expressed Drizzle preference |
| 2026-05-16 | Use TailwindCSS v4 with @theme tokens | v4 is stable, @theme directive provides native CSS custom properties matching DESIGN.md tokens |
| 2026-05-16 | Use Inter font for all typography | Cal Sans is proprietary; Inter 600 with negative tracking is the documented substitute |
| 2026-05-16 | Use Biome instead of ESLint+Prettier | Architecture spec recommends Biome for formatting and fast linting |
| 2026-05-16 | Brand name "NovelHive" | Working product name distinct from Cal.com design source |
| 2026-05-16 | Use pnpm onlyBuiltDependencies | pnpm 10 requires explicit approval for build scripts; configured for Prisma/esbuild/sharp |
