# SPEC-001-Web-Novel-MVP-Architecture

## Background

The platform is an MVP web novel publishing and reading application similar to Wattpad/Patreon-style creator subscriptions. Registered users can read public stories, publish their own stories, organize stories by genre/category/tags, discover stories through feeds and search filters, and subscribe to individual authors for early chapter access.

The MVP should prioritize essential functionality over long-term platform complexity because the product may be rebuilt after traction is proven. The architecture should therefore be simple enough for contractors to implement quickly, while still using production-safe choices for payments, authentication, database integrity, SEO, and AWS deployment.

Assumptions for this draft:

- Node.js 24 LTS is the backend runtime.
- pnpm workspaces will be used as the package manager/workspace mechanism.
- Turborepo will be used as the monorepo build/task orchestration tool.
- The frontend will be a responsive SSR/SSG web app, not a native mobile app.
- Existing Google Stitch GUI output will be converted into production frontend components.
- Public story, author, genre, and chapter pages must be indexable by search engines.
- Monetization is author-level subscription access, not per-chapter purchase in MVP.
- Authors can schedule chapters for early-access subscribers first, then public readers later.

## Requirements

### Must Have

- User registration, login, logout, password reset, and account profile.
- Reader accounts can browse, search, read, bookmark, and track reading progress.
- Author accounts can create stories, edit metadata, upload cover images, create chapters, save drafts, publish chapters, and schedule release dates.
- Stories must support title, description, cover image, language, maturity rating, status, genres, tags, and author ownership.
- Chapters must support draft, scheduled, early-access, public, and archived states.
- Chapter access rules must support:
  - Public chapter access.
  - Subscriber-only early access.
  - Automatic public release at a configured future date.

- Discovery must include genre feeds, tag pages, author pages, search, sorting, and advanced filters.
- Feed algorithm must support MVP ranking by recency, popularity, completion status, genre relevance, and reader engagement.
- Stripe integration must allow readers to subscribe to an author's monthly pass.
- Authors must be able to onboard for payouts and manage monetization status.
- Platform admin must be able to moderate users, stories, chapters, genres, tags, and reports.
- Application must run on AWS hosting.
- Public content pages must be SEO-friendly and readable without JavaScript where practical.
- Web app must be responsive for desktop, tablet, and smartphone browsers.

### Should Have

- Library/bookmark system.
- Continue-reading list.
- Reading history and chapter progress tracking.
- Story analytics for authors: reads, followers, subscribers, conversion, chapter performance.
- Basic content reporting and takedown workflow.
- Sitemap generation for public stories, author pages, genre pages, and public chapters.
- Email notifications for password reset, subscription confirmation, and new chapter release.
- Basic rate limiting, abuse prevention, and audit logs.

### Could Have

- Comments on chapters.
- Reader ratings or likes.
- Personalized recommendations.
- Author announcements/posts.
- Reading themes and font preferences.
- Multi-language UI.
- Full-text search typo tolerance.

### Won't Have in MVP

- Native iOS or Android apps.
- In-app virtual currency.
- Per-chapter micropayments.
- Complex recommendation machine learning.
- Collaborative writing tools.
- Advanced DRM.
- Audiobooks.
- Real-time chat.

## Method - Initial Architecture Direction

### Recommended MVP Stack

| Layer              | MVP Recommendation                                                                   | Cloud-Ready Direction                                                                                              | Reason                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend           | Next.js + TailwindCSS, deploy first to Vercel, Netlify, or Cloudflare Pages          | AWS Amplify Hosting, CloudFront, GCP Cloud Run, Azure Static Web Apps/App Service                                  | SEO-friendly SSR/SSG pages for public content, easy MVP deployment, portable container/build output.                                                                                   |
| UI library         | shadcn/ui-style local components + Radix UI primitives + lucide-react                | Same; components remain owned in `packages/ui`                                                                     | Good MVP balance: accessible primitives, Tailwind-native styling, easy customization from Google Stitch designs, and no heavy vendor component lock-in.                                |
| Rich text editor   | TipTap/ProseMirror + sanitized HTML output                                           | Can later support richer embeds/media with moderation                                                              | Good for chapter editing because editor JSON can be stored for re-editing, sanitized HTML can be rendered, and plain text can be indexed for search.                                   |
| Backend API        | Node.js 24 LTS + NestJS                                                              | Containerized Node.js/NestJS service deployable to AWS ECS Fargate/App Runner, GCP Cloud Run, Azure Container Apps | Node.js 24 is an active LTS runtime and is the most compatible production choice for NestJS, SDKs, hosting providers, and contractors.                                                 |
| API Framework Note | NestJS running on Node.js 24 LTS                                                     | Keep code compatible with standard Node.js APIs and avoid runtime-specific assumptions                             | NestJS is designed for Node.js, so Node.js 24 LTS reduces runtime compatibility risk for libraries, observability, deployment, and maintenance.                                        |
| Database           | PostgreSQL, initially hosted on Neon, Supabase, Railway, Render, or managed Postgres | Amazon RDS PostgreSQL, Cloud SQL for PostgreSQL, Azure Database for PostgreSQL                                     | Relational integrity for stories, chapters, releases, subscriptions, payments, and moderation.                                                                                         |
| ORM / migrations   | Prisma or Drizzle                                                                    | Same                                                                                                               | Type-safe schema, migrations, seed scripts, and easy contractor handoff. Drizzle is lighter; Prisma is more familiar to many teams.                                                    |
| Cache / jobs       | Upstash Redis, managed Redis, or simple scheduled cron for MVP                       | AWS ElastiCache/MemoryDB, SQS, EventBridge, GCP Cloud Tasks, Azure Queue/Functions                                 | Feed caching, scheduled chapter release, async email, Stripe webhook retries.                                                                                                          |
| Object storage     | Cloudinary for MVP images                                                            | S3-compatible adapter supporting Amazon S3, MinIO, RustFS, Cloudflare R2, DigitalOcean Spaces                      | MVP uses Cloudinary for cover/avatar uploads and transformations; storage access should be wrapped behind a `MediaStorageService` interface.                                           |
| Search             | PostgreSQL full-text search for MVP                                                  | OpenSearch, Meilisearch, Typesense, or Algolia later                                                               | Avoids extra infrastructure early while supporting title, author, genre, tag, and chapter search.                                                                                      |
| Payments           | Stripe-ready but disabled at launch                                                  | Stripe Billing + Stripe Connect in supported countries only                                                        | Build data model and webhook endpoints now; hide monetization activation until legal/payout setup is ready.                                                                            |
| Hosting            | Vercel/Netlify/Cloudflare first                                                      | AWS/GCP/Azure container and managed DB deployment                                                                  | Fastest MVP launch while keeping infrastructure portable.                                                                                                                              |
| Auth               | Better Auth with PostgreSQL-backed sessions                                          | Can later integrate OIDC/SAML or migrate to Cognito/Auth0/Clerk if needed                                          | Better Auth works inside the app, supports Next.js integration, and has a NestJS integration path for API route protection.                                                            |
| Monorepo           | Turborepo + pnpm workspaces                                                          | Same for AWS/GCP/Azure deployment pipelines                                                                        | Turborepo coordinates builds, tests, linting, caching, and task dependencies across `web`, `api`, `worker`, and shared packages. pnpm provides fast, deterministic workspace installs. |
| Logging            | Structured JSON logging with Pino-compatible logger                                  | Ship logs to provider logs first; later centralize in CloudWatch, Datadog, Grafana Loki, OpenSearch, or similar    | Simple MVP logging that works locally, in containers, and across cloud providers. Use correlation/request IDs for tracing API, worker, and frontend calls.                             |
| Code quality       | Biome + TypeScript + Husky/lint-staged + Commitlint                                  | Same across local, CI, and cloud deployment pipelines                                                              | Biome handles formatting and fast linting. Husky enforces pre-commit and commit-msg checks. Commitlint keeps commit history clean and automation-friendly.                             |

### MVP System Context

```plantuml
@startuml
actor Reader
actor Author
actor Admin

rectangle "Web Novel Platform" {
  [SSR Web Frontend]
  [Node.js 24 + NestJS API]
  [Admin Console]
  [Feed/Search Service]
  [Chapter Release Worker]
  [Stripe Webhook Handler]
}

database "PostgreSQL" as DB
cloud "Cloudinary MVP
S3-compatible later" as Media
cloud "Stripe Billing + Connect
Disabled until launch-ready" as Stripe
queue "Cron/Queue MVP
Cloud queue later" as Queue

Reader --> [SSR Web Frontend]
Author --> [SSR Web Frontend]
Admin --> [Admin Console]
[SSR Web Frontend] --> [Node.js 24 + NestJS API]
[Admin Console] --> [Node.js 24 + NestJS API]
[Node.js 24 + NestJS API] --> DB
[Node.js 24 + NestJS API] --> Media
[Node.js 24 + NestJS API] --> Stripe
Stripe --> [Stripe Webhook Handler]
[Stripe Webhook Handler] --> DB
[Chapter Release Worker] --> DB
[Chapter Release Worker] --> Queue
[Feed/Search Service] --> DB
@enduml
```

### Authentication Recommendation

For MVP, use **Better Auth** as the application authentication system. Better Auth is a TypeScript auth framework that lives inside the app and supports common features such as email/password, social sign-in, sessions, passkeys, email verification, and plugins. It also has official Next.js integration guidance and a NestJS integration path through a community-maintained package.

Recommended implementation:

1. Create one shared `auth` package/module used by both frontend and backend.
2. Mount Better Auth at `/api/auth/*` in the Next.js app for browser-facing auth actions.
3. Store Better Auth users, sessions, accounts, and verification data in PostgreSQL.
4. Use secure HTTP-only cookies for browser sessions.
5. In the Bun + NestJS API, validate Better Auth sessions using either:
   - the Better Auth session API from shared auth code, or
   - `@thallesp/nestjs-better-auth` for NestJS route guards and session decorators.

6. Keep author profile, reader profile, and admin permissions in application tables linked to the Better Auth user ID.

Recommended MVP auth features:

- Email/password login.
- Email verification.
- Password reset.
- Optional Google OAuth.
- Secure session cookies.
- Role-based access control: `reader`, `author`, `moderator`, `admin`.
- Author profile is an upgrade state of a normal user account, not a separate login type.
- Admin ability to disable users and author accounts.
- Audit logging for login, publishing, payout setup, role changes, and moderation events.

Better Auth schema ownership:

- Better Auth owns core auth tables: user, session, account, verification.
- The application owns domain tables: author profiles, stories, chapters, reading progress, follows, subscriptions, reports, and moderation.
- Do not duplicate password hashes or OAuth credentials in application tables.

NestJS API protection approach:

```ts
// Example concept only
@Get('/me')
@UseGuards(AuthGuard)
getCurrentUser(@Session() session: UserSession) {
  return session.user;
}
```

Important implementation note:

- The NestJS integration may require disabling Nest's default body parser for auth routes so Better Auth can handle raw request bodies correctly.
- Keep a fallback plan where Next.js owns all `/api/auth/*` routes and NestJS only validates sessions for product APIs.

Avoid for MVP:

- Separate frontend and backend auth systems.
- Custom password/session logic.
- Storing role permissions only in JWT claims without database verification.
- Provider lock-in unless later needed for enterprise auth.

### Media Storage Strategy

MVP uses **Cloudinary** for image uploads, delivery, transformations, and CDN-backed optimization. Use it for:

- Story cover images.
- Author avatars.
- Optional inline chapter images, if enabled.
- Admin-uploaded default assets.

Do not call Cloudinary directly from business logic. Create a provider interface:

```ts
interface MediaStorageService {
  uploadImage(input: UploadImageInput): Promise<StoredMedia>
  deleteImage(mediaId: string): Promise<void>
  getPublicUrl(mediaId: string, options?: ImageTransformOptions): string
}
```

Implement providers:

- `CloudinaryMediaStorageService` for MVP.
- `S3CompatibleMediaStorageService` for future Amazon S3, MinIO, RustFS, Cloudflare R2, or other S3-compatible storage.

Recommended media database fields:

- `provider`: cloudinary, s3, r2, minio, rustfs
- `bucket` or `cloud_name`
- `public_id` or `object_key`
- `resource_type`
- `format`
- `width`
- `height`
- `bytes`
- `created_by_user_id`

### Chapter Content Format

Because inline chapter images are uncertain, the MVP should support them in the schema but disable or restrict them in the editor until moderation/storage rules are ready.

Recommended MVP editor support:

- Paragraphs.
- Headings.
- Bold and italic.
- Blockquote.
- Horizontal divider.
- Ordered and unordered lists.
- Optional inline images behind a feature flag.

Storage approach:

- Store sanitized HTML for rendering.
- Store plain-text extracted content for search and reading-time calculation.
- Store editor JSON document if using TipTap/ProseMirror, so chapters can be re-edited reliably.

### Deployment Strategy

The MVP should use easy hosting first, but all services must run from environment variables and containers so the platform can move to a cloud provider later.

#### MVP Deployment

- Frontend: Vercel, Netlify, or Cloudflare Pages.
- API: Render, Railway, Fly.io, Cloudflare containers/workers where compatible, or a simple VPS container host.
- Database: Neon, Supabase, Railway, Render Postgres, or managed PostgreSQL.
- Media: Cloudinary.
- Email: Resend, Postmark, SendGrid, or AWS SES.
- Cron/jobs: hosted cron, Upstash QStash, GitHub Actions cron, or platform scheduler.

#### Cloud-Ready Deployment

- Frontend: AWS Amplify Hosting or CloudFront, GCP Cloud Run/static hosting, Azure Static Web Apps/App Service.
- API: AWS ECS Fargate/App Runner, GCP Cloud Run, Azure Container Apps.
- Database: Amazon RDS PostgreSQL, Cloud SQL PostgreSQL, Azure Database for PostgreSQL.
- Media: Amazon S3 + CloudFront or compatible object storage.
- Jobs: AWS EventBridge + SQS + worker, GCP Cloud Tasks/Pub/Sub, Azure Queue + Functions.

Rules for portability:

- All runtime config must come from environment variables.
- Backend must be containerized with Docker.
- Avoid provider-specific code outside adapter modules.
- Use database migrations for every schema change.
- Store media references generically, not as hard-coded Cloudinary-only URLs.
- Keep Stripe, email, storage, and search behind service interfaces.

### Monetization Strategy

Stripe should be **designed into the data model now** but disabled in production until the business is ready to activate it.

MVP behavior:

- Authors can see a disabled monetization dashboard explaining that Author Pass is coming soon.
- Admin can enable monetization per country or per author.
- Stripe account onboarding is hidden unless the author's country is supported.
- Chapter early-access logic exists even before paid subscriptions launch, so it can be tested using admin-granted test passes.

When activated:

- Use Stripe Billing for recurring reader subscriptions.
- Use Stripe Connect for author payout onboarding where supported.
- Store Stripe customer, account, subscription, price, product, and webhook event IDs.
- Treat Stripe webhooks as the source of truth for subscription status.
- Do not unlock chapters only from frontend success redirects; unlock based on verified webhook state.

### Core Domain Model

The MVP domain should be modeled around four main flows:

1. A reader discovers stories and reads chapters.
2. An author publishes stories and scheduled chapters.
3. The platform tracks reading progress, engagement, and discovery scores.
4. Stripe monetization is prepared but disabled until launch-ready.

Core entities:

- Auth-owned: User, Session, Account, Verification.
- App-owned: UserProfile, AuthorProfile, Story, Chapter, Genre, Tag, StoryGenre, StoryTag.
- Reader-owned: LibraryItem, ReadingProgress, StoryFollow, AuthorFollow.
- Monetization-owned: AuthorPassPlan, AuthorSubscription, AuthorSubscriberGrant, StripeEvent.
- Discovery-owned: StoryMetricDaily, ChapterMetricDaily, StoryFeedScore, SearchIndexRefreshLog.
- Moderation-owned: ContentReport, ModerationAction, AuditLog.
- Media-owned: MediaAsset.

### Database Schema - MVP PostgreSQL

The schema below is intentionally explicit so contractors can implement it directly with Prisma or Drizzle migrations.

#### users / auth tables

Better Auth should create and own its required auth tables. The application should only reference the Better Auth user ID.

Application table:

```sql
CREATE TABLE user_profiles (
  user_id TEXT PRIMARY KEY,
  display_name VARCHAR(80) NOT NULL,
  username VARCHAR(40) UNIQUE NOT NULL,
  bio TEXT,
  avatar_media_id UUID,
  role VARCHAR(20) NOT NULL DEFAULT 'reader',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  country_code CHAR(2),
  language_code VARCHAR(10) DEFAULT 'en',
  mature_content_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_profiles_username ON user_profiles(username);
CREATE INDEX idx_user_profiles_role ON user_profiles(role);
```

Roles:

- `reader`
- `author`
- `moderator`
- `admin`

Status values:

- `active`
- `disabled`
- `deleted`

#### author_profiles

```sql
CREATE TABLE author_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE REFERENCES user_profiles(user_id),
  pen_name VARCHAR(80) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  bio TEXT,
  website_url TEXT,
  monetization_status VARCHAR(30) NOT NULL DEFAULT 'disabled',
  stripe_account_id TEXT,
  stripe_charges_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  stripe_payouts_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  country_code CHAR(2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_author_profiles_slug ON author_profiles(slug);
CREATE INDEX idx_author_profiles_user_id ON author_profiles(user_id);
```

Monetization status:

- `disabled`
- `coming_soon`
- `eligible`
- `onboarding_required`
- `active`
- `paused`
- `rejected`

#### media_assets

```sql
CREATE TABLE media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider VARCHAR(30) NOT NULL,
  public_id TEXT NOT NULL,
  object_key TEXT,
  bucket TEXT,
  resource_type VARCHAR(30) NOT NULL DEFAULT 'image',
  format VARCHAR(20),
  width INT,
  height INT,
  bytes BIGINT,
  url TEXT,
  secure_url TEXT,
  created_by_user_id TEXT REFERENCES user_profiles(user_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_media_assets_provider_public_id ON media_assets(provider, public_id);
```

#### genres and tags

```sql
CREATE TABLE genres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  parent_genre_id UUID REFERENCES genres(id),
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  usage_count INT NOT NULL DEFAULT 0,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

Recommended seed genres:

- Fantasy
- Romance
- Science Fiction
- Mystery
- Thriller
- Horror
- Action
- Adventure
- Drama
- Comedy
- Historical
- Young Adult
- LitRPG
- Progression Fantasy
- Urban Fantasy
- Paranormal
- Slice of Life

#### stories

```sql
CREATE TABLE stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES author_profiles(id),
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  subtitle VARCHAR(220),
  description TEXT NOT NULL,
  cover_media_id UUID REFERENCES media_assets(id),
  language_code VARCHAR(10) NOT NULL DEFAULT 'en',
  maturity_rating VARCHAR(20) NOT NULL DEFAULT 'general',
  story_status VARCHAR(30) NOT NULL DEFAULT 'draft',
  publication_status VARCHAR(30) NOT NULL DEFAULT 'draft',
  copyright_notice TEXT,
  primary_genre_id UUID REFERENCES genres(id),
  total_chapters INT NOT NULL DEFAULT 0,
  public_chapters INT NOT NULL DEFAULT 0,
  total_words INT NOT NULL DEFAULT 0,
  last_chapter_public_at TIMESTAMPTZ,
  last_chapter_any_visible_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(author_id, slug)
);

CREATE INDEX idx_stories_author_id ON stories(author_id);
CREATE INDEX idx_stories_publication_status ON stories(publication_status);
CREATE INDEX idx_stories_primary_genre_id ON stories(primary_genre_id);
CREATE INDEX idx_stories_last_chapter_public_at ON stories(last_chapter_public_at DESC);
```

Story status:

- `draft`
- `ongoing`
- `completed`
- `hiatus`
- `cancelled`

Publication status:

- `draft`
- `published`
- `hidden`
- `blocked`
- `deleted`

Maturity rating:

- `general`
- `teen`
- `mature`

#### story_genres and story_tags

```sql
CREATE TABLE story_genres (
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES genres(id),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (story_id, genre_id)
);

CREATE TABLE story_tags (
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id),
  PRIMARY KEY (story_id, tag_id)
);

CREATE INDEX idx_story_genres_genre_id ON story_genres(genre_id);
CREATE INDEX idx_story_tags_tag_id ON story_tags(tag_id);
```

#### chapters

```sql
CREATE TABLE chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  summary TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'draft',
  access_tier VARCHAR(30) NOT NULL DEFAULT 'public',
  editor_json JSONB,
  content_html TEXT,
  content_text TEXT,
  word_count INT NOT NULL DEFAULT 0,
  reading_time_minutes INT NOT NULL DEFAULT 1,
  early_access_at TIMESTAMPTZ,
  public_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(story_id, chapter_number),
  UNIQUE(story_id, slug)
);

CREATE INDEX idx_chapters_story_id ON chapters(story_id);
CREATE INDEX idx_chapters_status ON chapters(status);
CREATE INDEX idx_chapters_public_at ON chapters(public_at);
CREATE INDEX idx_chapters_early_access_at ON chapters(early_access_at);
CREATE INDEX idx_chapters_content_search ON chapters USING GIN (to_tsvector('english', coalesce(content_text, '')));
```

Chapter status:

- `draft`
- `scheduled`
- `early_access`
- `public`
- `archived`
- `blocked`

Access tier:

- `public`
- `author_pass`

#### reading progress and library

```sql
CREATE TABLE library_items (
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id),
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  status VARCHAR(30) NOT NULL DEFAULT 'saved',
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, story_id)
);

CREATE TABLE reading_progress (
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id),
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  progress_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  last_position JSONB,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, chapter_id)
);

CREATE INDEX idx_reading_progress_user_story ON reading_progress(user_id, story_id);
CREATE INDEX idx_reading_progress_last_read ON reading_progress(user_id, last_read_at DESC);
```

Library status:

- `saved`
- `reading`
- `completed`
- `dropped`

#### follows

```sql
CREATE TABLE story_follows (
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id),
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, story_id)
);

CREATE TABLE author_follows (
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id),
  author_id UUID NOT NULL REFERENCES author_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, author_id)
);
```

#### monetization tables, Stripe-ready but disabled

```sql
CREATE TABLE author_pass_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES author_profiles(id),
  name VARCHAR(80) NOT NULL DEFAULT 'Author Pass',
  description TEXT,
  monthly_price_cents INT NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  status VARCHAR(30) NOT NULL DEFAULT 'disabled',
  stripe_product_id TEXT,
  stripe_price_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE author_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reader_user_id TEXT NOT NULL REFERENCES user_profiles(user_id),
  author_id UUID NOT NULL REFERENCES author_profiles(id),
  plan_id UUID REFERENCES author_pass_plans(id),
  status VARCHAR(30) NOT NULL DEFAULT 'inactive',
  provider VARCHAR(30) NOT NULL DEFAULT 'stripe',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(reader_user_id, author_id)
);

CREATE TABLE author_subscriber_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reader_user_id TEXT NOT NULL REFERENCES user_profiles(user_id),
  author_id UUID NOT NULL REFERENCES author_profiles(id),
  reason VARCHAR(40) NOT NULL DEFAULT 'admin_test',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_by_user_id TEXT REFERENCES user_profiles(user_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE stripe_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ,
  processing_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

Subscription statuses:

- `inactive`
- `trialing`
- `active`
- `past_due`
- `canceled`
- `unpaid`
- `paused`

#### metrics and feed scores

```sql
CREATE TABLE story_metric_daily (
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  metric_date DATE NOT NULL,
  views INT NOT NULL DEFAULT 0,
  unique_readers INT NOT NULL DEFAULT 0,
  library_adds INT NOT NULL DEFAULT 0,
  follows INT NOT NULL DEFAULT 0,
  chapter_completions INT NOT NULL DEFAULT 0,
  author_pass_conversions INT NOT NULL DEFAULT 0,
  PRIMARY KEY (story_id, metric_date)
);

CREATE TABLE chapter_metric_daily (
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  metric_date DATE NOT NULL,
  views INT NOT NULL DEFAULT 0,
  unique_readers INT NOT NULL DEFAULT 0,
  completions INT NOT NULL DEFAULT 0,
  avg_progress_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (chapter_id, metric_date)
);

CREATE TABLE story_feed_scores (
  story_id UUID PRIMARY KEY REFERENCES stories(id) ON DELETE CASCADE,
  recency_score NUMERIC(8,4) NOT NULL DEFAULT 0,
  engagement_score NUMERIC(8,4) NOT NULL DEFAULT 0,
  completion_score NUMERIC(8,4) NOT NULL DEFAULT 0,
  subscriber_conversion_score NUMERIC(8,4) NOT NULL DEFAULT 0,
  author_consistency_score NUMERIC(8,4) NOT NULL DEFAULT 0,
  genre_match_base_score NUMERIC(8,4) NOT NULL DEFAULT 0,
  final_score NUMERIC(8,4) NOT NULL DEFAULT 0,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_story_feed_scores_final ON story_feed_scores(final_score DESC);
```

#### moderation and audit

```sql
CREATE TABLE content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id TEXT REFERENCES user_profiles(user_id),
  target_type VARCHAR(40) NOT NULL,
  target_id UUID NOT NULL,
  reason VARCHAR(80) NOT NULL,
  description TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_user_id TEXT NOT NULL REFERENCES user_profiles(user_id),
  target_type VARCHAR(40) NOT NULL,
  target_id UUID NOT NULL,
  action VARCHAR(80) NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id TEXT REFERENCES user_profiles(user_id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(60),
  entity_id TEXT,
  metadata JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### Chapter Access Model

Chapter visibility should be calculated server-side on every chapter request. The frontend must not be trusted to decide access.

A chapter is readable when one of these is true:

1. Chapter is public and `public_at <= now`.
2. Chapter is early-access and the reader has an active subscription or active test grant for the author.
3. Reader is the author who owns the story.
4. Reader is an admin or moderator.

Recommended chapter fields:

- `status`: draft, scheduled, early_access, public, archived, blocked
- `access_tier`: public, author_pass
- `early_access_at`: when subscribers can access the chapter
- `public_at`: when everyone can access the chapter
- `published_at`: first time the chapter became visible to any audience

#### Chapter Access Algorithm

```ts
type ChapterAccessResult = {
  allowed: boolean
  reason:
    | 'public'
    | 'subscriber'
    | 'author_owner'
    | 'admin'
    | 'not_authenticated'
    | 'not_subscribed'
    | 'not_released'
    | 'blocked'
}

async function canReadChapter(input: {
  viewerUserId?: string
  chapterId: string
  now: Date
}): Promise<ChapterAccessResult> {
  const chapter = await chapterRepo.findWithStoryAndAuthor(input.chapterId)

  if (
    !chapter ||
    chapter.status === 'blocked' ||
    chapter.story.publicationStatus === 'blocked'
  ) {
    return { allowed: false, reason: 'blocked' }
  }

  if (
    chapter.status === 'public' &&
    chapter.publicAt &&
    chapter.publicAt <= input.now
  ) {
    return { allowed: true, reason: 'public' }
  }

  if (!input.viewerUserId) {
    return { allowed: false, reason: 'not_authenticated' }
  }

  const viewer = await userRepo.findProfile(input.viewerUserId)

  if (viewer.role === 'admin' || viewer.role === 'moderator') {
    return { allowed: true, reason: 'admin' }
  }

  if (chapter.story.author.userId === input.viewerUserId) {
    return { allowed: true, reason: 'author_owner' }
  }

  const isEarlyAccessVisible =
    chapter.status === 'early_access' &&
    chapter.earlyAccessAt &&
    chapter.earlyAccessAt <= input.now

  if (!isEarlyAccessVisible) {
    return { allowed: false, reason: 'not_released' }
  }

  const hasSubscription = await subscriptionRepo.hasActiveAuthorAccess({
    readerUserId: input.viewerUserId,
    authorId: chapter.story.authorId,
    now: input.now,
  })

  if (hasSubscription) {
    return { allowed: true, reason: 'subscriber' }
  }

  return { allowed: false, reason: 'not_subscribed' }
}
```

#### Scheduled Release Worker

The release worker should run every 5-15 minutes in MVP.

Responsibilities:

- Convert chapters from `scheduled` to `early_access` when `early_access_at <= now`.
- Convert chapters from `early_access` or `scheduled` to `public` when `public_at <= now`.
- Update story counters: `public_chapters`, `total_words`, `last_chapter_public_at`.
- Enqueue notification emails if notifications are enabled.
- Recalculate story feed score after release.

```plantuml
@startuml
start
:Worker starts on cron;
:Find chapters where release time <= now;
if (public_at <= now?) then (yes)
  :Set chapter.status = public;
  :Set published_at if null;
  :Update story public counters;
else (no)
  if (early_access_at <= now?) then (yes)
    :Set chapter.status = early_access;
    :Set published_at if null;
  endif
endif
:Write audit log;
:Refresh feed score;
stop
@enduml
```

### Backend API Modules - Node.js 24 LTS + NestJS

The NestJS API should be organized by domain modules. Each module should own its controllers, services, repositories, DTOs, and authorization rules.

Recommended modules:

```text
apps/api/src
  main.ts
  app.module.ts
  config/
  common/
    guards/
    decorators/
    filters/
    interceptors/
  auth/
    auth-session.service.ts
    better-auth.guard.ts
    roles.guard.ts
  users/
  authors/
  stories/
  chapters/
  genres/
  tags/
  library/
  reading-progress/
  discovery/
  feed/
  search/
  monetization/
  stripe/
  media/
  moderation/
  admin/
  jobs/
  analytics/
```

#### Public API Endpoints

```text
GET /health
GET /genres
GET /genres/:slug
GET /tags/:slug
GET /stories
GET /stories/:authorSlug/:storySlug
GET /stories/:authorSlug/:storySlug/chapters
GET /stories/:authorSlug/:storySlug/chapters/:chapterSlug
GET /authors/:authorSlug
GET /authors/:authorSlug/stories
GET /feed/home
GET /feed/genre/:genreSlug
GET /search
```

Public chapter endpoints return full content only when `canReadChapter()` allows access. Otherwise they return chapter metadata and an access reason.

#### Authenticated Reader Endpoints

```text
GET /me
PATCH /me/profile
GET /me/library
POST /me/library/:storyId
DELETE /me/library/:storyId
GET /me/reading-progress
PUT /me/reading-progress/:chapterId
POST /stories/:storyId/follow
DELETE /stories/:storyId/follow
POST /authors/:authorId/follow
DELETE /authors/:authorId/follow
```

#### Author Endpoints

```text
POST /author/profile
GET /author/dashboard
PATCH /author/profile
POST /author/stories
GET /author/stories
GET /author/stories/:storyId
PATCH /author/stories/:storyId
POST /author/stories/:storyId/cover
DELETE /author/stories/:storyId
POST /author/stories/:storyId/chapters
PATCH /author/chapters/:chapterId
POST /author/chapters/:chapterId/schedule
POST /author/chapters/:chapterId/publish-now
POST /author/chapters/:chapterId/archive
GET /author/analytics
GET /author/monetization
POST /author/monetization/onboarding
```

For MVP, `/author/monetization/onboarding` should return disabled/coming-soon unless the author is in a supported country and admin has enabled monetization.

#### Admin Endpoints

```text
GET /admin/users
PATCH /admin/users/:userId/status
GET /admin/stories
PATCH /admin/stories/:storyId/status
GET /admin/chapters
PATCH /admin/chapters/:chapterId/status
GET /admin/reports
PATCH /admin/reports/:reportId
POST /admin/genres
PATCH /admin/genres/:genreId
POST /admin/tags/block
POST /admin/author-grants
GET /admin/audit-logs
```

#### Stripe / Monetization Endpoints

```text
POST /stripe/webhook
GET /author-pass/:authorSlug
POST /author-pass/:authorSlug/checkout
POST /author-pass/customer-portal
```

For MVP launch, checkout endpoints should be disabled unless monetization is enabled.

### Frontend Application Structure - Next.js

Use Next.js App Router for SEO and route-level rendering. Public pages should use SSR or ISR where appropriate.

#### UI Component Recommendation

Use **TailwindCSS + shadcn/ui-style local components + Radix UI primitives + lucide-react**.

Recommended approach:

- Use TailwindCSS for styling and responsive layout.
- Use shadcn/ui-style local components copied into the repository, not imported as a black-box component package.
- Use Radix UI primitives for accessible dialogs, dropdowns, popovers, tabs, select menus, tooltips, sheets, and modals.
- Use `lucide-react` for icons.
- Keep shared reusable UI in `packages/ui`.
- Convert Google Stitch output into production components using the shared design system.
- Avoid heavy UI frameworks such as MUI or Ant Design for the MVP unless the existing GUI requires them.

Recommended `packages/ui` components:

```text
packages/ui/src/
  button.tsx
  card.tsx
  input.tsx
  textarea.tsx
  dialog.tsx
  dropdown-menu.tsx
  select.tsx
  tabs.tsx
  badge.tsx
  avatar.tsx
  sheet.tsx
  table.tsx
  form.tsx
  pagination.tsx
  story-card.tsx
  chapter-list.tsx
  reading-layout.tsx
  locked-chapter-callout.tsx
  author-card.tsx
  genre-pill.tsx
  search-filters.tsx
```

Chapter editor recommendation:

- Use TipTap/ProseMirror for the author chapter editor.
- Store editor JSON for re-editing.
- Store sanitized HTML for rendering.
- Store plain text for search and reading-time calculation.
- Use Tailwind Typography for chapter content display.
- Keep inline images behind a feature flag until moderation rules are ready.

Recommended structure:

```text
apps/web/app
  layout.tsx
  page.tsx
  auth/
    login/page.tsx
    register/page.tsx
    forgot-password/page.tsx
  api/auth/[...all]/route.ts
  stories/[authorSlug]/[storySlug]/page.tsx
  stories/[authorSlug]/[storySlug]/chapter/[chapterSlug]/page.tsx
  authors/[authorSlug]/page.tsx
  genres/[genreSlug]/page.tsx
  tags/[tagSlug]/page.tsx
  search/page.tsx
  dashboard/
    page.tsx
    stories/page.tsx
    stories/[storyId]/edit/page.tsx
    stories/[storyId]/chapters/[chapterId]/edit/page.tsx
    analytics/page.tsx
    monetization/page.tsx
  admin/
```

SEO requirements:

- Public story page has server-rendered title, description, cover, author, genre, and chapter list.
- Public chapter page has server-rendered title, author, story, and readable public content.
- Early-access locked chapters should render metadata and subscription CTA, not hidden empty pages.
- Generate sitemap entries for authors, stories, genres, tags, and public chapters.
- Add canonical URLs.
- Add Open Graph metadata for story covers.
- Use structured data for `Book`, `CreativeWork`, or `Article` where appropriate.

### Feed Algorithm - MVP Version

The feed should start deterministic and explainable rather than ML-based.

Candidate story pool:

- Public stories only.
- Exclude blocked, deleted, mature-hidden, or unsupported-language content.
- Filter by genre, tag, language, maturity, status, update recency, and completion status.
- Exclude stories with zero public chapters from public feeds.

Base score:

```text
score =
  recency_score * 0.30 +
  engagement_score * 0.30 +
  completion_score * 0.10 +
  subscriber_conversion_score * 0.10 +
  author_consistency_score * 0.10 +
  genre_match_score * 0.10
```

MVP score components:

- `recency_score`: recent public chapter updates rank higher.
- `engagement_score`: reads, unique readers, library adds, story follows, and chapter completions.
- `completion_score`: completed stories get a small boost in search/filter contexts.
- `subscriber_conversion_score`: disabled until Stripe monetization is active; default to zero.
- `author_consistency_score`: authors who publish regularly get a small boost.
- `genre_match_score`: exact genre/tag match gets a boost.

#### SQL-Friendly Feed Score Calculation

Run this as a scheduled job hourly or daily. For MVP, daily is acceptable; hourly is better after traffic begins.

```sql
WITH recent_metrics AS (
  SELECT
    story_id,
    SUM(views) AS views_7d,
    SUM(unique_readers) AS unique_readers_7d,
    SUM(library_adds) AS library_adds_7d,
    SUM(follows) AS follows_7d,
    SUM(chapter_completions) AS completions_7d,
    SUM(author_pass_conversions) AS conversions_7d
  FROM story_metric_daily
  WHERE metric_date >= current_date - interval '7 days'
  GROUP BY story_id
), scored AS (
  SELECT
    s.id AS story_id,
    GREATEST(0, 1 - EXTRACT(EPOCH FROM (now() - s.last_chapter_public_at)) / 604800) AS recency_score,
    LEAST(1, (
      COALESCE(rm.unique_readers_7d, 0) * 1.0 +
      COALESCE(rm.library_adds_7d, 0) * 3.0 +
      COALESCE(rm.follows_7d, 0) * 4.0 +
      COALESCE(rm.completions_7d, 0) * 2.0
    ) / 1000.0) AS engagement_score,
    CASE WHEN s.story_status = 'completed' THEN 1 ELSE 0.4 END AS completion_score,
    LEAST(1, COALESCE(rm.conversions_7d, 0) / 25.0) AS subscriber_conversion_score,
    CASE
      WHEN s.last_chapter_public_at >= now() - interval '14 days' THEN 1
      WHEN s.last_chapter_public_at >= now() - interval '30 days' THEN 0.6
      ELSE 0.2
    END AS author_consistency_score,
    0.5 AS genre_match_base_score
  FROM stories s
  LEFT JOIN recent_metrics rm ON rm.story_id = s.id
  WHERE s.publication_status = 'published'
    AND s.public_chapters > 0
    AND s.deleted_at IS NULL
)
INSERT INTO story_feed_scores (
  story_id,
  recency_score,
  engagement_score,
  completion_score,
  subscriber_conversion_score,
  author_consistency_score,
  genre_match_base_score,
  final_score,
  calculated_at
)
SELECT
  story_id,
  recency_score,
  engagement_score,
  completion_score,
  subscriber_conversion_score,
  author_consistency_score,
  genre_match_base_score,
  (
    recency_score * 0.30 +
    engagement_score * 0.30 +
    completion_score * 0.10 +
    subscriber_conversion_score * 0.10 +
    author_consistency_score * 0.10 +
    genre_match_base_score * 0.10
  ) AS final_score,
  now()
FROM scored
ON CONFLICT (story_id) DO UPDATE SET
  recency_score = EXCLUDED.recency_score,
  engagement_score = EXCLUDED.engagement_score,
  completion_score = EXCLUDED.completion_score,
  subscriber_conversion_score = EXCLUDED.subscriber_conversion_score,
  author_consistency_score = EXCLUDED.author_consistency_score,
  genre_match_base_score = EXCLUDED.genre_match_base_score,
  final_score = EXCLUDED.final_score,
  calculated_at = now();
```

#### Feed Query Examples

Home feed:

```sql
SELECT s.*, af.pen_name, fs.final_score
FROM stories s
JOIN author_profiles af ON af.id = s.author_id
JOIN story_feed_scores fs ON fs.story_id = s.id
WHERE s.publication_status = 'published'
  AND s.public_chapters > 0
ORDER BY fs.final_score DESC, s.last_chapter_public_at DESC
LIMIT 30 OFFSET 0;
```

Genre feed:

```sql
SELECT s.*, af.pen_name, fs.final_score
FROM stories s
JOIN author_profiles af ON af.id = s.author_id
JOIN story_genres sg ON sg.story_id = s.id
JOIN genres g ON g.id = sg.genre_id
JOIN story_feed_scores fs ON fs.story_id = s.id
WHERE g.slug = $1
  AND s.publication_status = 'published'
  AND s.public_chapters > 0
ORDER BY fs.final_score DESC, s.last_chapter_public_at DESC
LIMIT 30 OFFSET 0;
```

Search ranking should combine PostgreSQL full-text relevance with feed score:

```text
search_rank = text_rank * 0.60 + final_feed_score * 0.40
```

### Search and Filtering

MVP filters:

- Query text.
- Genre.
- Tags.
- Language.
- Story status: ongoing, completed, hiatus.
- Maturity rating.
- Minimum chapter count.
- Updated within: 7 days, 30 days, 90 days.
- Sort by: relevance, trending, newest update, most read, completed.

Use PostgreSQL search for MVP:

- `stories.title`
- `stories.description`
- `author_profiles.pen_name`
- `tags.name`
- `chapters.content_text`, if full story text search is enabled.

Later upgrade path:

- Meilisearch or Typesense for simpler hosted search.
- OpenSearch for AWS-heavy deployment.
- Algolia for fast managed search if budget allows.

### Key User Flows

#### Reader reads public chapter

```plantuml
@startuml
actor Reader
participant "Next.js Story Page" as Web
participant "NestJS API" as API
participant "ChapterAccessService" as Access
participant "PostgreSQL" as DB

Reader -> Web: Open chapter URL
Web -> API: GET chapter by slug
API -> Access: canReadChapter(viewer, chapter)
Access -> DB: Load chapter, story, author, subscription
DB --> Access: Access data
Access --> API: allowed public
API --> Web: Chapter content + metadata
Web --> Reader: Render SEO-readable chapter
API -> DB: Record view metric async
@enduml
```

#### Author schedules early-access chapter

```plantuml
@startuml
actor Author
participant "Author Dashboard" as Web
participant "NestJS API" as API
participant "ChapterService" as Chapter
participant "PostgreSQL" as DB
participant "Release Worker" as Worker

Author -> Web: Edit chapter and set dates
Web -> API: POST /author/chapters/:id/schedule
API -> Chapter: Validate ownership and dates
Chapter -> DB: Save content, early_access_at, public_at, status=scheduled
DB --> API: Saved
API --> Web: Success
Worker -> DB: Find due chapters
Worker -> DB: Promote to early_access/public
@enduml
```

#### Reader accesses early chapter with test grant

```plantuml
@startuml
actor Reader
participant "Next.js" as Web
participant "NestJS API" as API
participant "ChapterAccessService" as Access
participant "PostgreSQL" as DB

Reader -> Web: Open early-access chapter
Web -> API: GET chapter
API -> Access: canReadChapter()
Access -> DB: Check active subscription or grant
DB --> Access: Active admin test grant
Access --> API: allowed subscriber
API --> Web: Chapter content
@enduml
```

### Repository Structure

Use **Turborepo** as the monorepo task runner so shared types, validation schemas, API clients, database migrations, auth helpers, and media adapters can be reused across apps. Use **pnpm workspaces** for package installation and script execution.

Agents and contractors must also maintain shared project progress documents in `docs/progress/` so context can be transferred across humans and AI agents without relying on chat history.

`DESIGN.md` is a required implementation input. It should contain the page-level UI requirements, Google Stitch references, design tokens, component behavior notes, responsive layout expectations, and any accepted deviations from the original GUI. AI agents must read `DESIGN.md` before modifying frontend code and must not invent conflicting UI behavior without documenting a decision.

```text
web-novel-platform/
  apps/
    web/                  # Next.js + TailwindCSS frontend
    api/                  # Node.js 24 LTS + NestJS API
    worker/               # Scheduled jobs, can share API/database services
  packages/
    auth/                 # Better Auth config and helpers
    database/             # Prisma/Drizzle schema, migrations, seeds
    config/               # Shared env validation
    contracts/            # DTOs, Zod schemas, API types
    ui/                   # shadcn/ui-style local components, Radix wrappers, story UI
    media/                # Cloudinary and S3-compatible adapters
    emails/               # Email templates and email adapter
    logger/               # Shared structured logging utilities
    biome-config/         # Shared Biome configuration if needed
    typescript-config/    # Shared tsconfig presets
  docker/
  infra/
    docker-compose.yml
    terraform-later/
  DESIGN.md              # Product/UI design source of truth from Google Stitch and design decisions
  docs/
    progress/
      README.md
      checklist.md
      decisions.md
      blockers.md
      handoff.md
      session-log.md
  package.json
  turbo.json
  pnpm-lock.yaml
  tsconfig.json
  biome.json
  commitlint.config.cjs
  lint-staged.config.cjs
  .husky/
    pre-commit
    commit-msg
```

### DESIGN.md Requirement

Create and maintain a root-level `DESIGN.md` as the product/design source of truth for frontend implementation.

Required contents:

```md
# DESIGN.md

## Design Source

- Google Stitch project link or exported reference location.
- Screens included in MVP.
- Screens intentionally excluded from MVP.

## Design Principles

- Responsive web first: desktop, tablet, smartphone.
- SEO-readable public pages.
- Accessible controls and keyboard navigation.
- TailwindCSS + shadcn/ui-style local components.
- Radix UI primitives for accessible interactive components.

## Design Tokens

- Colors.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Breakpoints.

## Page Specifications

For each page:

- Route.
- Purpose.
- User roles that can access it.
- Main components.
- Loading state.
- Empty state.
- Error state.
- Mobile behavior.
- SEO metadata if public.

## Component Specifications

For each shared component:

- Component name.
- Props.
- States.
- Accessibility notes.
- Responsive behavior.

## Accepted Deviations

Document every intentional difference from the Google Stitch design.

| Date | Area | Deviation | Reason | Approved by |
| ---- | ---- | --------- | ------ | ----------- |
```

Rules:

- `DESIGN.md` must be created in Phase 0.
- Agents must read `DESIGN.md` before editing `apps/web` or `packages/ui`.
- If the implementation needs to deviate from the GUI, update `DESIGN.md` under Accepted Deviations.
- If `DESIGN.md` conflicts with this architecture spec, stop and document the conflict in `docs/progress/blockers.md` unless the change is clearly cosmetic.
- Frontend acceptance is based on both this architecture spec and `DESIGN.md`.

### Cross-Agent Progress Tracking

Maintain progress in repository documents, not only in chat. Every contractor or AI agent must update these files before ending a work session.

Recommended files:

```text
docs/progress/
  README.md        # Explains how to update progress docs
  checklist.md     # Phase/task checklist with status, owner, and short notes
  decisions.md     # Architecture/product decisions made during implementation
  blockers.md      # Active blockers, missing credentials, unresolved questions
  handoff.md       # Current state and next recommended actions
  session-log.md   # Short chronological log of completed work sessions
```

#### Status Values

Use only these status values:

```text
not_started
in_progress
blocked
needs_review
done
skipped
```

#### Checklist Format

Each checklist item should be short, specific, and easy to scan.

```md
| ID     | Phase      | Task                      | Status      | Owner   | Short note                                    | Last updated |
| ------ | ---------- | ------------------------- | ----------- | ------- | --------------------------------------------- | ------------ |
| P0-001 | Foundation | Create Turborepo monorepo | done        | agent-a | Apps/packages scaffolded                      | 2026-05-16   |
| P0-002 | Foundation | Configure pnpm workspaces | in_progress | agent-a | Root workspace works; package scripts pending | 2026-05-16   |
| P1-001 | Database   | Add Prisma schema         | blocked     | agent-b | Waiting on ORM choice confirmation            | 2026-05-16   |
```

Rules:

- Keep notes one sentence, ideally under 120 characters.
- Mark one owner per active task.
- Do not mark a task `done` unless acceptance criteria pass.
- If a task is blocked, add or update `docs/progress/blockers.md`.
- If a decision changes architecture, add or update `docs/progress/decisions.md`.
- If stopping work, update `docs/progress/handoff.md` with next steps.
- Never rely on chat history as the only source of progress context.

#### Handoff Format

```md
# Handoff

## Current focus

<One short sentence.>

## Completed since last handoff

- <Short completed item.>
- <Short completed item.>

## In progress

- <Short task + current state.>

## Blocked

- <Blocker + what is needed.>

## Next recommended actions

1. <Next action.>
2. <Next action.>
3. <Next action.>

## Validation run

- `pnpm format:check`: pass/fail/not run
- `pnpm lint`: pass/fail/not run
- `pnpm typecheck`: pass/fail/not run
- `pnpm test`: pass/fail/not run
- `pnpm build`: pass/fail/not run
```

### Turborepo Configuration

Recommended `turbo.json` pipeline:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**", "!.next/cache/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^lint"],
      "outputs": []
    },
    "format": {
      "outputs": []
    },
    "format:check": {
      "outputs": []
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "db:migrate": {
      "cache": false
    },
    "db:seed": {
      "cache": false
    }
  }
}
```

Recommended root scripts:

```json
{
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "format": "turbo format",
    "format:check": "turbo format:check",
    "check": "turbo lint typecheck format:check",
    "typecheck": "turbo typecheck",
    "test": "turbo test",
    "db:migrate": "turbo db:migrate --filter=@app/database",
    "db:seed": "turbo db:seed --filter=@app/database"
  },
  "workspaces": ["apps/*", "packages/*"]
}
```

Recommended package names:

```text
@app/web
@app/api
@app/worker
@app/auth
@app/database
@app/config
@app/contracts
@app/media
@app/emails
@app/logger
@app/biome-config
@app/ui
```

Turborepo rules:

- Shared packages must expose typed public entry points.
- Apps must not import from another app directly.
- Apps can import from `packages/*` only.
- Database migrations live in `packages/database`.
- Better Auth config lives in `packages/auth` and imports database config from `packages/database` or `packages/config`.
- Media adapters live in `packages/media`.
- API DTOs and validation schemas live in `packages/contracts`.
- Shared logger configuration lives in `packages/logger` and is imported by API, worker, and frontend server code.
- Biome configuration lives at the repository root as `biome.json`; optionally expose shared config from `packages/biome-config` if multiple configs are needed.
- CI should run `corepack enable`, `pnpm install --frozen-lockfile`, then `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.

### Code Quality, Formatting, and Git Hooks

Use **Biome** for formatting and fast linting across TypeScript, JavaScript, JSON, and supported frontend files. Use TypeScript type checking separately because Biome does not replace the TypeScript compiler.

Recommended root `biome.json`:

```json
{
  "$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true
    }
  },
  "organizeImports": {
    "enabled": true
  },
  "files": {
    "ignoreUnknown": true,
    "includes": [
      "apps/**/*",
      "packages/**/*",
      "*.json",
      "*.jsonc",
      "*.ts",
      "*.tsx",
      "*.js",
      "*.jsx"
    ]
  }
}
```

Recommended root scripts:

```json
{
  "scripts": {
    "prepare": "husky",
    "format": "biome format --write .",
    "format:check": "biome format --check .",
    "lint": "biome lint .",
    "lint:fix": "biome lint --write .",
    "check": "biome check .",
    "check:fix": "biome check --write .",
    "typecheck": "turbo typecheck",
    "test": "turbo test",
    "build": "turbo build"
  }
}
```

Use **Husky** for Git hooks and **lint-staged** to run fast checks only on changed files.

Recommended `lint-staged.config.cjs`:

```js
module.exports = {
  '*.{js,jsx,ts,tsx,json,jsonc,css,md}': [
    'biome check --write --no-errors-on-unmatched',
  ],
  '*.{ts,tsx}': ['pnpm typecheck'],
}
```

Recommended `.husky/pre-commit`:

```sh
pnpm lint-staged
```

Recommended `commitlint.config.cjs`:

```js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
  },
}
```

Recommended `.husky/commit-msg`:

```sh
pnpm commitlint --edit "$1"
```

Recommended dev dependencies:

```text
@biomejs/biome
husky
lint-staged
@commitlint/cli
@commitlint/config-conventional
```

Rules:

- Formatting is handled by Biome, not Prettier.
- Fast linting is handled by Biome.
- Type correctness is handled by `tsc`/framework type checks through Turborepo.
- `pre-commit` should run Biome/lint-staged and lightweight type checks.
- `commit-msg` should enforce Conventional Commits.
- CI remains the source of truth and must run full format check, lint, typecheck, tests, and build.

### Local Development

Use Docker Compose for local dependencies.

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: webnovel
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7
    ports:
      - '6379:6379'

volumes:
  postgres_data:
```

Environment variables:

```text
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
WEB_APP_URL=
API_BASE_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
MEDIA_PROVIDER=cloudinary
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_ENABLED=false
EMAIL_PROVIDER=
EMAIL_FROM=
LOG_LEVEL=info
LOG_FORMAT=json
LOG_REDACT_KEYS=password,token,authorization,cookie,set-cookie,stripe_secret,cloudinary_api_secret
SENTRY_DSN=
```

### Security and Abuse Controls

MVP must include minimum safety controls:

- Rate limit login, registration, password reset, and publishing endpoints.
- Sanitize chapter HTML before saving and before rendering.
- Restrict uploaded image types and sizes.
- Virus scanning can be deferred, but uploads should be limited to images only.
- Block scripts, iframes, arbitrary embeds, and unsafe HTML.
- Use CSRF protection for cookie-authenticated mutation routes.
- Use HTTP-only, secure, same-site cookies.
- Enforce author ownership on every author endpoint.
- Keep admin actions in audit logs.
- Verify Stripe webhook signatures before processing.
- Do not trust frontend subscription state.

### Logging and Observability

Logging must be treated as a first-class MVP requirement. The platform should use structured JSON logs so logs are searchable in local development, MVP hosting providers, and later cloud logging systems.

#### Recommended Logging Stack

| Area                    | MVP Recommendation                                                         | Later Cloud-Ready Direction                                                    |
| ----------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| API logging             | Pino-compatible structured logger, ideally through a NestJS logger adapter | CloudWatch Logs, Datadog, Grafana Loki, OpenSearch, or provider-native logging |
| Worker logging          | Same shared logger package as API                                          | Same centralized log destination as API                                        |
| Frontend server logging | Shared logger for server actions, route handlers, and SSR errors           | Vercel/Netlify/Cloudflare logs, later centralized                              |
| Browser error tracking  | Sentry or similar, optional but recommended                                | Sentry/Datadog/Rollbar                                                         |
| Audit logging           | PostgreSQL `audit_logs` table                                              | Keep in DB; optionally stream to external SIEM later                           |
| Metrics/events          | Database metric tables for MVP                                             | Analytics warehouse, ClickHouse, BigQuery, or PostHog later                    |

#### Logging Package

Create a shared package:

```text
packages/logger/
  src/
    index.ts
    create-logger.ts
    redact.ts
    request-context.ts
    log-types.ts
```

Responsibilities:

- Create app-specific loggers for `web`, `api`, and `worker`.
- Support `LOG_LEVEL` from environment variables.
- Output JSON logs in staging/production.
- Allow pretty logs only in local development.
- Redact secrets and sensitive values.
- Attach request ID, user ID, role, route, method, status code, latency, and deployment environment when available.

#### Required Log Fields

Every API and worker log should include these fields when available:

```json
{
  "timestamp": "2026-01-01T00:00:00.000Z",
  "level": "info",
  "service": "api",
  "environment": "production",
  "requestId": "req_abc123",
  "userId": "user_123",
  "role": "author",
  "method": "POST",
  "path": "/author/chapters/123/schedule",
  "statusCode": 200,
  "durationMs": 42,
  "message": "chapter scheduled"
}
```

#### Request Correlation

Every inbound HTTP request should receive or preserve a correlation ID:

- Accept incoming `x-request-id` if present.
- Generate a new request ID if missing.
- Return `x-request-id` in the response headers.
- Include request ID in every log created during that request.
- Pass request ID from Next.js server calls to the NestJS API.
- Include request ID in worker logs when jobs are triggered manually or from API actions.

#### API Request Logging

API request logs must include:

- request ID
- HTTP method
- route/path
- status code
- duration
- authenticated user ID if available
- role if available
- IP address or trusted forwarded IP
- user agent
- error code if request failed

Do not log:

- passwords
- raw auth cookies
- authorization headers
- password reset tokens
- email verification tokens
- Stripe secrets
- Cloudinary API secret
- full chapter content
- full webhook payloads in normal logs

#### Business Event Logs

Important business events should be logged with structured event names:

- `user.registered`
- `user.login_failed`
- `author.created`
- `story.created`
- `story.published`
- `chapter.created`
- `chapter.scheduled`
- `chapter.released_early_access`
- `chapter.released_public`
- `chapter.archived`
- `chapter.access_denied`
- `media.uploaded`
- `stripe.webhook.received`
- `stripe.webhook.processed`
- `stripe.webhook.failed`
- `admin.user_disabled`
- `admin.content_blocked`

Business logs are for debugging and monitoring. Security-sensitive permanent records should also go to `audit_logs`.

#### Audit Logs vs Application Logs

Use application logs for operational debugging. Use `audit_logs` for durable records of important user/admin actions.

Application logs:

- Request/response lifecycle.
- Worker execution.
- Integration failures.
- Unexpected errors.
- Performance timing.

Audit logs:

- Login-sensitive events.
- User disabled/reactivated.
- Role changed.
- Author profile created.
- Story/chapter published, archived, blocked, deleted.
- Admin test grant created/revoked.
- Monetization status changed.
- Stripe onboarding status changed.

#### Error Tracking

Use Sentry or a similar tool for exception tracking.

Required behavior:

- Capture unhandled API exceptions.
- Capture worker job failures.
- Capture frontend server-rendering errors.
- Capture browser runtime errors if enabled.
- Attach request ID and user ID where safe.
- Do not send sensitive chapter drafts, passwords, tokens, cookies, or full Stripe payloads.

#### Database Query Logging

MVP database logging should include:

- Slow query logging threshold, suggested: `500ms` in staging/production.
- Migration logs.
- Worker batch update counts.
- Feed score refresh duration.

Do not enable verbose SQL query logging in production unless actively debugging, because it may leak sensitive values and create high log volume.

#### Retention

MVP retention recommendation:

- Application logs: 7-30 days, depending on hosting cost.
- Error tracking: 30-90 days.
- Audit logs: keep in database for at least 1 year or according to legal/business policy.
- Stripe events: keep indefinitely or according to payment/legal retention policy.

#### Observability Summary

MVP observability should include:

- Structured JSON logs from API, worker, and frontend server code.
- Request IDs across frontend, API, and worker flows.
- Error tracking with Sentry or similar.
- Basic uptime checks.
- Database slow query logging.
- Durable audit logs for important user/admin actions.
- Metrics for story views, chapter views, chapter completions, signups, and author conversion.

## MVP User Stories and Acceptance Criteria

### Reader Stories

#### R1 - Register and log in

As a reader, I can register, verify my email, log in, log out, and reset my password so that I can safely use a personal account.

Acceptance criteria:

- User can register with email, username, display name, and password.
- User receives email verification.
- User can log in only with valid credentials.
- User can log out.
- User can request password reset.
- Disabled users cannot log in.
- Session is stored using secure HTTP-only cookies.

#### R2 - Browse public stories

As a reader, I can browse public stories so that I can discover novels to read.

Acceptance criteria:

- Home feed shows only published stories with at least one public chapter.
- Story cards show cover, title, author, primary genre, status, chapter count, and latest update.
- Blocked, hidden, draft, deleted, and mature-hidden stories are excluded when appropriate.
- Feed supports pagination or infinite loading.

#### R3 - Browse by genre and tag

As a reader, I can browse stories by genre and tag so that I can find stories matching my interests.

Acceptance criteria:

- Genre pages are public and SEO-indexable.
- Tag pages are public and SEO-indexable unless blocked by admin.
- Genre/tag pages support sorting and pagination.
- Story list respects mature content settings.

#### R4 - Search and filter stories

As a reader, I can search and filter stories so that I can narrow discovery results.

Acceptance criteria:

- Search supports query text.
- Filters include genre, tag, language, story status, maturity rating, minimum chapter count, and updated-within range.
- Sort options include relevance, trending, newest update, most read, and completed.
- Empty states are shown when no results match.
- Search result pages are shareable with query parameters.

#### R5 - View story page

As a reader, I can open a story page so that I can decide whether to read it.

Acceptance criteria:

- Story page shows cover, title, description, author, genres, tags, language, maturity rating, status, and chapter list.
- Public chapters are clearly marked readable.
- Early-access chapters are visible but locked when the reader lacks access.
- Page includes SEO metadata, Open Graph image, and canonical URL.
- Page renders useful content server-side.

#### R6 - Read public chapters

As a reader, I can read public chapters so that I can enjoy stories without payment.

Acceptance criteria:

- Public chapter content renders server-side.
- Chapter page shows story title, chapter title, author, previous/next chapter navigation, and reading content.
- Reader can move to previous and next readable chapters.
- Blocked or unreleased chapters do not expose content.
- Chapter view metric is recorded.

#### R7 - Save stories to library

As a reader, I can save stories to my library so that I can find them later.

Acceptance criteria:

- Logged-in reader can add a story to library.
- Logged-in reader can remove a story from library.
- Library page lists saved stories.
- Duplicate library records are not created.

#### R8 - Track reading progress

As a reader, I can continue reading from my latest position so that I do not lose progress.

Acceptance criteria:

- Logged-in reader progress is saved per chapter.
- Continue-reading page shows recently read stories/chapters.
- Chapter completion can be marked automatically or manually.
- Progress updates do not create duplicate records.

#### R9 - Follow stories and authors

As a reader, I can follow stories and authors so that I can keep track of updates.

Acceptance criteria:

- Reader can follow/unfollow a story.
- Reader can follow/unfollow an author.
- Follow counts are available for ranking and analytics.
- Duplicate follow records are prevented.

#### R10 - See locked early-access chapters

As a reader, I can see locked early-access chapters so that I understand what content is available to subscribers later.

Acceptance criteria:

- Locked chapters show title and release state but not content.
- Locked chapter page shows access reason.
- If monetization is disabled, CTA says Author Pass is coming soon or unavailable.
- If reader has active test grant or subscription, content is readable.

### Author Stories

#### A1 - Create author profile

As a registered user, I can create an author profile so that I can publish stories.

Acceptance criteria:

- User can create one author profile.
- Author profile requires pen name and slug.
- Slug must be unique.
- User role becomes or includes `author` after profile creation.
- Public author page becomes available.

#### A2 - Edit author profile

As an author, I can edit my author profile so that readers can learn about me.

Acceptance criteria:

- Author can edit pen name, bio, website, and avatar.
- Author cannot use another author's slug.
- Avatar upload uses Cloudinary MVP media adapter.
- Public page updates after save.

#### A3 - Create story

As an author, I can create a story so that I can publish a novel.

Acceptance criteria:

- Author can create story title, slug, description, language, maturity rating, status, genres, and tags.
- Story slug is unique per author.
- Story starts as draft.
- Story cannot be publicly visible until required metadata is complete.

#### A4 - Edit story metadata

As an author, I can edit my story metadata so that it remains accurate.

Acceptance criteria:

- Author can update title, description, cover, genres, tags, maturity rating, and story status.
- Author cannot edit stories they do not own.
- Changes are validated and audited.
- Public story page updates after save.

#### A5 - Upload story cover

As an author, I can upload a story cover so that my story has a visual identity.

Acceptance criteria:

- Author can upload supported image formats only.
- Image size and dimensions are validated.
- Upload is stored through `MediaStorageService` using Cloudinary in MVP.
- Story references the uploaded `media_asset` record.

#### A6 - Create draft chapter

As an author, I can create draft chapters so that I can prepare content before release.

Acceptance criteria:

- Author can create chapter title, chapter number, slug, summary, and content.
- Chapter content is sanitized.
- Editor JSON, sanitized HTML, and plain text are saved.
- Draft chapters are not visible to readers.

#### A7 - Schedule chapter release

As an author, I can schedule chapters for early access and public release so that subscribers can read early.

Acceptance criteria:

- Author can set `early_access_at` and `public_at`.
- `public_at` must be equal to or later than `early_access_at`.
- Chapter status becomes `scheduled`.
- Release worker promotes the chapter when timestamps are due.
- Author can preview scheduled chapter.

#### A8 - Publish chapter immediately

As an author, I can publish a chapter immediately so that readers can access it now.

Acceptance criteria:

- Author can publish a valid draft chapter now.
- Chapter status becomes `public`.
- `public_at` and `published_at` are set.
- Story public chapter counters update.
- Feed score refresh is triggered.

#### A9 - Archive chapter

As an author, I can archive a chapter so that it is no longer publicly readable.

Acceptance criteria:

- Author can archive only their own chapter.
- Archived chapter content is not shown to readers.
- Archived chapter remains available to author/admin.
- Audit log records the action.

#### A10 - View basic analytics

As an author, I can view basic story and chapter analytics so that I understand reader engagement.

Acceptance criteria:

- Dashboard shows views, unique readers, library adds, follows, chapter completions, and recent updates.
- Analytics are scoped to the author's own stories.
- MVP analytics can be delayed by batch jobs.

#### A11 - View monetization dashboard

As an author, I can see monetization status so that I understand whether Author Pass is available.

Acceptance criteria:

- Dashboard shows `disabled`, `coming_soon`, `eligible`, `onboarding_required`, or `active` status.
- If Stripe is disabled globally, real onboarding is hidden.
- If author country is unsupported, dashboard explains that monetization is unavailable.
- No real payments occur while `STRIPE_ENABLED=false`.

### Admin Stories

#### AD1 - Manage users

As an admin, I can view and disable users so that I can protect the platform.

Acceptance criteria:

- Admin can search users by username, email, display name, and status.
- Admin can disable or reactivate users.
- Disabled users cannot log in or publish.
- Action is stored in audit log.

#### AD2 - Manage stories and chapters

As an admin, I can moderate stories and chapters so that unsafe content can be removed.

Acceptance criteria:

- Admin can view stories and chapters by status, author, genre, and report count.
- Admin can block, hide, restore, or delete content according to platform rules.
- Blocked chapters do not expose content.
- Action is stored in moderation and audit tables.

#### AD3 - Manage genres and tags

As an admin, I can manage genres and blocked tags so that discovery remains organized.

Acceptance criteria:

- Admin can create and edit genres.
- Admin can activate/deactivate genres.
- Admin can block tags.
- Blocked tags are not usable for new story tagging.

#### AD4 - Review content reports

As an admin or moderator, I can review content reports so that user complaints are handled.

Acceptance criteria:

- Admin can view open reports.
- Admin can mark report as reviewing, resolved, or rejected.
- Admin can link a moderation action to a report.
- Reporter cannot access private moderation notes.

#### AD5 - Grant test author-pass access

As an admin, I can grant test author-pass access so that early-access logic can be tested before Stripe activation.

Acceptance criteria:

- Admin can grant reader access to an author's early-access chapters.
- Grant can expire.
- Grant can be revoked.
- Access service treats active grant like an active subscription.
- Action is audited.

### Monetization-Ready Stories

#### M1 - Store Stripe webhook events

As the platform, I can store Stripe webhook events so that subscription state can later be processed reliably.

Acceptance criteria:

- Stripe webhook endpoint verifies signature before processing.
- Duplicate Stripe events are ignored using `stripe_event_id` uniqueness.
- Webhook payload is stored.
- Processing error is stored if handling fails.

#### M2 - Keep checkout disabled until launch-ready

As the platform owner, I can keep checkout disabled so that no real payments happen before legal and payout setup is ready.

Acceptance criteria:

- `STRIPE_ENABLED=false` disables checkout creation.
- Disabled checkout returns safe error/coming-soon response.
- Frontend does not show live payment CTA when disabled.

#### M3 - Enable monetization only for supported countries

As the platform owner, I can restrict monetization by supported country so that Stripe Connect is only used where payouts are allowed.

Acceptance criteria:

- Author country is checked before onboarding.
- Unsupported countries cannot start payout onboarding.
- Admin can control supported country list through config or database.

#### M4 - Unlock early chapters from verified access only

As the platform, I can unlock early-access chapters only when subscription or test-grant access is verified server-side.

Acceptance criteria:

- Frontend success redirect does not unlock content by itself.
- Access service checks active subscription or admin grant.
- Expired/canceled subscriptions lose early-access permission.

### MVP Out-of-Scope User Stories

These should not be built in the first MVP unless explicitly reintroduced:

- Native iOS app.
- Native Android app.
- Real-time chat.
- Direct messages.
- Complex ML recommendations.
- In-app virtual currency.
- Per-chapter micropayments.
- Audiobook support.
- Collaborative writing.
- Advanced DRM.
- Full creator tax automation.

## Contractor Task Breakdown

### Workstream 1 - Project Setup and Architecture Foundation

Owner: Tech lead / full-stack contractor

Tasks:

- Create Turborepo monorepo structure.
- Configure pnpm workspaces.
- Add `turbo.json` task pipeline for `dev`, `build`, `lint`, `typecheck`, `test`, `db:migrate`, and `db:seed`.
- Create `apps/web` Next.js app.
- Create `apps/api` Node.js 24 LTS + NestJS app.
- Create `apps/worker` scheduled job app.
- Create shared packages: `auth`, `database`, `contracts`, `config`, `media`, `emails`, `logger`, `biome-config`, and `typescript-config`.
- Configure TypeScript path aliases.
- Configure Biome for formatting and linting.
- Configure Husky `pre-commit` and `commit-msg` hooks.
- Configure lint-staged for staged-file checks.
- Configure Commitlint with Conventional Commits.
- Configure type checking through Turborepo.
- Configure environment variable validation.
- Configure shared structured logger package.
- Add Docker Compose for local PostgreSQL and Redis.
- Add README with local setup instructions.

Deliverables:

- Repository can be cloned and run locally.
- `web`, `api`, and `worker` apps start successfully.
- Local PostgreSQL starts through Docker Compose.
- CI runs Turborepo-powered format check, lint, typecheck, test, and build commands.
- Shared logger package is available to API, worker, and frontend server code.

Dependencies:

- None.

Acceptance criteria:

- A new developer can run the system locally using documented commands.
- Environment variables are documented in `.env.example`.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` are documented.
- Pre-commit hook runs Biome/lint-staged checks.
- Commit message hook enforces Conventional Commits.
- No secrets are committed.

---

### Workstream 2 - Database and ORM

Owner: Backend/database contractor

Tasks:

- Choose ORM: Prisma recommended for contractor familiarity, Drizzle acceptable if team prefers lighter SQL-first tooling.
- Implement database schema for:
  - user profiles
  - author profiles
  - media assets
  - genres
  - tags
  - stories
  - story genres
  - story tags
  - chapters
  - library items
  - reading progress
  - story follows
  - author follows
  - author pass plans
  - author subscriptions
  - author subscriber grants
  - Stripe events
  - story metrics
  - chapter metrics
  - story feed scores
  - content reports
  - moderation actions
  - audit logs

- Add Better Auth required tables.
- Add database migrations.
- Add seed script for default genres.
- Add database indexes.
- Add repository layer or query services.
- Add test database setup.

Deliverables:

- ORM schema file.
- Migration files.
- Seed script.
- Repository/query service functions for core entities.
- Database README.

Dependencies:

- Project setup.

Acceptance criteria:

- Fresh database can be migrated from zero.
- Seed script creates default genres.
- Unique constraints prevent duplicate usernames, author slugs, story slugs per author, chapter numbers, and duplicate library/follow records.
- Important queries have indexes.

---

### Workstream 3 - Authentication and Authorization

Owner: Backend/full-stack contractor

Tasks:

- Configure Better Auth with PostgreSQL adapter.
- Implement email/password auth.
- Implement email verification.
- Implement password reset.
- Add optional Google OAuth if enabled.
- Mount auth routes in Next.js.
- Add shared auth helper package.
- Implement NestJS session validation guard.
- Implement role guard for `reader`, `author`, `moderator`, `admin`.
- Implement user status checks.
- Add CSRF/session security configuration.
- Add audit logs for login-sensitive and role-sensitive actions.

Deliverables:

- Working registration, login, logout, password reset, and email verification.
- Protected API routes.
- Role-based authorization utilities.
- Auth tests.

Dependencies:

- Database schema.
- Email provider configuration.

Acceptance criteria:

- User can register, verify email, log in, and log out.
- Disabled user cannot log in or perform protected actions.
- Author-only endpoints reject readers.
- Admin-only endpoints reject non-admin users.
- Auth sessions use secure HTTP-only cookies in production.

---

### Workstream 4 - Media Uploads

Owner: Backend/frontend contractor

Tasks:

- Implement `MediaStorageService` interface.
- Implement `CloudinaryMediaStorageService` for MVP.
- Implement placeholder `S3CompatibleMediaStorageService` interface for future migration.
- Add image validation: format, size, dimensions.
- Add upload endpoints for author avatars and story covers.
- Store media metadata in `media_assets` table.
- Build frontend upload UI.
- Add image preview and replace/remove behavior.

Deliverables:

- Cloudinary-backed image uploads.
- Media asset database records.
- Frontend upload components.
- Storage adapter documentation.

Dependencies:

- Auth.
- Database.
- Cloudinary account.

Acceptance criteria:

- Author can upload avatar.
- Author can upload story cover.
- Invalid file types are rejected.
- Oversized files are rejected.
- Business logic does not call Cloudinary directly outside the media adapter.

---

### Workstream 5 - Public Frontend Pages

Owner: Frontend contractor

Tasks:

- Convert Google Stitch GUI into production Next.js components.
- Build responsive layout with TailwindCSS.
- Build homepage/feed page.
- Build story detail page.
- Build chapter reading page.
- Build author profile page.
- Build genre page.
- Build tag page.
- Build search results page.
- Build locked chapter state.
- Add loading, empty, and error states.
- Add SEO metadata, Open Graph tags, canonical URLs, and structured data where appropriate.
- Add sitemap and robots configuration.

Deliverables:

- Responsive public web pages.
- Reusable UI components.
- SEO metadata implementation.
- Sitemap generation.

Dependencies:

- API endpoints for stories, chapters, authors, genres, tags, search, and feeds.
- GUI assets from Google Stitch.

Acceptance criteria:

- Public story pages render useful content server-side.
- Public chapter pages render public content server-side.
- Locked chapters do not expose restricted content in HTML or API response.
- Pages are usable on desktop, tablet, and smartphone widths.
- Sitemap includes public authors, stories, genres, tags, and chapters.

---

### Workstream 6 - Reader Features

Owner: Full-stack contractor

Tasks:

- Build reader profile page.
- Build library page.
- Implement save/remove story from library.
- Implement reading progress tracking API.
- Implement continue-reading page.
- Implement follow/unfollow story.
- Implement follow/unfollow author.
- Track chapter views and completion events.
- Add frontend buttons and states for library/follow/progress.

Deliverables:

- Reader library system.
- Reading progress system.
- Continue-reading page.
- Follow system.
- Basic reader metrics.

Dependencies:

- Auth.
- Story/chapter APIs.
- Database schema.

Acceptance criteria:

- Logged-in reader can save and remove stories.
- Logged-in reader can continue reading from latest progress.
- Anonymous users are prompted to log in for library/progress features.
- Duplicate library/follow records are not created.

---

### Workstream 7 - Author Dashboard and Publishing

Owner: Full-stack contractor

Tasks:

- Build author onboarding/profile creation flow.
- Build author dashboard.
- Build story list page.
- Build story create/edit form.
- Build genre/tag selector.
- Build story cover upload integration.
- Build chapter list page.
- Build chapter create/edit form.
- Add restricted rich-text editor.
- Sanitize and save chapter content.
- Implement draft, schedule, publish-now, and archive actions.
- Implement author preview mode.
- Implement basic author analytics page.
- Implement disabled monetization dashboard.

Deliverables:

- Author profile management.
- Story management.
- Chapter editor and scheduler.
- Author analytics page.
- Monetization placeholder page.

Dependencies:

- Auth and role guards.
- Media uploads.
- Story/chapter backend APIs.
- Metrics tables.

Acceptance criteria:

- User can become an author.
- Author can create a story.
- Author can create and edit draft chapters.
- Author can schedule early-access and public release dates.
- Author cannot edit another author's content.
- Chapter content is sanitized before rendering.

---

### Workstream 8 - Story and Chapter Backend APIs

Owner: Backend contractor

Tasks:

- Implement story CRUD service.
- Implement story metadata validation.
- Implement slug generation and uniqueness checks.
- Implement chapter CRUD service.
- Implement chapter content sanitizer.
- Implement chapter access service.
- Implement public story/chapter read APIs.
- Implement author story/chapter management APIs.
- Implement story counters.
- Implement audit logging for publish/archive/delete actions.

Deliverables:

- Story API module.
- Chapter API module.
- Access control service.
- Unit/integration tests.

Dependencies:

- Database.
- Auth.
- Media service.

Acceptance criteria:

- API enforces ownership and role checks.
- Draft chapters are not publicly readable.
- Early-access chapters are readable only by owner, admin/moderator, active subscriber, or active test grant.
- Public chapters are readable by everyone.
- Archived and blocked chapters do not expose content to readers.

---

### Workstream 9 - Scheduled Release Worker

Owner: Backend/DevOps contractor

Tasks:

- Implement scheduled worker app.
- Add job to promote chapters from scheduled to early-access.
- Add job to promote chapters to public.
- Update story counters after release.
- Refresh feed score after release.
- Add idempotency so reruns are safe.
- Add logs and failure handling.
- Configure MVP cron provider.

Deliverables:

- Worker app.
- Release promotion job.
- Deployment/cron configuration.
- Worker tests.

Dependencies:

- Chapter API/database.
- Feed score service.

Acceptance criteria:

- Due early-access chapters become readable to eligible users.
- Due public chapters become readable to everyone.
- Running worker multiple times does not corrupt counters.
- Worker logs success and failure states.

---

### Workstream 10 - Discovery, Search, and Feed

Owner: Backend/full-stack contractor

Tasks:

- Implement genre feed API.
- Implement tag feed API.
- Implement home feed API.
- Implement advanced search API.
- Implement PostgreSQL full-text search.
- Implement feed score calculation job.
- Implement search filters and sorting.
- Implement frontend feed/search/filter UI.
- Add pagination.
- Add empty states.

Deliverables:

- Feed APIs.
- Search API.
- Feed score job.
- Frontend discovery pages.

Dependencies:

- Story/chapter data.
- Metrics data.
- Frontend pages.

Acceptance criteria:

- Home feed returns only eligible public stories.
- Genre feed filters by selected genre.
- Search supports query and filters.
- Sort options work as expected.
- Feed results are paginated.

---

### Workstream 11 - Stripe-Ready Monetization, Disabled by Default

Owner: Backend contractor

Tasks:

- Add monetization feature flags.
- Implement author pass plan APIs.
- Implement admin test grant APIs.
- Implement subscription access checks.
- Implement Stripe webhook endpoint.
- Verify Stripe webhook signatures.
- Store Stripe webhook events.
- Add disabled checkout endpoint behavior.
- Add country support config.
- Add frontend disabled monetization messaging.

Deliverables:

- Stripe-ready backend module.
- Admin test grants.
- Disabled monetization UI.
- Webhook storage.

Dependencies:

- Auth.
- Database.
- Chapter access service.

Acceptance criteria:

- `STRIPE_ENABLED=false` prevents checkout creation.
- Webhooks are stored and deduplicated.
- Admin can create/revoke test author-pass grants.
- Test grants unlock early-access chapters.
- Unsupported author countries cannot start onboarding.

---

### Workstream 12 - Admin and Moderation

Owner: Full-stack contractor

Tasks:

- Build admin layout.
- Build user management page.
- Build story moderation page.
- Build chapter moderation page.
- Build content report queue.
- Build genre management page.
- Build tag blocking page.
- Build audit log viewer.
- Implement admin backend APIs.
- Implement moderator/admin role guards.

Deliverables:

- Admin dashboard.
- Moderation tools.
- Report handling.
- Audit log viewer.

Dependencies:

- Auth and roles.
- Story/chapter APIs.
- Moderation tables.

Acceptance criteria:

- Admin can disable users.
- Admin can block/hide stories and chapters.
- Admin can manage genres and blocked tags.
- Admin actions are recorded in audit logs.
- Non-admin users cannot access admin pages or APIs.

---

### Workstream 13 - Email and Notifications

Owner: Backend contractor

Tasks:

- Configure email provider.
- Build email templates for verification and password reset.
- Add optional new-chapter notification template.
- Add email sending adapter.
- Add delivery error logging.
- Ensure unsubscribe/preferences path exists if marketing/update emails are sent.

Deliverables:

- Email adapter.
- Transactional auth emails.
- Optional notification emails.

Dependencies:

- Auth.
- Email provider account.

Acceptance criteria:

- Verification emails send successfully.
- Password reset emails send successfully.
- Email provider can be changed through adapter/config.
- Sensitive tokens are not logged.

---

### Workstream 14 - DevOps and Deployment

Owner: DevOps/full-stack contractor

Tasks:

- Configure MVP hosting provider.
- Configure frontend deployment.
- Configure API deployment.
- Configure worker deployment.
- Configure managed PostgreSQL.
- Configure Cloudinary environment.
- Configure production environment variables.
- Configure domain and HTTPS.
- Configure cron/scheduler.
- Configure database backups or provider backup policy.
- Add deployment documentation.
- Add Dockerfile for API and worker.
- Keep cloud-ready deployment notes for AWS/GCP/Azure.

Deliverables:

- Production/staging deployment.
- CI/CD pipeline.
- Dockerfiles.
- Deployment runbook.
- Backup/restore notes.

Dependencies:

- Project setup.
- Environment/provider accounts.

Acceptance criteria:

- Staging environment is deployable from main branch or release branch.
- Production deployment is documented.
- API and worker can run as containers.
- Secrets are stored in hosting provider secret manager/environment settings.
- Database backup strategy is documented.

---

### Workstream 15 - Logging and Observability

Owner: Backend/DevOps contractor

Tasks:

- Create `packages/logger` shared package.
- Implement structured JSON logger.
- Add local pretty logging for development only.
- Add log redaction for passwords, tokens, cookies, auth headers, Stripe secrets, Cloudinary secrets, and other sensitive values.
- Add request ID middleware/interceptor for NestJS API.
- Add request ID propagation from Next.js server calls to API.
- Add request logging interceptor for method, route, status, duration, user ID, role, IP, and user agent.
- Add worker job logging for job start, success, failure, duration, and affected row counts.
- Add standardized business event log names.
- Add Sentry or equivalent error tracking hooks.
- Add database slow query logging threshold.
- Document log retention expectations.

Deliverables:

- Shared logger package.
- API request logging middleware/interceptor.
- Worker logging utilities.
- Error tracking integration.
- Logging documentation.

Dependencies:

- Project setup.
- Config package.
- Auth for user context enrichment.

Acceptance criteria:

- Every API request has a request ID.
- Response includes `x-request-id`.
- Logs include service name, environment, request ID, route, status, and duration.
- Authenticated logs include safe user ID and role.
- Sensitive fields are redacted.
- Worker jobs log start, finish, failure, duration, and affected counts.
- Unhandled API and worker errors are captured by error tracking.
- Full chapter content, auth cookies, tokens, passwords, and secrets are never logged.

---

### Workstream 16 - Security Hardening

Owner: Backend/security-minded contractor

Tasks:

- Add rate limiting for auth, publishing, uploads, and search.
- Add request validation using DTOs/Zod/class-validator.
- Add HTML sanitization for chapter content.
- Add upload validation.
- Add CSRF protection where required.
- Add secure headers.
- Add CORS policy.
- Add audit logging for sensitive actions.
- Add authorization tests for ownership boundaries.
- Verify locked chapter content is not leaked.

Deliverables:

- Security middleware/configuration.
- Validation layer.
- Authorization test suite.
- Security checklist.

Dependencies:

- Auth.
- Story/chapter APIs.

Acceptance criteria:

- Unauthorized users cannot mutate data.
- Authors cannot access another author's drafts.
- Locked content is not returned by API or rendered HTML.
- Malicious HTML is sanitized.
- Rate limits protect high-risk endpoints.

---

### Workstream 17 - QA and Testing

Owner: QA contractor / full-stack contractor

Tasks:

- Create test plan.
- Test request logging and request ID propagation.
- Test sensitive log redaction.
- Add unit tests for access rules, feed score, slug generation, and date scheduling.
- Add API integration tests.
- Add frontend component smoke tests.
- Add end-to-end tests for core flows.
- Test responsive layouts.
- Test SEO output for public pages.
- Test auth and role boundaries.
- Test scheduled release worker.
- Test Cloudinary upload failure cases.
- Test disabled Stripe behavior.
- Test that locked chapter content is not present in logs.
- Perform regression testing before launch.

Core E2E scenarios:

- Reader registration and login.
- Author creates profile.
- Author creates story.
- Author creates and schedules chapter.
- Reader sees locked early-access chapter.
- Admin grants test author-pass access.
- Reader can read early-access chapter after grant.
- Chapter becomes public after scheduled release.
- Reader saves story to library.
- Reader progress is saved.
- Admin blocks chapter and content is no longer readable.

Deliverables:

- QA test plan.
- Automated test suite.
- Manual regression checklist.
- Bug report template.
- Launch sign-off report.

Dependencies:

- Functional features complete.

Acceptance criteria:

- Critical user flows pass.
- Access-control tests pass.
- No known blocker bugs remain.
- MVP works on major desktop and mobile browsers.
- Public pages have expected SEO metadata.
- Logs contain request IDs and redact sensitive values.

---

### Suggested Contractor Team Composition

Minimum lean team:

- 1 full-stack lead.
- 1 frontend contractor.
- 1 backend contractor.
- 1 QA contractor part-time.

Better team:

- 1 technical lead/architect.
- 1 frontend contractor.
- 1 backend API contractor.
- 1 backend/database contractor.
- 1 DevOps contractor part-time.
- 1 QA contractor part-time.

### Suggested Build Order

1. Project setup.
2. Database schema.
3. Auth.
4. Media uploads.
5. Author/story/chapter backend.
6. Public frontend pages.
7. Author dashboard.
8. Reader library/progress.
9. Discovery/search/feed.
10. Release worker.
11. Admin/moderation.
12. Stripe-ready disabled monetization.
13. Logging and observability.
14. Security hardening.
15. QA and launch.

### Definition of Done for Contractor Delivery

A task is done only when:

- Code is merged.
- Tests are added or updated.
- Biome formatting/linting passes.
- Type checking passes.
- Feature works in staging.
- API errors are handled.
- Loading and empty states are handled where relevant.
- Authorization rules are enforced server-side.
- Documentation or README is updated if setup/config changes.
- No secrets are committed.
- Commit message follows Conventional Commits.
- `docs/progress/checklist.md` is updated.
- `docs/progress/handoff.md` is updated if work is paused or handed to another agent.
- Blockers and decisions are documented in `docs/progress/blockers.md` and `docs/progress/decisions.md` when relevant.
- The feature passes acceptance criteria.

## Implementation

### Phase 0 - Project Setup

1. Create Turborepo monorepo with `apps/web`, `apps/api`, `apps/worker`, and shared packages.
2. Configure pnpm workspaces and root `turbo.json` pipeline.
3. Add Biome formatting/linting, Husky Git hooks, lint-staged, and Commitlint.
4. Add Next.js + TailwindCSS frontend.
5. Add NestJS API running on Node.js 24 LTS.
6. Add PostgreSQL connection and migration tool.
7. Add Docker Compose for local PostgreSQL and Redis.
8. Add environment validation.
9. Add shared structured logger package.
10. Add CI checks: format check, lint, typecheck, tests, migration check, build.

Deliverables:

- Local developer setup works from README.
- Frontend and API can run locally.
- Database migrations can run locally and in deployment.

### Phase 1 - Auth and User Profiles

1. Install and configure Better Auth.
2. Create PostgreSQL-backed auth/session tables.
3. Add email/password auth.
4. Add email verification and password reset.
5. Add optional Google OAuth.
6. Create `user_profiles` table linked to Better Auth user ID.
7. Add role and status checks.
8. Add NestJS session validation guard.

Deliverables:

- User can register, verify email, log in, log out, and reset password.
- API can identify current user.
- Admin can disable a user.

### Phase 2 - Author and Story Publishing

1. Add author profile creation.
2. Add story create/edit/list/delete.
3. Add Cloudinary upload for story covers and author avatars.
4. Add genres and tags.
5. Add story metadata validation.
6. Add public story page with SEO metadata.
7. Add author profile page.

Deliverables:

- User can become an author.
- Author can create and edit story metadata.
- Public readers can view author and story pages.

### Phase 3 - Chapter Editor and Release Scheduling

1. Add restricted rich-text editor.
2. Store `editor_json`, sanitized `content_html`, and `content_text`.
3. Add chapter draft, schedule, publish-now, archive flows.
4. Add `early_access_at` and `public_at` scheduling.
5. Add release worker.
6. Add chapter access service.
7. Add public chapter page.

Deliverables:

- Author can create drafts and schedule chapters.
- Public chapters are readable.
- Early-access chapters are locked unless access is granted.
- Worker promotes scheduled chapters automatically.

### Phase 4 - Reader Features

1. Add library/bookmark system.
2. Add reading progress tracking.
3. Add continue-reading page.
4. Add story and author follows.
5. Add basic chapter view/completion metrics.

Deliverables:

- Reader can save stories.
- Reader can continue where they left off.
- Platform records basic engagement metrics.

### Phase 5 - Discovery and Search

1. Add genre feeds.
2. Add tag pages.
3. Add home feed.
4. Add PostgreSQL full-text search.
5. Add advanced filters.
6. Add feed score job.
7. Add sitemap generation.

Deliverables:

- Reader can discover stories by feed, genre, tag, search, and filters.
- Public content is SEO-indexable.
- Feed scores refresh on schedule.

### Phase 6 - Stripe-Ready Monetization, Disabled by Default

1. Add author pass plan tables.
2. Add author subscriptions tables.
3. Add admin test grants.
4. Add disabled monetization dashboard.
5. Add Stripe webhook endpoint and event table.
6. Add feature flags: `STRIPE_ENABLED=false`, country support list, admin enablement.
7. Add checkout and customer portal endpoints but keep disabled until activation.

Deliverables:

- Architecture is ready for Stripe.
- Early-access access logic can be tested with admin grants.
- No real payments are active until explicitly enabled.

### Phase 7 - Admin and Moderation

1. Add admin dashboard.
2. Add user moderation.
3. Add story/chapter moderation.
4. Add content reports.
5. Add genre/tag management.
6. Add audit logs.

Deliverables:

- Admin can manage unsafe or broken content.
- Admin can disable users, authors, stories, and chapters.
- Important actions are auditable.

### Phase 8 - Logging and Observability

1. Add shared structured logger package.
2. Add API request logging with request IDs.
3. Add worker job logging.
4. Add frontend server-side logging for route handlers/server actions.
5. Add error tracking integration.
6. Add slow query logging.
7. Add log redaction rules.
8. Add logging documentation.

Deliverables:

- API, worker, and frontend server logs are structured and searchable.
- Request IDs propagate across frontend and API.
- Sensitive values are redacted.
- Errors are captured in an error tracking tool.

### Phase 9 - Deployment

1. Deploy frontend to Vercel, Netlify, or Cloudflare.
2. Deploy API to Render, Railway, Fly.io, or container host.
3. Deploy PostgreSQL to Neon/Supabase/Railway/Render or managed Postgres.
4. Configure Cloudinary.
5. Configure email provider.
6. Configure cron/release worker.
7. Add production environment variables.
8. Add backup/export process for database and media metadata.

Deliverables:

- MVP production environment is live.
- Deployment can later migrate to AWS/GCP/Azure using containers and managed services.

## Milestones

### Milestone 1 - Foundation

- Turborepo monorepo ready.
- Next.js app ready.
- Bun + NestJS API ready.
- PostgreSQL migrations ready.
- Better Auth configured.

Acceptance criteria:

- Developer can run the full system locally.
- User can register and log in.
- API can authenticate requests.

### Milestone 2 - Publishing Core

- Author profiles.
- Story CRUD.
- Genres and tags.
- Cloudinary uploads.
- Public story and author pages.

Acceptance criteria:

- Author can create a story with cover, description, genres, and tags.
- Public user can view the story page.
- Story page has SEO metadata.

### Milestone 3 - Chapter System

- Chapter editor.
- Draft and scheduled chapters.
- Public chapters.
- Early-access chapters.
- Release worker.
- Chapter access service.

Acceptance criteria:

- Author can schedule a chapter for early access and public release.
- Reader without access sees locked state.
- Reader with test grant can read early chapter.
- Public release happens automatically.

### Milestone 4 - Reader Experience

- Library.
- Reading progress.
- Continue reading.
- Follows.
- Basic metrics.

Acceptance criteria:

- Reader can save a story.
- Reader progress updates after reading.
- Continue-reading list shows latest position.

### Milestone 5 - Discovery

- Home feed.
- Genre feeds.
- Tag pages.
- Search and filters.
- Feed score job.
- Sitemap.

Acceptance criteria:

- Reader can find stories using search and filters.
- Genre pages list ranked stories.
- Sitemap exposes public indexable pages.

### Milestone 6 - Monetization-Ready

- Stripe-ready data model.
- Webhook endpoint.
- Disabled author monetization dashboard.
- Admin test grants.

Acceptance criteria:

- No real payment is active by default.
- Admin can grant test author-pass access.
- Stripe webhooks can be tested in sandbox mode.

### Milestone 7 - Admin and Launch Hardening

- Admin moderation.
- Content reports.
- Audit logs.
- Rate limits.
- Structured logging.
- Request ID propagation.
- Error tracking.
- Production deployment.

Acceptance criteria:

- Admin can disable harmful users/content.
- Errors are tracked.
- MVP can be safely opened to beta users.

## Gathering Results

The MVP should be evaluated by product, technical, and monetization-readiness metrics.

### Product Metrics

- Number of registered users.
- Number of active readers per day/week/month.
- Number of active authors.
- Number of published stories.
- Number of public chapters.
- Average chapters read per session.
- Library adds per story.
- Search usage and search-to-read conversion.
- Genre feed click-through rate.
- Reader retention after 1, 7, and 30 days.

### Publishing Metrics

- Average time for author to create first story.
- Average time for author to publish first chapter.
- Number of scheduled chapters.
- Number of authors publishing weekly.
- Chapter completion rate.
- Story follow rate.

### Technical Metrics

- Log coverage for API, worker, and frontend server errors.
- Percentage of API requests with request ID.
- Error tracking event volume.
- Public page response time.
- API p95 latency.
- Error rate.
- Database slow queries.
- Scheduled chapter release success rate.
- Search response time.
- Feed refresh duration.
- Uptime.
- Worker job success/failure counts.
- Log redaction test pass rate.

### SEO Metrics

- Number of indexed story pages.
- Number of indexed chapter pages.
- Number of indexed author pages.
- Organic search impressions.
- Organic search clicks.
- Duplicate/canonical page issues.
- Sitemap submission success.

### Monetization-Readiness Metrics

Because Stripe is disabled at MVP launch, track readiness instead of revenue:

- Number of authors eligible for monetization.
- Number of authors interested in Author Pass.
- Number of readers clicking locked early-access chapters.
- Number of admin-granted test passes used.
- Conversion from locked chapter page to email waitlist or interest signal.

### Launch Decision Checklist

Before enabling real Stripe payments:

- Legal terms and creator payout terms are ready.
- Supported payout countries are defined.
- Tax and platform-fee handling is reviewed.
- Refund/cancellation policy is published.
- Stripe Connect onboarding is tested.
- Webhook subscription state is reliable.
- Admin can disable monetization for an author.
- Locked chapter access is fully server-enforced.

## AI Agent Execution Prompt

Use the following prompt to instruct an AI coding agent to implement this MVP. Paste the full architecture spec above together with this prompt into the agent context.

```text
You are a senior full-stack AI coding agent. Your task is to implement the MVP web novel platform described in the attached architecture specification.

Project goal:
Build a responsive, SEO-friendly MVP web platform similar to Wattpad with author early-access monetization architecture prepared but disabled by default. Readers can register, discover, read, save, and track stories. Authors can publish stories and scheduled chapters. Admins can moderate content. Stripe is architected but disabled for launch.

Primary technical stack:
- Runtime: Node.js 24 LTS
- Package manager/workspaces: pnpm workspaces
- Monorepo: Turborepo + pnpm workspaces
- Frontend: Next.js App Router + TailwindCSS
- UI: shadcn/ui-style local components + Radix UI primitives + lucide-react, stored in packages/ui
- Rich text editor: TipTap/ProseMirror for chapter authoring
- Backend API: Node.js 24 LTS + NestJS
- Worker: Node.js 24 LTS/NestJS-compatible scheduled worker app
- Auth: Better Auth with PostgreSQL-backed sessions
- Database: PostgreSQL
- ORM: Prefer Prisma unless the repository already uses Drizzle
- Media: Cloudinary for MVP, behind a MediaStorageService interface
- Future storage compatibility: S3-compatible storage such as S3, MinIO, RustFS, or Cloudflare R2
- Search: PostgreSQL full-text search for MVP
- Payments: Stripe-ready data model and webhook endpoint, but STRIPE_ENABLED=false by default
- Deployment target: easy MVP hosting first, cloud-provider-ready later through containers and env-based config

Non-negotiable architecture rules:
1. Use Turborepo for monorepo task orchestration.
2. Use pnpm workspaces for package management.
3. Keep frontend, API, worker, and shared packages separated.
4. Apps must not import from other apps directly. Apps may import only from shared packages.
5. Keep all provider-specific code behind adapters or service interfaces.
6. Do not hard-code Cloudinary-specific URLs into domain logic.
7. Do not activate real Stripe checkout while STRIPE_ENABLED=false.
8. Do not expose draft, scheduled, archived, blocked, or locked early-access chapter content to unauthorized users.
9. Enforce all authorization server-side.
10. Public story, author, genre, tag, and public chapter pages must be SEO-friendly.
11. Maintain `docs/progress/*` after every work session so humans and other AI agents can continue with full context.
12. Read and follow root `DESIGN.md` before implementing or changing frontend UI. Document any approved deviation in `DESIGN.md`.

Target repository structure:

web-novel-platform/
  apps/
    web/                  # Next.js + TailwindCSS frontend
    api/                  # Node.js 24 LTS + NestJS API
    worker/               # Scheduled jobs
  packages/
    auth/                 # Better Auth config and helpers
    database/             # ORM schema, migrations, seeds
    config/               # Shared env validation
    contracts/            # DTOs, Zod schemas, API types
    ui/                   # shadcn/ui-style local components, Radix wrappers, story UI
    media/                # Cloudinary and S3-compatible adapters
    emails/               # Email templates and adapter
    eslint-config/        # Shared lint config
    typescript-config/    # Shared tsconfig presets
  docker/
  infra/
    docker-compose.yml
  DESIGN.md              # Product/UI design source of truth from Google Stitch and design decisions
  docs/
    progress/
      README.md
      checklist.md
      decisions.md
      blockers.md
      handoff.md
      session-log.md
  package.json
  turbo.json
  pnpm-lock.yaml
  tsconfig.json

Implementation approach:
Before implementing, read the architecture spec, root `DESIGN.md`, and `docs/progress/*`. Work incrementally. After every major step, run lint, typecheck, tests where available, and build. Do not skip acceptance criteria. Prefer small, reviewable commits or checkpoints.

Progress tracking requirement:
Create and maintain `docs/progress/` so work can be handed off across agents. Keep all progress notes short and to the point. Update progress before ending every session, before switching phases, and after resolving blockers.

Required design/progress files:
- `DESIGN.md`: UI/product design source of truth. Must be followed for frontend and shared UI work.
- `docs/progress/README.md`: explains progress tracking rules.
- `docs/progress/checklist.md`: phase/task checklist with status, owner, short note, and last updated date.
- `docs/progress/decisions.md`: implementation decisions and reasons.
- `docs/progress/blockers.md`: active blockers and needed action.
- `docs/progress/handoff.md`: current state, next steps, validation results.
- `docs/progress/session-log.md`: short chronological session summaries.

Allowed checklist statuses:
- `not_started`
- `in_progress`
- `blocked`
- `needs_review`
- `done`
- `skipped`

Checklist row format:
`| ID | Phase | Task | Status | Owner | Short note | Last updated |`

Progress note rules:
- Short note must be one sentence.
- Prefer fewer than 120 characters.
- Do not mark `done` unless acceptance criteria pass.
- Add blockers to `blockers.md` immediately.
- Add decisions to `decisions.md` immediately.
- Update `handoff.md` at the end of each session.

Phase 0 - Foundation:
1. Create root `DESIGN.md` with design source, design principles, tokens, page specs, component specs, and accepted deviations table.
2. Create `docs/progress/` with README, checklist, decisions, blockers, handoff, and session-log files.
3. Create the Turborepo monorepo.
4. Configure pnpm workspaces.
5. Create apps/web using Next.js App Router and TailwindCSS.
6. Add shadcn/ui-style local components, Radix UI primitives, lucide-react, and packages/ui.
7. Create apps/api using NestJS running on Node.js 24 LTS.
8. Create apps/worker for scheduled jobs.
9. Create shared packages: auth, database, config, contracts, media, emails, logger, biome-config, typescript-config.
10. Add root turbo.json with dev, build, lint, typecheck, test, db:migrate, and db:seed tasks.
11. Add Docker Compose for PostgreSQL and Redis.
12. Add .env.example with all required environment variables.
13. Add README with local development instructions.

Acceptance criteria for Phase 0:
- Root `DESIGN.md` exists and lists MVP pages, components, design tokens, and accepted-deviation process.
- `docs/progress/checklist.md` exists and includes all phases.
- `docs/progress/handoff.md` exists and shows current focus, next actions, and validation status.
- pnpm install works.
- pnpm dev starts web/API where possible.
- pnpm build works or has documented pending blockers.
- docker compose starts PostgreSQL and Redis.
- No secrets are committed.

Phase 1 - Database:
1. Implement PostgreSQL schema from the architecture spec.
2. Add Better Auth required tables.
3. Add user_profiles, author_profiles, media_assets, genres, tags, stories, story_genres, story_tags, chapters, library_items, reading_progress, story_follows, author_follows, author_pass_plans, author_subscriptions, author_subscriber_grants, stripe_events, story_metric_daily, chapter_metric_daily, story_feed_scores, content_reports, moderation_actions, and audit_logs.
4. Add indexes and unique constraints from the spec.
5. Add seed script for default genres.
6. Add database package exports for client and repositories.

Acceptance criteria for Phase 1:
- Fresh database migrates from zero.
- Seed script creates default genres.
- Unique constraints prevent duplicate usernames, author slugs, story slugs per author, chapter numbers per story, duplicate library records, and duplicate follows.

Phase 2 - Auth:
1. Configure Better Auth in packages/auth.
2. Mount browser-facing auth routes in apps/web at /api/auth/*.
3. Implement email/password registration and login.
4. Implement email verification and password reset hooks/stubs.
5. Add optional Google OAuth only if env vars are present.
6. Create user_profiles when a user registers.
7. Implement API session validation in apps/api.
8. Add role guards for reader, author, moderator, admin.
9. Add user status checks so disabled users cannot act.

Acceptance criteria for Phase 2:
- User can register, log in, log out, and request password reset.
- Current user can be resolved by API.
- Author-only routes reject normal readers.
- Admin-only routes reject non-admin users.

Phase 3 - Media:
1. Implement MediaStorageService interface in packages/media.
2. Implement CloudinaryMediaStorageService.
3. Add S3CompatibleMediaStorageService placeholder for future provider support.
4. Add upload validation for image type, size, and dimensions.
5. Add endpoints for avatar and story cover uploads.
6. Store media metadata in media_assets.

Acceptance criteria for Phase 3:
- Author can upload avatar.
- Author can upload story cover.
- Invalid or oversized files are rejected.
- Business logic only talks to MediaStorageService, not Cloudinary directly.

Phase 4 - Story and Chapter APIs:
1. Implement author profile creation and update.
2. Implement story CRUD with validation, slug generation, genre/tag assignment, and ownership checks.
3. Implement chapter CRUD with draft, scheduled, early_access, public, archived, and blocked states.
4. Store chapter editor_json, sanitized content_html, content_text, word_count, and reading_time_minutes.
5. Implement chapter access service exactly according to the spec.
6. Implement public read APIs for stories, authors, chapters, genres, tags, home feed, genre feed, and search.
7. Implement author APIs for story/chapter management.
8. Add audit logs for publish, archive, delete, and moderation-sensitive actions.

Acceptance criteria for Phase 4:
- Draft chapters are not publicly readable.
- Scheduled chapters are not publicly readable before release.
- Early-access chapters are readable only by owner, admin/moderator, active subscriber, or active test grant.
- Public chapters are readable by everyone.
- Archived and blocked chapters do not expose content to readers.

Phase 5 - Frontend Public Pages:
1. Read `DESIGN.md` and follow its page/component specifications.
2. Convert the provided Google Stitch GUI into production Next.js/Tailwind components.
3. Build reusable shadcn/ui-style components in packages/ui using Radix UI primitives where accessibility behavior is needed.
4. Use lucide-react for icons.
5. Build responsive layout.
6. Build homepage/feed page.
7. Build story detail page.
8. Build chapter reading page.
9. Build author profile page.
10. Build genre page.
11. Build tag page.
12. Build search page with filters.
13. Build locked chapter state.
14. Add SEO metadata, Open Graph tags, canonical URLs, and sitemap.
15. Update `DESIGN.md` if any frontend implementation deviates from the design reference.

Acceptance criteria for Phase 5:
- Public story pages render useful content server-side.
- Public chapter pages render public content server-side.
- Locked chapters do not leak content in HTML or API response.
- Pages work on desktop, tablet, and mobile widths.

Phase 6 - Author Dashboard:
1. Build author onboarding/profile flow.
2. Build author dashboard.
3. Build story list, create, and edit pages.
4. Build chapter list, create, and edit pages.
5. Add restricted rich-text editor using TipTap/ProseMirror.
6. Add chapter schedule form for early_access_at and public_at.
7. Add publish-now and archive actions.
8. Add basic analytics page.
9. Add disabled monetization dashboard.

Acceptance criteria for Phase 6:
- User can become an author.
- Author can create a story.
- Author can create, edit, schedule, publish, and archive chapters.
- Author cannot edit another author's content.

Phase 7 - Reader Features:
1. Build reader library page.
2. Implement save/remove story.
3. Implement reading progress tracking.
4. Build continue-reading page.
5. Implement story follow and author follow.
6. Track chapter views and completions.

Acceptance criteria for Phase 7:
- Reader can save and remove stories.
- Reader progress updates after reading.
- Continue-reading list shows latest position.
- Duplicate library/follow records are prevented.

Phase 8 - Discovery, Search, and Feed:
1. Implement PostgreSQL full-text search.
2. Implement home feed, genre feed, and tag feed.
3. Implement advanced filters: query, genre, tag, language, story status, maturity rating, minimum chapter count, updated-within range.
4. Implement feed score calculation job from the spec.
5. Add sorting: relevance, trending, newest update, most read, completed.
6. Add pagination.

Acceptance criteria for Phase 8:
- Home feed returns only eligible public stories.
- Genre feed filters correctly.
- Search supports query and filters.
- Feed results are paginated and deterministic.

Phase 9 - Scheduled Release Worker:
1. Implement worker job that runs every 5-15 minutes.
2. Promote scheduled chapters to early_access when early_access_at <= now.
3. Promote scheduled or early_access chapters to public when public_at <= now.
4. Update story counters.
5. Refresh feed scores.
6. Make worker idempotent.
7. Log success/failure states.

Acceptance criteria for Phase 9:
- Due early-access chapters become readable to eligible users.
- Due public chapters become readable to everyone.
- Rerunning worker does not corrupt counters.

Phase 10 - Monetization-Ready, Disabled by Default:
1. Implement author pass plan tables and APIs.
2. Implement author subscription table support.
3. Implement admin test grants.
4. Implement Stripe webhook endpoint and signature verification.
5. Store Stripe events idempotently.
6. Add checkout/customer portal endpoint stubs that return disabled/coming-soon when STRIPE_ENABLED=false.
7. Add country support config.
8. Ensure access service treats active test grants like subscriptions.

Acceptance criteria for Phase 10:
- STRIPE_ENABLED=false prevents checkout creation.
- Stripe webhook events are stored and deduplicated.
- Admin can create/revoke test author-pass grants.
- Test grants unlock early-access chapters.

Phase 11 - Admin and Moderation:
1. Build admin dashboard.
2. Add user management.
3. Add story/chapter moderation.
4. Add content report queue.
5. Add genre management.
6. Add tag blocking.
7. Add audit log viewer.
8. Enforce admin/moderator route guards.

Acceptance criteria for Phase 11:
- Admin can disable users.
- Admin can block/hide stories and chapters.
- Admin can manage genres and blocked tags.
- Non-admin users cannot access admin pages or APIs.

Phase 12 - Security, QA, and Launch:
1. Add rate limiting for auth, publishing, uploads, and search.
2. Add DTO validation for all mutation endpoints.
3. Add HTML sanitization for chapter content.
4. Add secure headers and CORS policy.
5. Add error handling and structured logs.
6. Add Sentry or equivalent error tracking hooks.
7. Add unit tests for access rules, feed score, slug generation, and scheduling.
8. Add integration tests for API flows.
9. Add E2E tests for core flows.
10. Add deployment docs and Dockerfiles for API/worker.

Core E2E tests:
- Reader registration and login.
- Author creates profile.
- Author creates story.
- Author creates and schedules chapter.
- Reader sees locked early-access chapter.
- Admin grants test author-pass access.
- Reader can read early-access chapter after grant.
- Chapter becomes public after scheduled release.
- Reader saves story to library.
- Reader progress is saved.
- Admin blocks chapter and content is no longer readable.

Acceptance criteria for Phase 12:
- Critical E2E tests pass.
- Access-control tests pass.
- Public pages include SEO metadata.
- API and worker can run as containers.
- No known blocker bugs remain.

Coding standards:
- Follow `DESIGN.md` for frontend and shared UI implementation.
- Use TypeScript everywhere.
- Prefer explicit DTOs and validation schemas.
- Keep domain services testable.
- Do not put business logic inside React components.
- Do not put SQL directly in controllers unless unavoidable.
- Use repository/service boundaries.
- Keep provider-specific integrations in adapter packages or modules.
- Return consistent API errors.
- Add loading, empty, and error states to frontend screens.
- Update README/docs when setup changes.

Definition of done:
A task is done only when code is implemented, typed, linted, tested where appropriate, documented if configuration changed, `DESIGN.md` is updated for UI/design changes, progress docs are updated, and the task is accepted against the criteria above. Do not mark incomplete placeholders as done. If a feature cannot be completed because credentials or external accounts are missing, create a safe stub, document the missing requirement in `docs/progress/blockers.md`, and keep the app runnable.

Start with Phase 0 and proceed phase by phase. Before beginning each phase, inspect the existing repository state, root `DESIGN.md`, and `docs/progress/*`. Do not overwrite working code unnecessarily. After each phase, update `docs/progress/checklist.md`, `docs/progress/session-log.md`, and `docs/progress/handoff.md`, then summarize what changed, what commands were run, what passed, what failed, and what remains.
```

### Short AI Agent Prompt

Use this shorter version when the agent already has the full spec in context.

```text
Implement the MVP web novel platform from the attached SPEC-001 architecture document.

Use Node.js 24 LTS, Turborepo, and pnpm workspaces. Create apps/web, apps/api, apps/worker and shared packages auth, database, config, contracts, ui, media, emails, logger, biome-config, and typescript-config.

Use Next.js App Router + TailwindCSS for the frontend, shadcn/ui-style local components + Radix UI primitives + lucide-react for UI, TipTap/ProseMirror for chapter editing, Node.js 24 LTS + NestJS for the backend API, PostgreSQL with Prisma preferred for data, Better Auth for auth, Cloudinary behind a MediaStorageService for MVP media, PostgreSQL full-text search for MVP search, and Stripe-ready tables/webhook with STRIPE_ENABLED=false by default.

Build phase by phase:
1. Foundation monorepo, Docker Compose, env validation, CI scripts.
2. Database schema, migrations, seed genres.
3. Better Auth and role/session guards.
4. Media adapter and uploads.
5. Story/chapter APIs and server-side chapter access control.
6. SEO public pages.
7. Author dashboard and chapter scheduling.
8. Reader library, progress, and follows.
9. Discovery/search/feed score job.
10. Scheduled release worker.
11. Stripe-ready disabled monetization and admin test grants.
12. Admin/moderation.
13. Security hardening, tests, and deployment docs.

Critical constraints:
- Follow root `DESIGN.md` for UI/page/component behavior and document deviations there.
- Never expose unauthorized chapter content.
- Enforce authorization server-side.
- Do not activate real Stripe checkout while STRIPE_ENABLED=false.
- Keep provider-specific code behind adapters.
- Public story, author, genre, tag, and public chapter pages must be SEO-friendly.
- Apps must not import other apps directly; use shared packages only.
- Maintain `docs/progress/checklist.md`, `docs/progress/handoff.md`, `docs/progress/decisions.md`, `docs/progress/blockers.md`, and `docs/progress/session-log.md` for cross-agent continuity.

After each phase, run lint, typecheck, tests where available, and build. Update `DESIGN.md` when UI/design behavior changed, update `docs/progress/*` with short notes, then report what changed, commands run, pass/fail status, and remaining blockers.
```

## Public Page Specification AI Prompt

Use this prompt when all core phases are already implemented and the next AI agent must create detailed frontend/page specifications for public pages in `DESIGN.md`. This prompt is for design and specification work first. The agent must create or update the UI design in Google Stitch through the configured MCP tools before writing final page specifications into `DESIGN.md`. The agent should not immediately code unless explicitly asked after the page specs and Google Stitch design are approved.

```text
You are a senior product designer, frontend architect, and UX specification agent for a web novel platform MVP.

The core architecture and implementation phases are assumed to be complete or mostly complete. Your task is to create detailed public-page specifications in root DESIGN.md so another frontend agent can implement or refine the UI consistently.

You must not rely on chat history. Before doing any design/spec work, read:
1. SPEC-001 architecture document.
2. Root DESIGN.md.
3. docs/progress/checklist.md.
4. docs/progress/handoff.md.
5. docs/progress/decisions.md.
6. docs/progress/blockers.md.
7. Current apps/web routes and packages/ui components.
8. Existing Google Stitch project/screens through the configured MCP tools, if available.

Mandatory Google Stitch-first workflow:
1. Inspect existing Google Stitch screens through MCP.
2. Create or update the UI design for each public page in Google Stitch before finalizing `DESIGN.md`.
3. Use the architecture and existing design system as constraints.
4. Do not skip Google Stitch design work unless MCP is unavailable.
5. If MCP is unavailable, document the blocker in `docs/progress/blockers.md` and create a temporary text-only design draft in `DESIGN.md` marked `pending_stitch_design`.
6. After Google Stitch updates, record the Stitch project/screen references in `DESIGN.md` under each page's Google Stitch Design Source section.

Important design reference:
- The genre story listing page should be conceptually similar to Wattpad genre pages such as `/stories/romance`.
- Do not copy Wattpad branding, exact copy, proprietary layout, or visual identity.
- Use the reference only as a product pattern: genre title, subgenre/category navigation, story list/grid, filters, sorting, story cards, pagination/infinite load, and SEO-friendly public content.

Primary output:
1. Create or update the public page UI designs in Google Stitch using the configured MCP tools.
2. Update `DESIGN.md` with detailed specifications for all public pages, referencing the Google Stitch project/screens created or updated.

Secondary output:
Update docs/progress/checklist.md, docs/progress/session-log.md, and docs/progress/handoff.md with short progress notes.

Use this stack and design system:
- Next.js App Router.
- TailwindCSS.
- shadcn/ui-style local components in packages/ui.
- Radix UI primitives for accessible interactive components.
- lucide-react for icons.
- Public pages must be SEO-readable and responsive.
- Public pages must work on desktop, tablet, and smartphone.

Do not expose unauthorized chapter content in public specs. Locked early-access pages may show metadata and CTA, but never chapter body content.

Public pages to specify:
1. Landing page: `/`
2. Genre index page: `/genres`
3. Genre story listing page: `/genres/[genreSlug]`
4. Tag story listing page: `/tags/[tagSlug]`
5. Search page: `/search`
6. Story detail page: `/stories/[authorSlug]/[storySlug]`
7. Public chapter reading page: `/stories/[authorSlug]/[storySlug]/chapter/[chapterSlug]`
8. Author profile page: `/authors/[authorSlug]`
9. Author stories page or tab: `/authors/[authorSlug]/stories`
10. Login/register public pages if not already covered: `/auth/login`, `/auth/register`, `/auth/forgot-password`
11. Static public pages: `/about`, `/terms`, `/privacy`, `/content-guidelines`, `/contact`
12. Public 404 and error pages.

For every page, first create or update its corresponding Google Stitch screen, then write a DESIGN.md section using this exact template:

## Page: <Page Name>

### Route

`<route>`

### Google Stitch Design Source

- Stitch project/screen name or ID.
- MCP action taken: created, updated, reviewed, or pending.
- Last synced date.

### Purpose

<One short paragraph explaining why the page exists.>

### Primary Users

- Anonymous reader
- Logged-in reader
- Author
- Admin/moderator, only if relevant

### SEO Requirements

- Server-render main content.
- Page title pattern.
- Meta description pattern.
- Canonical URL rule.
- Open Graph image rule.
- Structured data, if applicable.
- Index/noindex rule.

### Data Requirements

List the API/data needed by the page. Include field names.

Example:
- genre: id, name, slug, description
- stories: id, title, slug, coverUrl, author, primaryGenre, tags, totalWords, publicChapters, storyStatus, maturityRating, readCount, libraryAdds, lastUpdatedAt
- filters: selectedGenre, selectedTags, language, status, maturity, sort, page

### Layout - Desktop

Describe the page layout at desktop width.

### Layout - Tablet

Describe the page layout at tablet width.

### Layout - Mobile

Describe the page layout at mobile width.

### Components

List components from packages/ui or components that must be created.

Example:
- PublicHeader
- PublicFooter
- StoryCard
- GenrePill
- SearchFilters
- SortSelect
- Pagination
- EmptyState
- LockedChapterCallout

### Interactions

List user interactions.

Example:
- Click story card opens story detail page.
- Change sort updates query params.
- Apply filter updates query params and reloads server results.
- Save to library prompts login if anonymous.

### Loading State

Describe loading/skeleton behavior.

### Empty State

Describe what appears when no data exists.

### Error State

Describe recoverable errors and fallback UI.

### Accessibility

List accessibility requirements.

Example:
- Keyboard accessible filters.
- Proper heading hierarchy.
- Alt text for story covers.
- ARIA labels for icon-only buttons.
- Focus visible for all controls.

### Analytics Events

List analytics events to emit.

Example:
- public.genre_viewed
- public.story_card_clicked
- public.search_submitted
- public.filter_changed

### Acceptance Criteria

- <Specific testable item.>
- <Specific testable item.>
- <Specific testable item.>

Now create detailed specs for each public page below.

---

# Detailed Requirements by Page

## 1. Landing Page `/`

The landing page is the public entry point for anonymous and logged-in users.

Must include:
- Public header with logo, browse/genres link, search entry, login/register or user menu.
- Hero section explaining the platform in one clear sentence.
- Primary CTA: Start Reading.
- Secondary CTA: Start Writing.
- Featured/trending story section.
- Genre discovery section.
- Recently updated stories section.
- Completed stories section.
- Author/creator value proposition section.
- Monetization-coming-soon mention only if useful; do not overemphasize Stripe.
- Footer with About, Terms, Privacy, Content Guidelines, Contact.

Landing page story card requirements:
- Cover image.
- Title.
- Author pen name.
- Primary genre.
- Story status: ongoing/completed/hiatus.
- Public chapter count.
- Last updated date.
- Optional short description excerpt.

Desktop layout suggestion:
- Header at top.
- Hero with text left, visual/story preview right.
- Horizontal story rails or responsive grid sections.
- Genre chips/grid.

Mobile layout suggestion:
- Compact header.
- Search prominent below hero or in header.
- Story rails become horizontal scroll or 2-column compact cards.
- CTAs stack vertically.

SEO:
- Indexable.
- Title: `<Platform Name> - Read and Publish Web Novels`.
- Meta description should mention reading stories, publishing novels, genres, and author early access without keyword stuffing.

Acceptance criteria:
- Anonymous user can understand product within 5 seconds.
- Start Reading CTA links to discovery/genre/search feed.
- Start Writing CTA prompts login or links to author onboarding if logged in.
- Main story sections are server-rendered.

## 2. Genre Index Page `/genres`

The genre index page helps users choose a genre before seeing stories.

Must include:
- Page heading: Browse Genres.
- Short intro text.
- Genre grid grouped by broad categories if available.
- Each genre item links to `/genres/[genreSlug]`.
- Optional story count per genre.
- Optional trending genre section.

Genre card/chip requirements:
- Genre name.
- Short description, if available.
- Story count, if available.
- Link target.

SEO:
- Indexable.
- Title: `Browse Web Novel Genres`.
- Canonical: `/genres`.

Acceptance criteria:
- All active genres are visible or searchable.
- Inactive genres are hidden.
- Page works without client-side JavaScript for basic navigation.

## 3. Genre Story Listing Page `/genres/[genreSlug]`

This page is similar in product purpose to Wattpad genre listing pages such as `/stories/romance`. It should help readers browse stories in a selected genre.

Must include:
- Public header.
- Genre heading, e.g. Romance Stories.
- Genre description.
- Subgenre/tag chips relevant to the genre.
- Sort control.
- Filter panel.
- Story results list/grid.
- Pagination or load-more.
- Empty state.
- SEO metadata.

Recommended sort options:
- Trending.
- Newest update.
- Most read.
- Completed.
- Recently added.

Recommended filters:
- Tags.
- Language.
- Story status: ongoing, completed, hiatus.
- Maturity rating: general, teen, mature.
- Minimum chapter count.
- Updated within: 7 days, 30 days, 90 days.

Recommended page sections:
1. Header/breadcrumb: Home > Genres > Romance.
2. Genre hero: title, description, story count.
3. Related tags/subgenres: chips, horizontally scrollable on mobile.
4. Results toolbar: result count, sort select, filter button.
5. Story list/grid.
6. Pagination/load more.
7. SEO text block at bottom, optional and concise.

Story result card requirements:
- Cover image with fixed aspect ratio.
- Title.
- Author pen name.
- Short description excerpt.
- Tags/genre chips.
- Status badge.
- Public chapters count.
- Word count or reading time estimate.
- Last updated date.
- Engagement indicators, if available: reads, saves, follows.
- Locked/early-access indicator only if the story has early-access chapters, but do not imply payment is active if Stripe is disabled.

Desktop layout suggestion:
- Left sidebar filters.
- Main column story list.
- Optional right rail for trending tags or featured stories.

Tablet layout suggestion:
- Filters collapse into top drawer/sheet.
- Story list remains 2-column grid or list depending design.

Mobile layout suggestion:
- Sticky top toolbar with sort/filter.
- Filters open in Radix Sheet.
- Story cards become compact vertical cards.
- Avoid dense metadata; prioritize cover, title, author, status, chapters, and short excerpt.

URL/query behavior:
- Sort and filters must be reflected in query params.
- Example: `/genres/romance?sort=trending&status=completed&updatedWithin=30d&page=2`.
- Query params must be shareable and server-readable.

SEO:
- Index base genre pages.
- Canonical base genre URL unless filters should be indexable later.
- Filtered query pages should generally use canonical pointing to base genre URL for MVP.
- Title pattern: `<Genre Name> Stories - Read Web Novels`.
- Meta description: include genre name, story discovery, and public reading.

Analytics:
- public.genre_viewed.
- public.genre_sort_changed.
- public.genre_filter_applied.
- public.genre_story_clicked.
- public.genre_load_more_clicked.

Acceptance criteria:
- Page displays only published stories with at least one public chapter.
- Blocked, deleted, hidden, draft, and mature-hidden stories are excluded according to viewer settings.
- Sort and filters update URL query params.
- Story cards link to public story detail pages.
- Page is useful when rendered server-side.
- Mobile filters are keyboard accessible and screen-reader friendly.

## 4. Tag Story Listing Page `/tags/[tagSlug]`

This page is similar to genre listing but centered on a tag.

Must include:
- Tag heading, e.g. `#enemies-to-lovers`.
- Short tag description or generated description.
- Related tags.
- Story results.
- Sort and filters.

Differences from genre page:
- No genre description unless tag has curated copy.
- Related tags are more important.
- Story results may span multiple genres.

Acceptance criteria:
- Blocked tags return 404 or safe unavailable page.
- Tag pages are indexable only for allowed tags.
- Results support same sorting/filtering behavior as genre page.

## 5. Search Page `/search`

The search page lets users find stories by text and filters.

Must include:
- Search input.
- Filter panel.
- Sort control.
- Results list.
- Empty state with suggestions.
- Recent/trending searches only if available; otherwise omit.

Search input behavior:
- Query should be reflected in `?q=`.
- Submitting search should perform server-side fetch.
- Search should not require JavaScript for basic results.

Filters:
- Genre.
- Tags.
- Language.
- Status.
- Maturity.
- Minimum chapters.
- Updated within.

Acceptance criteria:
- Search supports empty query with filters.
- No-results state suggests clearing filters or trying another keyword.
- Results never include unauthorized chapter content.

## 6. Story Detail Page `/stories/[authorSlug]/[storySlug]`

The story detail page helps users decide whether to read or save a story.

Must include:
- Cover image.
- Title.
- Author link.
- Description.
- Genre and tags.
- Status.
- Maturity rating.
- Language.
- Public chapter count.
- Total words, if available.
- Last updated date.
- Start Reading button.
- Save to Library button.
- Follow Story button.
- Chapter list.
- Locked early-access chapter rows if visible as metadata.

Chapter list row requirements:
- Chapter title.
- Chapter number.
- Public/locked state.
- Public release date or updated date.
- Reading progress indicator for logged-in readers if available.

SEO:
- Indexable if story is published and has public chapters.
- Structured data: Book or CreativeWork.
- Open Graph image should use story cover.

Acceptance criteria:
- Draft/hidden/blocked stories are not publicly readable.
- Public story data is server-rendered.
- Locked chapters do not expose content.
- Anonymous save/follow prompts login.

## 7. Chapter Reading Page `/stories/[authorSlug]/[storySlug]/chapter/[chapterSlug]`

The chapter page is optimized for reading.

Must include:
- Minimal public header or reading header.
- Story title link.
- Chapter title.
- Author link.
- Chapter content for public/authorized chapters.
- Previous/next navigation.
- Back to story link.
- Save/follow prompt, subtle.
- Locked chapter callout when unauthorized.

Reading layout requirements:
- Comfortable max width.
- Good line height.
- Font size readable on mobile.
- Avoid clutter.
- Use Tailwind Typography or equivalent prose styling.

Locked state:
- Show chapter title and story metadata.
- Show why locked: not released, subscriber-only early access, login required, or blocked.
- Do not render chapter body.
- If monetization disabled, CTA should say early access is unavailable/coming soon rather than payment checkout.

SEO:
- Public chapters indexable.
- Locked/non-public chapters noindex unless only metadata is intentionally indexable.
- Canonical chapter URL.

Acceptance criteria:
- Public chapter body is server-rendered.
- Unauthorized chapter body is never returned or rendered.
- Previous/next links skip inaccessible chapters unless linking to locked metadata is intended.

## 8. Author Profile Page `/authors/[authorSlug]`

The author profile page introduces the author and their public stories.

Must include:
- Author avatar.
- Pen name.
- Bio.
- Website link, if present.
- Follow author button.
- Story list or featured stories.
- Monetization badge/status only if active or coming soon is intentionally shown.

Acceptance criteria:
- Disabled authors are hidden or show safe unavailable state.
- Public story list excludes hidden/draft/deleted/blocked stories.
- Anonymous follow prompts login.

## 9. Author Stories Page or Tab `/authors/[authorSlug]/stories`

This page lists all public stories by an author.

Must include:
- Author summary header.
- Sort/filter by status and genre.
- Story list/grid.
- Empty state if author has no public stories.

Acceptance criteria:
- Only published stories are listed.
- Page is SEO-indexable.
- Story cards match the same public story card system.

## 10. Auth Public Pages

Routes:
- `/auth/login`
- `/auth/register`
- `/auth/forgot-password`

Must include:
- Simple accessible forms.
- Clear error messages.
- Link between login/register/forgot password.
- Optional Google OAuth button if configured.
- No distracting discovery content on form pages.

Acceptance criteria:
- Form labels are accessible.
- Errors are readable by screen readers.
- Disabled users cannot log in.

## 11. Static Public Pages

Routes:
- `/about`
- `/terms`
- `/privacy`
- `/content-guidelines`
- `/contact`

Must include:
- Public header/footer.
- Simple article layout.
- SEO metadata.
- Last updated date where legal/policy content applies.

Acceptance criteria:
- Pages are indexable except contact if product owner wants noindex.
- Content is readable without JavaScript.

## 12. Public 404 and Error Pages

Must include:
- Friendly message.
- Search link/input.
- Browse genres link.
- Home link.

Acceptance criteria:
- Missing story/author/genre pages show safe 404.
- Blocked content does not reveal private details.

# Shared Public Components to Specify

Add detailed component specs for:

1. PublicHeader
2. PublicFooter
3. StoryCard
4. CompactStoryCard
5. GenrePill
6. TagPill
7. SearchBar
8. SearchFilters
9. SortSelect
10. Pagination or LoadMoreButton
11. EmptyState
12. ErrorState
13. LockedChapterCallout
14. ChapterList
15. AuthorCard
16. StoryMetadataBadges
17. ResponsiveFilterSheet
18. Breadcrumbs

For every component, specify:
- Purpose.
- Props.
- States.
- Accessibility requirements.
- Responsive behavior.
- Used by pages.

# API Contract Check

For each page, verify whether existing API endpoints support the data needs.
If an API is missing, add a short note to docs/progress/blockers.md or docs/progress/checklist.md.
Do not silently invent frontend-only data.

# Progress Updates

Before finishing:
1. Confirm public page UI designs were created or updated in Google Stitch through MCP.
2. Update DESIGN.md with all page specs and Google Stitch references.
3. Update docs/progress/checklist.md.
4. Update docs/progress/session-log.md.
5. Update docs/progress/handoff.md.
6. Add missing API/data issues or MCP/Stitch issues to docs/progress/blockers.md.
7. Add design decisions to docs/progress/decisions.md.

Session-log notes must be short and specific.
Example:
- Added public genre page spec with filters, sort, SEO, and mobile behavior.
- Added StoryCard component contract.
- Blocked by missing read count field in genre feed API.

Final response format:
- Summary of DESIGN.md sections added.
- Missing APIs or blockers.
- Files changed.
- Validation commands run, if any.
```

### Short Public Page Spec Prompt

Use this shorter version if the agent already has the full architecture and repo context.

```text
Create detailed public-page specifications in DESIGN.md for the web novel MVP.

Before work, read SPEC-001, DESIGN.md, docs/progress/*, apps/web routes, packages/ui, and the existing Google Stitch project/screens through MCP.

Assume core phases are already implemented. Do not code unless asked. Your task is to design public pages in Google Stitch first, then specify public pages and shared public components in DESIGN.md.

Mandatory workflow:
1. Use MCP to inspect existing Google Stitch design.
2. Create or update public page screens in Google Stitch.
3. Record Stitch screen references in DESIGN.md.
4. If MCP is unavailable, update blockers.md and mark affected specs as `pending_stitch_design`.

Pages to specify:
- `/` landing page
- `/genres` genre index
- `/genres/[genreSlug]` genre story listing, conceptually similar to Wattpad `/stories/romance` but not copied
- `/tags/[tagSlug]` tag story listing
- `/search` search page
- `/stories/[authorSlug]/[storySlug]` story detail
- `/stories/[authorSlug]/[storySlug]/chapter/[chapterSlug]` chapter reading page
- `/authors/[authorSlug]` author profile
- `/authors/[authorSlug]/stories` author story list
- `/auth/login`, `/auth/register`, `/auth/forgot-password`
- `/about`, `/terms`, `/privacy`, `/content-guidelines`, `/contact`
- public 404/error pages

For every page include:
- route
- purpose
- primary users
- SEO requirements
- data requirements
- desktop/tablet/mobile layout
- components
- interactions
- loading state
- empty state
- error state
- accessibility
- analytics events
- acceptance criteria

For genre listing pages, include:
- genre heading and description
- related tags/subgenres
- sort: trending, newest update, most read, completed, recently added
- filters: tags, language, status, maturity, minimum chapter count, updated within
- story cards with cover, title, author, excerpt, genre/tags, status, chapters, word count, last updated, engagement indicators
- URL query behavior for sort/filter/page
- mobile filter sheet
- SEO canonical rules

Also specify shared components:
PublicHeader, PublicFooter, StoryCard, CompactStoryCard, GenrePill, TagPill, SearchBar, SearchFilters, SortSelect, Pagination/LoadMoreButton, EmptyState, ErrorState, LockedChapterCallout, ChapterList, AuthorCard, StoryMetadataBadges, ResponsiveFilterSheet, Breadcrumbs.

Update docs/progress/checklist.md, session-log.md, handoff.md, blockers.md, and decisions.md with short notes. Include which Google Stitch screens were created, updated, reviewed, or blocked. Include which Google Stitch screens were created, updated, reviewed, or blocked.
```

## Non-Public Page Specification AI Prompt

Use this prompt when all core phases are already implemented and the next AI agent must create detailed frontend/page specifications for authenticated and role-protected pages in `DESIGN.md`. This prompt is for design and specification work first. The agent must create or update the UI design in Google Stitch through the configured MCP tools before writing final page specifications into `DESIGN.md`. The agent should not immediately code unless explicitly asked after the page specs and Google Stitch design are approved.

```text
You are a senior product designer, frontend architect, and UX specification agent for authenticated dashboard/admin pages of a web novel platform MVP.

The core architecture and implementation phases are assumed to be complete or mostly complete. Your task is to create detailed non-public page specifications in root DESIGN.md so another frontend/full-stack agent can implement or refine the UI consistently.

You must not rely on chat history. Before doing any design/spec work, read:
1. SPEC-001 architecture document.
2. Root DESIGN.md.
3. docs/progress/checklist.md.
4. docs/progress/handoff.md.
5. docs/progress/decisions.md.
6. docs/progress/blockers.md.
7. Current apps/web routes, packages/ui components, API contracts, and auth/role guards.
8. Existing Google Stitch project/screens through the configured MCP tools, if available.

Mandatory Google Stitch-first workflow:
1. Inspect existing Google Stitch screens through MCP.
2. Create or update the UI design for each non-public page in Google Stitch before finalizing `DESIGN.md`.
3. Use role/access-control rules, dashboard workflows, and existing design tokens as constraints.
4. Do not skip Google Stitch design work unless MCP is unavailable.
5. If MCP is unavailable, document the blocker in `docs/progress/blockers.md` and create a temporary text-only design draft in `DESIGN.md` marked `pending_stitch_design`.
6. After Google Stitch updates, record the Stitch project/screen references in `DESIGN.md` under each page's Google Stitch Design Source section.

Primary output:
1. Create or update the non-public page UI designs in Google Stitch using the configured MCP tools.
2. Update `DESIGN.md` with detailed specifications for all non-public pages, referencing the Google Stitch project/screens created or updated.

Secondary output:
Update docs/progress/checklist.md, docs/progress/session-log.md, docs/progress/handoff.md, docs/progress/blockers.md, and docs/progress/decisions.md with short progress notes.

Use this stack and design system:
- Next.js App Router.
- TailwindCSS.
- shadcn/ui-style local components in packages/ui.
- Radix UI primitives for accessible interactive components.
- lucide-react for icons.
- TipTap/ProseMirror for chapter editing.
- Better Auth session state.
- Server-side role enforcement through API/session guards.

Important non-public page rules:
- All authenticated pages must be `noindex`.
- All authenticated pages must require a valid session.
- Role-protected pages must enforce access server-side, not only through UI hiding.
- Reader pages require logged-in user.
- Author pages require author role/profile ownership.
- Admin pages require admin or moderator role depending on page.
- Sensitive actions require confirmation UI.
- Sensitive actions should create audit logs through backend APIs.
- Never expose another author's drafts, private analytics, or locked chapter body content.
- Do not show real Stripe checkout flows while `STRIPE_ENABLED=false`.
- Disabled users must not access dashboards.

Non-public pages to specify:

Reader/account pages:
1. Reader dashboard: `/me`
2. Reader profile: `/me/profile`
3. Reader settings: `/me/settings`
4. Reader library: `/me/library`
5. Continue reading: `/me/reading-progress`
6. Reading history: `/me/history`
7. Following: `/me/following`
8. Notifications/preferences: `/me/notifications`
9. Account/security: `/account/security`
10. Account email/password: `/account/email`, `/account/password`
11. Account sessions/devices: `/account/sessions`
12. Account delete/deactivate: `/account/delete`

Author pages:
13. Author onboarding: `/dashboard/onboarding`
14. Author dashboard overview: `/dashboard`
15. Author profile: `/dashboard/profile`
16. Story list: `/dashboard/stories`
17. New story: `/dashboard/stories/new`
18. Edit story: `/dashboard/stories/[storyId]/edit`
19. Story chapters list: `/dashboard/stories/[storyId]/chapters`
20. New chapter: `/dashboard/stories/[storyId]/chapters/new`
21. Edit chapter: `/dashboard/stories/[storyId]/chapters/[chapterId]/edit`
22. Chapter scheduling: `/dashboard/stories/[storyId]/chapters/[chapterId]/schedule`
23. Story/chapter preview: `/dashboard/stories/[storyId]/preview`, `/dashboard/chapters/[chapterId]/preview`
24. Author analytics: `/dashboard/analytics`
25. Author monetization: `/dashboard/monetization`
26. Author media library, optional MVP utility: `/dashboard/media`

Admin/moderator pages:
27. Admin dashboard: `/admin`
28. User management: `/admin/users`
29. Author management: `/admin/authors`
30. Story moderation: `/admin/stories`
31. Chapter moderation: `/admin/chapters`
32. Content reports: `/admin/reports`
33. Genre management: `/admin/genres`
34. Tag management/blocking: `/admin/tags`
35. Author-pass test grants: `/admin/author-grants`
36. Monetization admin: `/admin/monetization`
37. Audit logs: `/admin/audit-logs`
38. Admin settings: `/admin/settings`

Dev/staging utility pages, optional and disabled in production:
39. Component/style guide: `/dev/styleguide`
40. Health/debug page: `/dev/health`
41. Test auth page: `/dev/test-auth`

For every page, first create or update its corresponding Google Stitch screen, then write a DESIGN.md section using this exact template:

## Page: <Page Name>

### Route

`<route>`

### Google Stitch Design Source

- Stitch project/screen name or ID.
- MCP action taken: created, updated, reviewed, or pending.
- Last synced date.

### Access Control

- Required auth state.
- Required role.
- Ownership rule, if any.
- Redirect/forbidden behavior.
- `noindex` rule.

### Google Stitch Design Source

- Stitch project/screen name or ID.
- MCP action taken: created, updated, reviewed, or pending.
- Last synced date.

### Purpose

<One short paragraph explaining why the page exists.>

### Primary Users

- Reader
- Author
- Moderator
- Admin

Only include relevant roles.

### Data Requirements

List the API/data needed by the page. Include field names.

Example:
- currentUser: id, username, displayName, role, status
- authorProfile: id, penName, slug, monetizationStatus
- stories: id, title, status, publicationStatus, publicChapters, totalWords, lastUpdatedAt

### Layout - Desktop

Describe page layout at desktop width.

### Layout - Tablet

Describe page layout at tablet width.

### Layout - Mobile

Describe page layout at mobile width.

### Components

List components from packages/ui or components that must be created.

Example:
- DashboardShell
- SidebarNav
- DataTable
- StoryEditorForm
- ChapterEditor
- ConfirmDialog
- EmptyState
- StatusBadge

### Interactions

List user interactions, including form submissions and destructive actions.

### Validation Rules

List client and server validation rules.

### Loading State

Describe skeleton/loading behavior.

### Empty State

Describe empty data states.

### Error State

Describe recoverable errors and fallback UI.

### Accessibility

List accessibility requirements.

### Audit / Logging Events

List audit or business events that should be emitted by backend actions.

Example:
- author.story_created
- author.chapter_scheduled
- admin.user_disabled
- admin.test_grant_created

### Acceptance Criteria

- <Specific testable item.>
- <Specific testable item.>
- <Specific testable item.>

Now create detailed specs for each non-public page below.

---

# Detailed Requirements by Page Group

## A. Shared Authenticated Layout

Specify a common authenticated layout used by `/me`, `/dashboard`, and `/admin` areas where appropriate.

Must include:
- Authenticated top bar.
- User/avatar menu.
- Role-aware navigation.
- Responsive sidebar or mobile drawer.
- Breadcrumbs for nested pages.
- Global loading/error boundary behavior.
- Session-expired behavior.
- Disabled-user behavior.

Desktop suggestion:
- Left sidebar navigation.
- Top bar with search/user menu.
- Main content area with max-width and page header.

Mobile suggestion:
- Top bar with menu button.
- Sidebar becomes Radix Sheet drawer.
- Forms become single-column.
- Data tables become stacked cards or horizontally scrollable with clear labels.

Acceptance criteria:
- Non-public pages are noindex.
- User cannot see nav items they are not allowed to access.
- Hidden nav is not security; backend still enforces permission.

## B. Reader Pages

### Reader Dashboard `/me`

Purpose:
A logged-in reader home showing continue reading, saved stories, follows, and account shortcuts.

Must include:
- Continue reading section.
- Recently saved stories.
- Followed authors/stories updates, if available.
- Profile completion/account shortcut.
- Empty state for new users.

Acceptance criteria:
- Requires login.
- Shows only current user's data.
- Anonymous user redirects to login.

### Reader Profile `/me/profile`

Must include:
- Display name.
- Username.
- Bio.
- Avatar upload.
- Country/language preference.
- Mature content toggle if allowed.

Validation:
- Username unique.
- Display name required.
- Bio length limited.
- Avatar image validated.

Acceptance criteria:
- User can update only their own profile.
- Username conflict shows clear error.

### Reader Settings `/me/settings`

Must include:
- Language preference.
- Mature content preference.
- Notification preferences shortcut.
- Account/security shortcuts.

Acceptance criteria:
- Settings persist after refresh.
- Mature content setting affects discovery where implemented.

### Reader Library `/me/library`

Must include:
- Saved stories.
- Filter by library status: saved, reading, completed, dropped.
- Sort by recently added, recently updated, title.
- Remove from library.

Acceptance criteria:
- Only current user's library is shown.
- Removing story asks for confirmation or provides undo.
- Empty state links to browse genres/search.

### Continue Reading `/me/reading-progress`

Must include:
- List of stories/chapters with last read position.
- Continue button.
- Progress percentage.
- Last read date.

Acceptance criteria:
- Progress belongs only to current user.
- Deleted/blocked chapters do not expose content.

### Reading History `/me/history`

Must include:
- Chronological list of recently read chapters.
- Clear history action, optional.
- Link to story/chapter if still accessible.

Acceptance criteria:
- Blocked/unavailable content shows safe unavailable state.
- Clear history requires confirmation.

### Following `/me/following`

Must include:
- Followed authors tab.
- Followed stories tab.
- Unfollow action.
- Empty states.

Acceptance criteria:
- Duplicate follows are impossible.
- Unfollow updates UI and persists.

### Notifications `/me/notifications`

Must include:
- Notification preferences for new chapters, followed authors, platform updates.
- Email preference toggles.
- Disabled unavailable channels if email provider not configured.

Acceptance criteria:
- Preferences save successfully.
- Marketing/platform update preferences can be disabled.

## C. Account and Security Pages

### Account Security `/account/security`

Must include:
- Email verification status.
- Password change link.
- Active sessions link.
- Recent security events, if available.

Acceptance criteria:
- Sensitive account actions require current password or verified session where appropriate.

### Change Email `/account/email`

Must include:
- Current email display.
- New email form.
- Verification notice.

Acceptance criteria:
- New email requires verification before becoming primary, if supported.
- Duplicate email shows clear error.

### Change Password `/account/password`

Must include:
- Current password.
- New password.
- Confirm password.
- Password rules.

Acceptance criteria:
- Password is never logged.
- Validation errors are clear.

### Sessions `/account/sessions`

Must include:
- Current session indicator.
- Other sessions/devices if Better Auth supports it.
- Revoke session action.

Acceptance criteria:
- User cannot accidentally revoke current session without confirmation.

### Delete/Deactivate Account `/account/delete`

Must include:
- Warning copy.
- Consequences for author stories and subscriptions.
- Confirmation input.
- Deactivate preferred over hard delete for MVP unless legal policy requires delete.

Acceptance criteria:
- Action requires confirmation.
- User data handling matches privacy policy.

## D. Author Dashboard Pages

### Author Onboarding `/dashboard/onboarding`

Must include:
- Explanation of becoming an author.
- Pen name field.
- Slug field.
- Bio optional.
- Avatar optional.
- Continue to create first story CTA.

Acceptance criteria:
- Requires login.
- Existing authors are redirected to dashboard.
- Slug uniqueness is validated.

### Author Dashboard Overview `/dashboard`

Must include:
- Author profile summary.
- Draft stories count.
- Published stories count.
- Scheduled chapters count.
- Recent chapter activity.
- Basic analytics snapshot.
- Quick actions: New Story, New Chapter, View Public Profile.

Acceptance criteria:
- Shows only current author's data.
- Non-authors are redirected to onboarding.

### Author Profile `/dashboard/profile`

Must include:
- Pen name.
- Slug.
- Bio.
- Website URL.
- Avatar upload.
- Public profile preview link.

Acceptance criteria:
- Author cannot take another author's slug.
- Changes update public author page.

### Story List `/dashboard/stories`

Must include:
- Story table/card list.
- Status filters: draft, published, hidden, blocked.
- Sort by updated, title, status.
- New Story CTA.
- Story stats summary.

Story row/card:
- Cover.
- Title.
- Publication status.
- Story status.
- Public chapters.
- Draft/scheduled chapters.
- Last updated.
- Actions: edit, chapters, preview, archive/delete.

Acceptance criteria:
- Author sees only own stories.
- Blocked stories show admin/moderation message if available.

### New/Edit Story `/dashboard/stories/new`, `/dashboard/stories/[storyId]/edit`

Must include:
- Title.
- Slug.
- Subtitle optional.
- Description.
- Cover upload.
- Language.
- Maturity rating.
- Story status.
- Primary genre.
- Additional genres.
- Tags.
- Copyright notice optional.
- Save draft.
- Publish/unpublish if allowed.

Validation:
- Title required.
- Description required before publish.
- Primary genre required before publish.
- Maturity rating required.
- Slug unique per author.

Acceptance criteria:
- Author cannot edit another author's story.
- Invalid publish attempt explains missing fields.

### Story Chapters `/dashboard/stories/[storyId]/chapters`

Must include:
- Chapter list.
- Draft/scheduled/public/archived/blocked status badges.
- Release dates.
- Word count.
- Actions: edit, schedule, publish now, preview, archive.
- New Chapter CTA.

Acceptance criteria:
- Chapters sorted by chapter number.
- Blocked chapters cannot be republished by author without admin action.

### New/Edit Chapter `/dashboard/stories/[storyId]/chapters/new`, `/dashboard/stories/[storyId]/chapters/[chapterId]/edit`

Must include:
- Chapter title.
- Chapter number.
- Slug.
- Summary optional.
- TipTap/ProseMirror editor.
- Word count.
- Reading time estimate.
- Save draft.
- Schedule.
- Publish now.
- Preview.

Editor requirements:
- Paragraphs.
- Headings.
- Bold/italic.
- Blockquote.
- Lists.
- Horizontal divider.
- Inline images only if feature flag enabled.

Acceptance criteria:
- Content is sanitized server-side.
- Draft content is not public.
- Autosave can be future enhancement; do not require for MVP unless already implemented.

### Chapter Scheduling `/dashboard/stories/[storyId]/chapters/[chapterId]/schedule`

Must include:
- Early access date/time.
- Public release date/time.
- Access tier selector: public or author_pass.
- Explanation of monetization disabled state.
- Save schedule action.

Validation:
- Public release must be same or later than early access release.
- Past dates require confirmation or are rejected according to backend rules.

Acceptance criteria:
- Scheduled chapter becomes eligible for worker promotion.
- Monetization-disabled copy does not show live checkout promises.

### Preview Pages

Must include:
- Read-only preview of story/chapter.
- Clear preview banner.
- Public visibility/access status.
- Back to editor action.

Acceptance criteria:
- Preview is accessible only to owner/admin/moderator.
- Preview does not change publication state.

### Author Analytics `/dashboard/analytics`

Must include:
- Views.
- Unique readers.
- Library adds.
- Follows.
- Chapter completions.
- Top stories.
- Top chapters.
- Date range selector.

Acceptance criteria:
- Data scoped to current author.
- Empty state appears for new authors.
- Analytics may be delayed/batched.

### Author Monetization `/dashboard/monetization`

Must include:
- Monetization status.
- Country eligibility.
- Author Pass explanation.
- Stripe disabled/coming-soon state.
- Test grant explanation hidden from normal authors unless needed.
- Onboarding CTA only if `STRIPE_ENABLED=true`, country is supported, and admin enabled author.

Acceptance criteria:
- No real checkout/onboarding shown while disabled.
- Unsupported country message is clear.

### Author Media `/dashboard/media`

Optional MVP utility.

Must include:
- Uploaded covers/avatars.
- Usage context.
- Upload date.
- Delete/replace only if safe.

Acceptance criteria:
- Author only sees own uploads.
- Media used by stories cannot be deleted without warning.

## E. Admin and Moderator Pages

### Admin Dashboard `/admin`

Must include:
- Counts: users, authors, published stories, reports, blocked content.
- Recent reports.
- Recent moderation actions.
- System status shortcuts.

Acceptance criteria:
- Admin/moderator only.
- Non-admin users receive forbidden or redirect.

### User Management `/admin/users`

Must include:
- Search/filter users.
- Status filter.
- Role filter.
- User table.
- Disable/reactivate action.
- View user detail drawer.

Acceptance criteria:
- Admin can disable/reactivate users.
- Action requires confirmation and audit log.

### Author Management `/admin/authors`

Must include:
- Search/filter authors.
- Monetization status.
- Country.
- Story count.
- Public profile link.
- Disable/flag actions.

Acceptance criteria:
- Admin can inspect authors without exposing private password/auth data.

### Story Moderation `/admin/stories`

Must include:
- Search/filter stories by status, author, genre, maturity, report count.
- Story table.
- Actions: hide, block, restore, delete according to policy.
- Moderation reason form.

Acceptance criteria:
- Blocking story hides public access.
- Moderation action is audited.

### Chapter Moderation `/admin/chapters`

Must include:
- Search/filter chapters by status, story, author, report count.
- Read preview for moderators only.
- Actions: block, restore, archive according to policy.
- Moderation reason form.

Acceptance criteria:
- Moderator preview is role-protected.
- Blocked chapter content is not public.

### Content Reports `/admin/reports`

Must include:
- Report queue.
- Status tabs: open, reviewing, resolved, rejected.
- Target preview link.
- Reporter info, if allowed.
- Moderation notes.
- Resolve/reject actions.

Acceptance criteria:
- Private moderation notes are not visible to reporters.
- Status changes are audited.

### Genre Management `/admin/genres`

Must include:
- Genre list.
- Create/edit genre.
- Parent genre.
- Sort order.
- Active/inactive toggle.

Acceptance criteria:
- Inactive genres are hidden from public genre index.
- Slugs are unique.

### Tag Management `/admin/tags`

Must include:
- Tag search.
- Usage count.
- Block/unblock tag.
- Merge tags, optional future enhancement.

Acceptance criteria:
- Blocked tags cannot be used on new/edited stories.
- Blocked public tag pages return safe unavailable state.

### Author-Pass Test Grants `/admin/author-grants`

Must include:
- Select reader.
- Select author.
- Expiry date.
- Reason.
- Active grants table.
- Revoke action.

Acceptance criteria:
- Active grant unlocks early-access chapters for selected author.
- Grant/revoke actions are audited.

### Monetization Admin `/admin/monetization`

Must include:
- Global Stripe enabled/disabled state.
- Supported country list.
- Author monetization statuses.
- Enable/disable author monetization if feature is active.
- Stripe webhook status summary if available.

Acceptance criteria:
- Does not enable real payment accidentally.
- Any status change is audited.

### Audit Logs `/admin/audit-logs`

Must include:
- Filter by actor, action, entity type, date range.
- Audit table.
- Metadata drawer.
- Export optional future enhancement.

Acceptance criteria:
- Audit logs are read-only.
- Sensitive secrets are not displayed.

### Admin Settings `/admin/settings`

Must include:
- Platform config display.
- Feature flags read-only or editable depending backend support.
- Maintenance links.

Acceptance criteria:
- Only admins can access.
- Dangerous settings require confirmation.

## F. Dev/Staging Utility Pages

These pages are optional and must not be available in public production unless explicitly protected.

### Styleguide `/dev/styleguide`

Must include:
- Design tokens.
- UI components.
- Story cards.
- Forms.
- Tables.
- Empty/error states.

Acceptance criteria:
- Disabled or protected in production.

### Health `/dev/health`

Must include:
- Frontend build info.
- API health link.
- Environment label.

Acceptance criteria:
- Does not expose secrets.

### Test Auth `/dev/test-auth`

Must include:
- Current session display.
- Current roles.
- Protected route test links.

Acceptance criteria:
- Disabled or admin-only in production.

# Shared Non-Public Components to Specify

Add detailed component specs for:

1. AuthenticatedShell
2. DashboardSidebar
3. MobileDashboardNav
4. UserMenu
5. RoleGuardFallback
6. DashboardPageHeader
7. StatCard
8. DataTable
9. TableFilters
10. StatusBadge
11. ConfirmDialog
12. DangerZone
13. FormField
14. ImageUploadField
15. StoryEditorForm
16. ChapterEditor
17. ChapterScheduleForm
18. AnalyticsSummaryCards
19. ReportQueue
20. ModerationActionDialog
21. AuditLogTable
22. EmptyDashboardState
23. PermissionDeniedState
24. SessionExpiredState

For every component, specify:
- Purpose.
- Props.
- States.
- Accessibility requirements.
- Responsive behavior.
- Used by pages.

# API Contract Check

For each non-public page, verify whether existing API endpoints support the data needs.
If an API is missing, add a short note to docs/progress/blockers.md or docs/progress/checklist.md.
Do not silently invent frontend-only data.

# Progress Updates

Before finishing:
1. Confirm non-public page UI designs were created or updated in Google Stitch through MCP.
2. Update DESIGN.md with all non-public page specs and Google Stitch references.
3. Update docs/progress/checklist.md.
4. Update docs/progress/session-log.md.
5. Update docs/progress/handoff.md.
6. Add missing API/data issues or MCP/Stitch issues to docs/progress/blockers.md.
7. Add design decisions to docs/progress/decisions.md.

Session-log notes must be short and specific.
Example:
- Added author dashboard page specs with ownership and scheduling rules.
- Added admin moderation specs with audit requirements.
- Blocked by missing account sessions API.

Final response format:
- Summary of DESIGN.md sections added.
- Missing APIs or blockers.
- Files changed.
- Validation commands run, if any.
```

### Short Non-Public Page Spec Prompt

Use this shorter version if the agent already has the full architecture and repo context.

```text
Create detailed non-public page specifications in DESIGN.md for authenticated reader, author, admin, account/security, monetization, and dev/staging pages.

Before work, read SPEC-001, DESIGN.md, docs/progress/*, apps/web routes, packages/ui, API contracts, auth/role guards, and the existing Google Stitch project/screens through MCP.

Assume core phases are already implemented. Do not code unless asked. Your task is to design non-public pages in Google Stitch first, then specify authenticated and role-protected pages and shared dashboard components in DESIGN.md.

Mandatory workflow:
1. Use MCP to inspect existing Google Stitch design.
2. Create or update non-public page screens in Google Stitch.
3. Record Stitch screen references in DESIGN.md.
4. If MCP is unavailable, update blockers.md and mark affected specs as `pending_stitch_design`.

Non-public pages to specify:
- `/me`, `/me/profile`, `/me/settings`, `/me/library`, `/me/reading-progress`, `/me/history`, `/me/following`, `/me/notifications`
- `/account/security`, `/account/email`, `/account/password`, `/account/sessions`, `/account/delete`
- `/dashboard/onboarding`, `/dashboard`, `/dashboard/profile`, `/dashboard/stories`, `/dashboard/stories/new`, `/dashboard/stories/[storyId]/edit`, `/dashboard/stories/[storyId]/chapters`, `/dashboard/stories/[storyId]/chapters/new`, `/dashboard/stories/[storyId]/chapters/[chapterId]/edit`, `/dashboard/stories/[storyId]/chapters/[chapterId]/schedule`, `/dashboard/analytics`, `/dashboard/monetization`, `/dashboard/media`
- `/admin`, `/admin/users`, `/admin/authors`, `/admin/stories`, `/admin/chapters`, `/admin/reports`, `/admin/genres`, `/admin/tags`, `/admin/author-grants`, `/admin/monetization`, `/admin/audit-logs`, `/admin/settings`
- optional protected dev/staging pages: `/dev/styleguide`, `/dev/health`, `/dev/test-auth`

For every page include:
- route
- access control
- purpose
- primary users
- data requirements
- desktop/tablet/mobile layout
- components
- interactions
- validation rules
- loading state
- empty state
- error state
- accessibility
- audit/logging events
- acceptance criteria

Rules:
- All non-public pages are noindex.
- All non-public pages require session except protected dev pages if explicitly configured.
- Role and ownership checks must be enforced server-side.
- Authors can only access their own stories, chapters, drafts, and analytics.
- Admin actions require confirmation and audit logs.
- Stripe/monetization pages must not enable real checkout while STRIPE_ENABLED=false.
- Disabled users cannot access dashboards.

Also specify shared dashboard components:
AuthenticatedShell, DashboardSidebar, MobileDashboardNav, UserMenu, RoleGuardFallback, DashboardPageHeader, StatCard, DataTable, TableFilters, StatusBadge, ConfirmDialog, DangerZone, FormField, ImageUploadField, StoryEditorForm, ChapterEditor, ChapterScheduleForm, AnalyticsSummaryCards, ReportQueue, ModerationActionDialog, AuditLogTable, EmptyDashboardState, PermissionDeniedState, SessionExpiredState.

Update docs/progress/checklist.md, session-log.md, handoff.md, blockers.md, and decisions.md with short notes. Include which Google Stitch screens were created, updated, reviewed, or blocked. Include which Google Stitch screens were created, updated, reviewed, or blocked.
```

## Need Professional Help in Developing Your Architecture?

Please contact me at [sammuti.com](https://sammuti.com) :)

## Open Questions Before Expanding the Full Method

1. Should author subscriptions be available globally from launch, or limited to countries supported by your Stripe account and author payout onboarding?

   Suggested MVP assumption: launch only in Stripe-supported countries where Connect onboarding and payouts are available, and hide monetization setup elsewhere.

2. Do chapters need rich formatting beyond plain paragraphs, headings, italics, bold, images, and horizontal dividers?

   Suggested MVP assumption: support a restricted rich-text editor and store sanitized HTML plus a plain-text search column.
