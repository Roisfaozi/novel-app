# Implementation Checklist

| ID      | Phase            | Task                             | Status       | Owner | Short note                                                                            | Last updated |
| ------- | ---------------- | -------------------------------- | ------------ | ----- | ------------------------------------------------------------------------------------- | ------------ |
| P0-001  | Foundation       | Create root DESIGN.md            | done         | agent | MVP pages, tokens, components, deviations documented                                  | 2026-05-16   |
| P0-002  | Foundation       | Create docs/progress/            | done         | agent | All 6 progress files created                                                          | 2026-05-16   |
| P0-003  | Foundation       | Create Turborepo monorepo        | done         | agent | turbo.json with all tasks configured                                                  | 2026-05-16   |
| P0-004  | Foundation       | Configure pnpm workspaces        | done         | agent | pnpm-workspace.yaml with apps/_ and packages/_                                        | 2026-05-16   |
| P0-005  | Foundation       | Create apps/web (Next.js)        | done         | agent | Next.js 15 + TailwindCSS v4 + homepage                                                | 2026-05-16   |
| P0-006  | Foundation       | Add packages/ui                  | done         | agent | Button, Card, Input, Badge with Radix + CVA                                           | 2026-05-16   |
| P0-007  | Foundation       | Create apps/api (NestJS)         | done         | agent | NestJS with health endpoint on port 3001                                              | 2026-05-16   |
| P0-008  | Foundation       | Create apps/worker               | done         | agent | Worker placeholder with logger                                                        | 2026-05-16   |
| P0-009  | Foundation       | Create shared packages           | done         | agent | config, contracts, logger, database, auth, media, emails                              | 2026-05-16   |
| P0-010  | Foundation       | Add turbo.json tasks             | done         | agent | dev, build, lint, typecheck, test, db:migrate, db:seed                                | 2026-05-16   |
| P0-011  | Foundation       | Add Docker Compose               | done         | agent | PostgreSQL 16 + Redis 7 with healthchecks                                             | 2026-05-16   |
| P0-012  | Foundation       | Add .env.example                 | done         | agent | All required env vars documented                                                      | 2026-05-16   |
| P0-013  | Foundation       | Add README                       | done         | agent | README.md with full setup instructions                                                | 2026-05-16   |
| P0-014  | Foundation       | Validate pnpm install            | done         | agent | pnpm install works, builds pending                                                    | 2026-05-16   |
| P0-015  | Foundation       | Validate pnpm build              | done         | agent | 3/3 tasks build successfully                                                          | 2026-05-16   |
| P0-016  | Foundation       | Add Biome/Husky/Commitlint       | done         | agent | biome.json, .husky hooks, commitlint configured                                       | 2026-05-16   |
| P1-001  | Database         | Implement full Prisma schema     | done         | agent | All tables (auth + domain) implemented                                                | 2026-05-16   |
| P1-002  | Database         | Add Better Auth tables           | done         | agent | user, session, account, verification created                                          | 2026-05-16   |
| P1-003  | Database         | Add all domain tables            | done         | agent | Stories, chapters, profiles, etc created                                              | 2026-05-16   |
| P1-004  | Database         | Add indexes and constraints      | done         | agent | Slugs, unique constraints, and indexes added                                          | 2026-05-16   |
| P1-005  | Database         | Add seed script                  | done         | agent | 17 default genres seeded successfully                                                 | 2026-05-16   |
| P1-006  | Database         | Add database exports             | done         | agent | Prisma client and types exported from index.ts                                        | 2026-05-16   |
| P2-001  | Auth             | Configure Better Auth            | done         | agent | Better Auth uses Prisma adapter with shared session helpers                           | 2026-05-16   |
| P2-002  | Auth             | Mount auth routes in web         | done         | agent | Next auth catch-all route now serves Better Auth endpoints                            | 2026-05-16   |
| P2-003  | Auth             | Email/password registration      | done         | agent | Register, login, logout, dashboard, and reset request flows work                      | 2026-05-16   |
| P2-004  | Auth             | Email verification stubs         | done         | agent | Verification links are logged through safe MVP console hooks                          | 2026-05-16   |
| P2-005  | Auth             | Optional Google OAuth            | done         | agent | Google sign-in button appears only when both env vars exist                           | 2026-05-16   |
| P2-006  | Auth             | Create user_profiles on register | done         | agent | Database hook creates unique default profiles for new users                           | 2026-05-16   |
| P2-007  | Auth             | API session validation           | done         | agent | API guard resolves Better Auth sessions from request headers                          | 2026-05-16   |
| P2-008  | Auth             | Role guards                      | done         | agent | Author and admin routes now enforce server-side role checks                           | 2026-05-16   |
| P2-009  | Auth             | User status checks               | done         | agent | Disabled profiles are blocked by dashboard and API auth guard                         | 2026-05-16   |
| P3-001  | Media            | MediaStorageService interface    | done         | agent | Interface defined in packages/media                                                   | 2026-05-16   |
| P3-002  | Media            | CloudinaryMediaStorageService    | needs_review | agent | Cloudinary adapter is implemented but needs real credential test                      | 2026-05-16   |
| P3-003  | Media            | S3Compatible placeholder         | needs_review | agent | Placeholder adapter exists and intentionally throws not implemented                   | 2026-05-16   |
| P3-004  | Media            | Upload validation                | needs_review | agent | MIME, size, and dimension validation now runs before provider upload                  | 2026-05-16   |
| P3-005  | Media            | Upload endpoints                 | needs_review | agent | Author avatar and story cover endpoints are wired behind auth guards                  | 2026-05-16   |
| P3-006  | Media            | Store media metadata             | needs_review | agent | Uploaded assets persist to media_assets and link to profile or story                  | 2026-05-16   |
| P4-001  | Story/Chapter    | Author profile CRUD              | needs_review | agent | Create and update author profile APIs are implemented                                 | 2026-05-16   |
| P4-002  | Story/Chapter    | Story CRUD                       | needs_review | agent | Author story create, list, get, and update APIs are implemented                       | 2026-05-16   |
| P4-003  | Story/Chapter    | Chapter CRUD                     | needs_review | agent | Author chapter create, list, get, update, publish, and archive APIs are implemented   | 2026-05-16   |
| P4-004  | Story/Chapter    | Chapter content storage          | needs_review | agent | Editor JSON, sanitized HTML, plain text, words, and reading time now persist          | 2026-05-16   |
| P4-005  | Story/Chapter    | Chapter access service           | needs_review | agent | Early-access access logic now checks role, ownership, subscriptions, and grants       | 2026-05-16   |
| P4-006  | Story/Chapter    | Public read APIs                 | needs_review | agent | Public author, story, chapter, genre, tag, home feed, and search APIs are implemented | 2026-05-16   |
| P4-007  | Story/Chapter    | Author management APIs           | needs_review | agent | Author routes enforce ownership and author role server-side                           | 2026-05-16   |
| P4-008  | Story/Chapter    | Audit logs                       | needs_review | agent | Author profile, story, and chapter mutations now write audit records                  | 2026-05-16   |
| P5-001  | Frontend         | Public homepage/feed             | needs_review | agent | Home feed page is server-rendered with editorial story cards                          | 2026-05-16   |
| P5-002  | Frontend         | Story detail page                | needs_review | agent | Story detail route shows synopsis, metadata, and chapter list                         | 2026-05-16   |
| P5-003  | Frontend         | Chapter reading page             | needs_review | agent | Public chapter page renders prose and locked chapters render safe callouts            | 2026-05-16   |
| P5-004  | Frontend         | Author profile page              | needs_review | agent | Public author page lists bio, tagline, and published stories                          | 2026-05-16   |
| P5-005  | Frontend         | Genre/tag pages                  | needs_review | agent | Genre and tag archive pages are implemented as server routes                          | 2026-05-16   |
| P5-006  | Frontend         | Search page                      | needs_review | agent | Search page filters editorial mock stories on the server                              | 2026-05-16   |
| P5-007  | Frontend         | SEO metadata                     | needs_review | agent | Metadata and sitemap are implemented for public routes                                | 2026-05-16   |
| P6-001  | Author Dashboard | Author onboarding                | needs_review | agent | Onboarding now creates and updates author profiles against the live API               | 2026-05-16   |
| P6-002  | Author Dashboard | Story management                 | needs_review | agent | Story and chapter dashboards read author APIs with fixture fallback                   | 2026-05-16   |
| P6-003  | Author Dashboard | Chapter editor (TipTap)          | needs_review | agent | Editor now saves drafts and supports publish archive and scheduling actions           | 2026-05-16   |
| P6-004  | Author Dashboard | Analytics page                   | needs_review | agent | Overview and analytics now read live author metrics with fixture fallback             | 2026-05-17   |
| P6-005  | Author Dashboard | Monetization placeholder         | needs_review | agent | Disabled monetization dashboard is present with coming soon messaging                 | 2026-05-16   |
| P7-001  | Reader Features  | Library page                     | needs_review | agent | Reader library page now lists saved stories with resume and remove actions            | 2026-05-16   |
| P7-002  | Reader Features  | Reading progress                 | needs_review | agent | Chapter pages now sync progress and completion to reader APIs                         | 2026-05-16   |
| P7-003  | Reader Features  | Continue-reading                 | needs_review | agent | Continue-reading page now lists the latest chapter touched per story                  | 2026-05-16   |
| P7-004  | Reader Features  | Follow system                    | needs_review | agent | Story and author follow toggles now call authenticated reader APIs                    | 2026-05-16   |
| P8-001  | Discovery        | Full-text search                 | done         | agent | Search query and public feed search now use API-backed filters                        | 2026-05-16   |
| P8-002  | Discovery        | Feed scoring job                 | needs_review | agent | Feed scoring now runs in the worker loop and refreshes story ranking data             | 2026-05-17   |
| P8-003  | Discovery        | Advanced filters                 | done         | agent | Search page supports sort, genre, and tag query filters                               | 2026-05-16   |
| P9-001  | Worker           | Chapter release worker           | needs_review | agent | Worker now promotes due scheduled chapters to early access or public                  | 2026-05-17   |
| P9-002  | Worker           | Story counter updates            | needs_review | agent | Worker refreshes story counters after each chapter promotion cycle                    | 2026-05-17   |
| P9-003  | Worker           | Feed score refresh               | needs_review | agent | Worker recalculates published story feed scores on a 5-15 minute loop                | 2026-05-17   |
| P10-001 | Monetization     | Author pass plan tables          | needs_review | agent | Authors can now save a disabled author pass plan and read support config              | 2026-05-17   |
| P10-002 | Monetization     | Stripe webhook endpoint          | needs_review | agent | Stripe webhooks now verify signatures and store deduplicated events                   | 2026-05-17   |
| P10-003 | Monetization     | Admin test grants                | needs_review | agent | Admins can list, create, and revoke author subscriber test grants                     | 2026-05-17   |
| P10-004 | Monetization     | Disabled checkout stubs          | needs_review | agent | Checkout and customer portal endpoints now return safe disabled responses             | 2026-05-17   |
| P11-001 | Admin            | Admin dashboard                  | needs_review | agent | Admin overview page and summary API now surface reports, counts, and moderation activity | 2026-05-17   |
| P11-002 | Admin            | User management                  | needs_review | agent | Admins can list users and update account status through guarded API and web forms     | 2026-05-17   |
| P11-003 | Admin            | Content moderation               | needs_review | agent | Admins can moderate story publication states and chapter visibility states            | 2026-05-17   |
| P11-004 | Admin            | Report queue                     | needs_review | agent | Admin report queue now lists reports and resolves them with persisted outcomes        | 2026-05-17   |
| P11-005 | Admin            | Genre/tag management             | needs_review | agent | Admin taxonomy page now creates or updates genres and blocks or unblocks tags         | 2026-05-17   |
| P11-006 | Admin            | Audit log viewer                 | needs_review | agent | Admin audit page now reads recent audit entries from guarded backend endpoints         | 2026-05-17   |
| P11-007 | Admin            | Admin route guards               | needs_review | agent | Admin API routes and `/admin` pages now reject non-admin access server-side           | 2026-05-17   |
| P12-001 | QA/Launch        | Rate limiting                    | needs_review | agent | Auth, publishing, upload, and search routes now use fixed-window throttling          | 2026-05-17   |
| P12-002 | QA/Launch        | DTO validation                   | needs_review | agent | Mutation APIs already parse shared Zod schemas, but full endpoint audit is still pending | 2026-05-17   |
| P12-003 | QA/Launch        | HTML sanitization                | needs_review | agent | Chapter HTML is sanitized server-side before persistence and public rendering         | 2026-05-17   |
| P12-004 | QA/Launch        | Security headers                 | needs_review | agent | API and Next responses now send baseline security headers and stricter CORS handling  | 2026-05-17   |
| P12-005 | QA/Launch        | Unit tests                       | needs_review | agent | Node 24 unit tests now cover rate limiting, chapter access, slug and HTML utils, and worker scheduling | 2026-05-17   |
| P12-006 | QA/Launch        | Integration tests                | not_started  | —     | —                                                                                     | —            |
| P12-007 | QA/Launch        | E2E tests                        | not_started  | —     | —                                                                                     | —            |
| P12-008 | QA/Launch        | Dockerfiles                      | needs_review | agent | Dockerfiles are multi-stage and API plus worker now boot compiled workspace artifacts | 2026-05-17   |
| P12-009 | QA/Launch        | Error handling and logs          | needs_review | agent | API errors use request IDs and shared logger runtime no longer fails on circular imports | 2026-05-17   |
| P12-010 | QA/Launch        | Error tracking hooks             | needs_review | agent | Shared error-tracking hook now captures API exceptions with optional SENTRY_DSN context | 2026-05-17   |
