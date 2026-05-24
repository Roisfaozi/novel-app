## Overview

Cal.com's marketing surface is a clean, friendly modern-SaaS interface — white canvas (`{colors.canvas}` — #ffffff) with black primary CTAs (`{colors.primary}` — #111111), custom **Cal Sans** display typography, and `{colors.surface-card}` (#f5f5f5) light-gray cards holding product UI fragments. The system reads as confidently engineered without trying to impress — every band has clear hierarchy, generous whitespace, and a single primary action.

Type voice splits cleanly into two roles: **Cal Sans** (the brand's custom geometric display face — used for h1, h2, h3, and hero headlines) and **Inter** (used for everything else — body, buttons, nav, captions). Cal Sans uses weight 600 with negative letter-spacing (-0.5px to -2px depending on size) — it feels modern, slightly condensed, distinctly Cal.com.

Component voltage comes from **product UI fragments shown directly inside cards** — calendar widgets, scheduling forms, automation diagrams, integration tiles. Cal.com doesn't paint marketing illustrations of the product; it shows the actual product chrome at small scale embedded in the marketing flow.

The footer flips to `{colors.surface-dark}` (#101010) — a deep near-black that visually closes every long-scroll page. The footer is the only dark surface in the system; everything above stays white-with-light-gray-cards.

**Key Characteristics:**

- White canvas with black primary CTA (`{colors.primary}` — #111111). Buttons are `{rounded.md}` (8px) with confident weight-600 labels. Standard friendly-SaaS button.
- Custom `Cal Sans` display typeface for headlines (substituted with Inter weight 600 here). Negative letter-spacing on display sizes — geometric, precise, slightly condensed.
- Light-gray card surfaces (`{colors.surface-card}` — #f5f5f5) for feature cards, testimonials, and pricing tiers (non-featured). The featured pricing tier flips to `{colors.surface-dark}` (the only dark card on light pages).
- Product UI fragments embedded directly in cards — Cal.com shows real schedule pickers, calendar widgets, integration grids inside its marketing cards. Brand voltage from real product chrome at small scale.
- Nav-pill-group (`{component.nav-pill-group}`) — a small pill-radius wrapper around grouped nav segments (e.g., the sub-nav switcher between product views). The pill wrapper is one of the system's signature interactive components.
- Avatars are circular (`{rounded.full}`), 36px diameter, used in testimonial rows and team-listing surfaces.
- Footer is dark navy (`{colors.surface-dark}` — #101010) with light text (`{colors.on-dark-soft}` — #a1a1aa). The dark footer closes every page even though the body above is white.
- Spacing rhythm is `{spacing.section}` (96px) between major bands — tight enough to feel modern-SaaS but generous enough to breathe.
- Border radius is hierarchical: `{rounded.md}` (8px) for buttons + inputs, `{rounded.lg}` (12px) for content cards, `{rounded.xl}` (16px) for the hero app-mockup container, `{rounded.pill}` for nav-pill-group + badges, `{rounded.full}` for avatars + icon buttons.

## Colors

### Brand & Accent

- **Primary** (`{colors.primary}` — #111111): The dominant action color. All primary CTAs, h1/h2 display type. Press state shifts to `{colors.primary-active}` (#242424).
- **Brand Accent** (`{colors.brand-accent}` — #3b82f6): Used sparely on inline links and on a small badge / "Customer story" highlight. Cal.com is a near-monochrome brand — the blue appears rarely.
- **Badge Pastels** — A small pastel set for category badges and avatar fills: `{colors.badge-orange}` (#fb923c), `{colors.badge-pink}` (#ec4899), `{colors.badge-violet}` (#8b5cf6), `{colors.badge-emerald}` (#34d399). These appear on tag pills and small accent moments inside product UI fragments — never on hero CTAs.

### Surface

- **Canvas** (`{colors.canvas}` — #ffffff): The default page floor.
- **Surface Soft** (`{colors.surface-soft}` — #f8f9fa): Nav-pill-group background, very-soft section dividers.
- **Surface Card** (`{colors.surface-card}` — #f5f5f5): Feature cards, testimonial cards, badge pills, default avatar fills.
- **Surface Strong** (`{colors.surface-strong}` — #e5e7eb): Hairline border alternative; disabled button background.
- **Surface Dark** (`{colors.surface-dark}` — #101010): The footer background — the only dark surface on every page. Also used for the featured pricing tier card.
- **Surface Dark Elevated** (`{colors.surface-dark-elevated}` — #1a1a1a): Used for nested cards inside the dark footer or featured pricing card.
- **Hairline** (`{colors.hairline}` — #e5e7eb): The 1px border tone on light surfaces. Used on input borders, table dividers, content card outlines (sometimes).
- **Hairline Soft** (`{colors.hairline-soft}` — #f3f4f6): A barely-visible divider used between sections that share the white canvas.

### Text

- **Ink** (`{colors.ink}` — #111111): All headlines and primary text.
- **Body** (`{colors.body}` — #374151): Default running-text color.
- **Muted** (`{colors.muted}` — #6b7280): Secondary text — sub-headings, breadcrumbs, footer body.
- **Muted Soft** (`{colors.muted-soft}` — #898989): Tertiary text — captions, fine-print, copyright lines.
- **On Primary / On Dark** (`{colors.on-primary}` / `{colors.on-dark}` — #ffffff): Text on primary buttons and dark footer.
- **On Dark Soft** (`{colors.on-dark-soft}` — #a1a1aa): Footer body text — slightly muted white for the link rows.

### Semantic

- **Success** (`{colors.success}` — #10b981): Confirmation states, success badges in product UI.
- **Warning** (`{colors.warning}` — #f59e0b): Warning callouts.
- **Error** (`{colors.error}` — #ef4444): Validation errors.

## Typography

### Font Family

The system runs **Cal Sans** for display + brand wordmark and **Inter** for everything else. Cal Sans is Cal.com's custom geometric display typeface — slightly condensed, weight 600, negative letter-spacing. Inter handles body, buttons, navigation, captions, and tabular code blocks. The fallback stack walks `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` for both families.

The split is functional:

- Cal Sans (display, 600 weight, -0.5 to -2px tracking) — h1, h2, h3
- Inter (body + UI, 400-600 weight, 0 letter-spacing) — paragraphs, labels, buttons, nav

### Hierarchy

| Token                     | Size | Weight | Line Height | Letter Spacing | Use                                                                 |
| ------------------------- | ---- | ------ | ----------- | -------------- | ------------------------------------------------------------------- |
| `{typography.display-xl}` | 64px | 600    | 1.05        | -2px           | Homepage h1 ("The better way to schedule your meetings") — Cal Sans |
| `{typography.display-lg}` | 48px | 600    | 1.1         | -1.5px         | Section heads ("Your all-purpose scheduling app") — Cal Sans        |
| `{typography.display-md}` | 36px | 600    | 1.15        | -1px           | Sub-section heads, card titles — Cal Sans                           |
| `{typography.display-sm}` | 28px | 600    | 1.2         | -0.5px         | CTA-band heads, pricing tier prices — Cal Sans                      |
| `{typography.title-lg}`   | 22px | 600    | 1.3         | -0.3px         | Pricing plan names — Inter                                          |
| `{typography.title-md}`   | 18px | 600    | 1.4         | 0              | Feature card titles, intro paragraphs                               |
| `{typography.title-sm}`   | 16px | 600    | 1.4         | 0              | Small card titles, list labels                                      |
| `{typography.body-md}`    | 16px | 400    | 1.5         | 0              | Default running-text                                                |
| `{typography.body-sm}`    | 14px | 400    | 1.5         | 0              | Footer body, fine-print                                             |
| `{typography.caption}`    | 13px | 500    | 1.4         | 0              | Badge labels, captions                                              |
| `{typography.code}`       | 14px | 400    | 1.5         | 0              | Code snippets, API examples — JetBrains Mono                        |
| `{typography.button}`     | 14px | 600    | 1.0         | 0              | Standard button labels                                              |
| `{typography.nav-link}`   | 14px | 500    | 1.4         | 0              | Top-nav menu items                                                  |

### Principles

Cal Sans is the brand voice — every display headline uses it. Inter handles the supporting type. The boundary is strict: never put body copy in Cal Sans, never put a display headline in Inter. Cal Sans without negative letter-spacing reads as off-brand — the -0.5 to -2px tracking is part of the voice.

Display weight stays at 600 across all sizes — never 700, never 500. The middle weight is what makes Cal Sans feel modern and confident without becoming bombastic.

### Note on Font Substitutes

If Cal Sans is unavailable, **Inter** at weight 600 with -0.04em letter-spacing is a usable approximation. The geometric character of Cal Sans differs from Inter's humanist forms, but the substitution preserves the weight + tracking signature. **Manrope** at weight 700 is another close alternative.

## Layout

### Spacing System

- **Base unit:** 4px.
- **Tokens:** `{spacing.xxs}` 4px · `{spacing.xs}` 8px · `{spacing.sm}` 12px · `{spacing.md}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 96px.
- **Section padding:** `{spacing.section}` (96px) — the universal vertical rhythm between editorial bands.
- **Card internal padding:** `{spacing.xl}` (32px) for feature cards and pricing tier cards; `{spacing.lg}` (24px) for testimonial and product-mockup cards.
- **Gutters:** `{spacing.lg}` (24px) between cards in 3-up grids; `{spacing.md}` (16px) inside footer columns.

### Grid & Container

- **Max content width:** ~1200px centered on marketing pages.
- **Editorial body:** Single 12-column grid; hero band often uses 7/5 split (h1 left, app mockup card right).
- **Feature card grids:** 3-up at desktop, 2-up at tablet, 1-up at mobile.
- **Pricing grid:** 4-up at desktop, 2-up at tablet, 1-up at mobile.
- **Footer:** 4-column link list at desktop, wrapping to 2-up at tablet, 1-up at mobile.

### Whitespace Philosophy

Cal.com uses generous but not excessive whitespace — section padding sits at 96px (modern-SaaS standard), and card internal padding stays at 32px. The rhythm is calibrated for fast scanning: every band has a single h1 + h2 + supporting cards, never densely packed lists. The result reads as confident-not-shouting.

## Elevation & Depth

| Level              | Treatment                                            | Use                                                                                                                        |
| ------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Flat               | No shadow, no border                                 | Body sections, top nav, hero bands                                                                                         |
| Soft hairline      | 1px `{colors.hairline}` border                       | Inputs, table dividers, occasionally on cards                                                                              |
| Card surface       | `{colors.surface-card}` background — no shadow       | Feature cards, testimonials                                                                                                |
| Subtle drop shadow | Faint shadow at low alpha                            | Pricing tier cards, hover-elevated states (the system uses `0 1px 2px rgba(0,0,0,0.05)` and `0 4px 12px rgba(0,0,0,0.08)`) |
| Featured tier      | `{colors.surface-dark}` background, no shadow needed | The featured pricing tier inverts to dark surface — color contrast does the elevation work                                 |

The elevation philosophy is **soft and modern** — small drop shadows on elevated cards, color-block contrast for emphasis. No heavy shadows, no neumorphism, no glassmorphism.

### Decorative Depth

- Calendar widgets and product UI fragments embedded inside marketing cards carry their own internal shadows from the product UI itself — these are not system tokens, they're product chrome shown as content.
- Avatar circles in testimonial sections sometimes carry pastel fill colors (`{colors.badge-orange}`, `{colors.badge-pink}`, etc.) — adds a small chromatic flourish without breaking the monochrome brand voice.

## Shapes

### Border Radius Scale

| Token            | Value        | Use                                                                       |
| ---------------- | ------------ | ------------------------------------------------------------------------- |
| `{rounded.xs}`   | 4px          | Almost no use — reserved for badge accents                                |
| `{rounded.sm}`   | 6px          | Small inline buttons, dropdown items                                      |
| `{rounded.md}`   | 8px          | Standard CTA buttons, text inputs, category tabs                          |
| `{rounded.lg}`   | 12px         | Content cards (feature cards, testimonial cards, pricing tier cards)      |
| `{rounded.xl}`   | 16px         | Hero app-mockup card (a slightly larger radius for the marquee component) |
| `{rounded.pill}` | 9999px       | Nav-pill-group, badge pills                                               |
| `{rounded.full}` | 9999px / 50% | Avatars, icon buttons                                                     |

### Photography Geometry

Avatar photos use `{rounded.full}` (perfect circles) at 36px or 40px. Product UI fragments inside marketing cards retain their native chrome (which often has its own internal radii — e.g., calendar grid cells, button rows). Hero illustration zones use 16:9 or 4:3 ratios with `{rounded.xl}` corners.

## Components

### Top Navigation

**`top-nav`** — White nav bar pinned to the top of every page. 64px tall, `{colors.canvas}` background. Carries the Cal.com wordmark + logo at left (the lowercase "Cal.com" with the brand circle), primary horizontal menu (Product, Solutions, Resources, Pricing, Enterprise) center, right-side cluster with "Sign in" text-link, "Sign up free" `{component.button-primary}`, and a sometimes-visible language selector. Menu items in `{typography.nav-link}` (Inter 14px / 500).

**`nav-pill-group`** — A small pill-radius wrapper around 2-3 sub-nav segments (e.g., the product-mode switcher between "Personal" / "Teams" / "Enterprise"). Background `{colors.surface-soft}` with internal padding 6px, rounded `{rounded.pill}`. Active segment renders as a white-canvas pill with a subtle drop shadow inside the wrapper. The pill-in-pill treatment is one of Cal.com's signature interactive components.

### Buttons

**`button-primary`** — The signature primary CTA. Background `{colors.primary}` (#111111), text `{colors.on-primary}`, type `{typography.button}` (Inter 14px / 600), padding 12px × 20px, height 40px, rounded `{rounded.md}` (8px). Active state `button-primary-active` shifts to `{colors.primary-active}` (#242424).

**`button-secondary`** — White button with hairline outline. Background `{colors.canvas}`, text `{colors.ink}`, 1px hairline border, same padding + height + radius as primary.

**`button-icon-circular`** — 36 × 36px circular icon button. Background `{colors.canvas}`, hairline border, ink-color icon. Used for share, "view more", carousel arrows.

**`button-text-link`** — Inline text button, no background. Used for "Sign in" in the top nav and inline CTA links inside cards.

**`text-link`** — Inline body links in `{colors.ink}` (the brand keeps inline links monochrome). Underlined on hover (not documented per the no-hover policy, but mentioned for context).

### Cards & Containers

**`hero-band`** — White-canvas hero with a 7-5 grid: h1 + sub-headline + button row on the left, `{component.hero-app-mockup-card}` on the right. Vertical padding `{spacing.section}` (96px).

**`hero-app-mockup-card`** — A larger product-UI mockup card showing the actual Cal.com booking widget with calendar grid, time slots, and a primary "Confirm" button inside. Background `{colors.canvas}`, 1px hairline border, rounded `{rounded.xl}` (16px), subtle drop shadow. Used as the hero's right-side artifact.

**`feature-card`** — Used in 3-up feature grids ("With us, appointment scheduling is easy"). Background `{colors.surface-card}` (#f5f5f5), rounded `{rounded.lg}` (12px), internal padding `{spacing.xl}` (32px). Carries a small icon at top, an `{typography.title-md}` headline, and a body description in `{typography.body-md}`.

**`feature-icon-card`** — A simpler card variant used in 4-up feature grids on lower-density bands. Background `{colors.canvas}` with hairline border, rounded `{rounded.lg}`, padding `{spacing.lg}` (24px). Carries a small icon, `{typography.title-sm}` title, short description.

**`product-mockup-card`** — A card showing actual Cal.com product UI fragments (workflow editor, calendar grid, integration grid, automation flow). Background `{colors.canvas}`, rounded `{rounded.lg}`, padding `{spacing.lg}` (24px). The product UI inside has its own internal chrome — these cards display the product, they don't decorate around it.

**`testimonial-card`** — Used in customer-quote grids. Background `{colors.surface-card}`, rounded `{rounded.lg}`, padding `{spacing.lg}` (24px). Top row carries a `{component.avatar-circle}` + name + role; below sits the testimonial quote in `{typography.body-md}`.

**`pricing-tier-card`** — Standard tier card. Background `{colors.canvas}`, rounded `{rounded.lg}`, padding `{spacing.xl}` (32px). Carries the plan name in `{typography.title-lg}`, price in `{typography.display-sm}`, feature checklist in `{typography.body-md}`, and a `{component.button-primary}` at the bottom.

**`pricing-tier-card-featured`** — The featured tier (typically "Teams"). Background flips to `{colors.surface-dark}` (#101010), text inverts to `{colors.on-dark}`. The dark surface IS the featured-tier signal — no accent border, no badge, no scale shift.

### Inputs & Forms

**`text-input`** — Standard text input. Background `{colors.canvas}`, text `{colors.ink}`, type `{typography.body-md}`, rounded `{rounded.md}` (8px), padding 10px × 14px, height 40px. 1px hairline border in `{colors.hairline}`.

**`text-input-focused`** — Focus state. Border thickens or shifts to `{colors.ink}` for emphasis.

### Tags / Badges

**`badge-pill`** — Small pill label used for category tags ("Product", "Article", "New") and pastel-fill avatar substitutes. Background `{colors.surface-card}` or one of the badge pastels (`{colors.badge-orange}`, `{colors.badge-pink}`, etc.), text `{colors.ink}`, type `{typography.caption}` (13px / 500), rounded `{rounded.pill}`, padding 4px × 12px.

**`avatar-circle`** — 36px diameter, rounded `{rounded.full}`. Either holds a photo or a pastel fill with initials in `{typography.caption}`.

**`rating-stars`** — Inline star rating in `{colors.badge-orange}` (#fb923c). Used near testimonial avatars to display a 5-star satisfaction score.

### Tab / Filter

**`category-tab`** + **`category-tab-active`** — Used inside the nav-pill-group. Inactive: transparent background, `{colors.muted}` text. Active: `{colors.canvas}` background, `{colors.ink}` text, subtle drop shadow inside the pill-group wrapper. Padding 8px × 14px, rounded `{rounded.md}`.

### CTA / Footer

**`cta-band-light`** — A pre-footer "Smarter, simpler scheduling" CTA card. Background `{colors.surface-card}`, rounded `{rounded.lg}`, padding `{spacing.xxl}` (48px). Carries an h2 in `{typography.display-sm}`, a sub-line, and a `{component.button-primary}` centered.

**`footer`** — Dark navy footer that closes every page. Background `{colors.surface-dark}` (#101010), text `{colors.on-dark-soft}`. 4-column link list at desktop covering Product / Solutions / Company / Resources. Vertical padding 64px. The Cal.com wordmark sits at the top-left in `{colors.on-dark}`. The footer is the only dark surface on every page — the deliberate inversion visually closes the page.

## Do's and Don'ts

### Do

- Reserve `{colors.primary}` (#111111) for primary CTAs and h1/h2 type. Cal.com's button is near-black, not blue.
- Use Cal Sans for every display headline. Pair with Inter body. Never blur the boundary.
- Apply negative letter-spacing on display sizes (-0.5 to -2px). Cal Sans without it reads as off-brand.
- Use `{component.feature-card}` (light gray) and `{component.product-mockup-card}` (white with chrome) deliberately — the gray cards signal "abstract feature claim", white cards signal "look at the actual product".
- Embed real product UI fragments inside marketing cards. Don't paint marketing illustrations of the product when you can show the product itself.
- Keep avatar circles at 36px, perfect circles, sometimes with pastel fills. Avatars are the only place where badge pastels appear.
- Use `{component.nav-pill-group}` for grouped sub-nav segments. The pill-in-pill treatment is signature.
- End every page with the dark footer. The light-to-dark transition is part of the editorial rhythm.

### Don't

- Don't use accent colors (`{colors.brand-accent}`, badge pastels) on primary CTAs. The system is monochrome at the action layer.
- Don't bold display weight beyond 600. Cal Sans at 700 reads as bombastic.
- Don't use rounded radius beyond `{rounded.xl}` (16px) on cards. Larger radii read as consumer-app, not professional booking software.
- Don't put dark surface cards anywhere except the footer and the featured pricing tier. The dark surface is a deliberate, scarce signal.
- Don't repeat the same surface mode in two consecutive bands. Cal.com's pacing alternates white → light-gray → white → product-mockup-card → white → dark-footer.
- Don't add hover state styling beyond what the system already encodes — primary darkens on press; nothing else changes.

## Responsive Behavior

### Breakpoints

| Name    | Width       | Key Changes                                                                                                                    |
| ------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Mobile  | < 768px     | Hamburger nav; hero h1 64→32px; hero-app-mockup-card stacks below content; feature grids 1-up; pricing 1-up; footer 4 cols → 1 |
| Tablet  | 768–1024px  | Top nav stays horizontal but tightens; nav-pill-group wraps; feature cards 2-up; pricing 2-up                                  |
| Desktop | 1024–1440px | Full top-nav with all menu items; 3-up feature cards; 4-up pricing tiers                                                       |
| Wide    | > 1440px    | Same as desktop with more outer breathing room; max content width caps at 1200px                                               |

### Touch Targets

- `{component.button-primary}` at minimum 40 × 40px.
- `{component.button-icon-circular}` at exactly 36 × 36 — slightly under WCAG's 44 × 44 but the centered icon and full-circle silhouette compensate.
- `{component.text-input}` height is 40px.
- `{component.category-tab}` rendered inside nav-pill-group has 8 × 14 padding; effective tap area meets 44px+ with the surrounding pill.

### Collapsing Strategy

- Top nav collapses to hamburger at < 768px; menu opens as a full-screen sheet.
- Hero band's 7-5 grid collapses to single-column on mobile — h1 + sub-head + buttons first, then the app-mockup card below.
- Feature grids reduce columns rather than scaling cards down.
- Pricing tier cards collapse 4 → 2 → 1; featured-tier dark surface stays visually distinct at every breakpoint.

---

# Public Page Specifications

## Stitch Sync Status

- `pending_stitch_design`
- Google Stitch MCP check on 2026-05-21 returned `Auth required` from `stitch/list_projects`
- Treat all page specs below as the implementation source of truth until Stitch access is restored
- When Stitch becomes available, each page below must be created or updated in Stitch before frontend visual refinement continues

## Page: Landing Page

### Route

`/`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This is the public front door for NovelHive. It should explain the product in one glance, move readers into discovery, and invite authors into onboarding without feeling like a generic SaaS landing page.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author

### SEO Requirements

- Server-render main content.
- Page title pattern: `NovelHive - Read and Publish Web Novels`.
- Meta description pattern: `Read serialized fiction across genres, follow authors, and publish web novels chapter by chapter on NovelHive.`
- Canonical URL rule: canonical to `/`.
- Open Graph image rule: use branded platform OG image, not a random story cover.
- Structured data: `WebSite` with search action when search endpoint is stable.
- Index/noindex rule: index.

### Data Requirements

- featuredStories: id, title, slug, description, storyStatus, publicChapters, updatedAt, author.penName, author.slug, primaryGenre.name, primaryGenre.slug, storyTags[].tag.name, storyTags[].tag.slug
- featuredGenres: label, slug, count
- featuredTags: label, slug, count
- sessionState: currentUser role, author/admin flags

### Layout - Desktop

Header, hero split layout, one featured/trending rail, one genre discovery band, one recently updated band, one completed-stories band, one author-value band, and footer. Hero uses asymmetric 6/6 or 7/5 split with story-preview stack on the right.

### Layout - Tablet

Hero becomes stacked with CTAs above the preview. Discovery sections become 2-column card grids or horizontal scroll rails.

### Layout - Mobile

Compact header, stacked hero, primary CTA first, secondary CTA second, compact story rails with horizontal scroll or 2-column compact cards, footer links in accordion-like columns if needed.

### Components

- PublicHeader
- PublicFooter
- StoryCard
- CompactStoryCard
- GenrePill
- TagPill
- SearchBar
- EmptyState

### Interactions

- Start Reading navigates to `/search` or `/genres`.
- Start Writing navigates to `/auth/register` for anonymous users and `/dashboard/onboarding` for authenticated readers.
- Genre pills open genre pages.
- Story cards open story detail pages.

### Loading State

SSR-first page. If a server section is delayed, render skeleton story cards per section while preserving headings and CTA hierarchy.

### Empty State

If any story rail is empty, replace it with a light explanatory module and a browse CTA instead of removing the whole section.

### Error State

If feed sections fail, keep hero/header/footer visible and show inline section error cards with retry language that does not break SEO content.

### Accessibility

- Single `h1` in hero.
- Keyboard-accessible nav and CTA buttons.
- Search input labeled.
- Story cover images need alt text using title plus author.
- Horizontal rails must still expose focus order logically.

### Analytics Events

- public.home_viewed
- public.home_cta_clicked
- public.home_story_clicked
- public.home_genre_clicked

### Acceptance Criteria

- Anonymous users understand the product value within the hero alone.
- Main story rails are server-rendered.
- Start Writing behaves correctly for anonymous and authenticated users.

## Page: Genre Index Page

### Route

`/genres`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page helps readers pick an entry genre before narrowing into specific stories or tags.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Page title pattern: `Browse Web Novel Genres`.
- Meta description pattern: `Explore active web novel genres on NovelHive and jump into public stories by category.`
- Canonical URL rule: canonical to `/genres`.
- Open Graph image rule: platform browse OG image.
- Structured data: optional `CollectionPage`.
- Index/noindex rule: index.

### Data Requirements

- genres: id, name, slug, description, isActive, storyCount, parentCategoryName?, trendingRank?

### Layout - Desktop

Header, intro band, optional trending-genre row, then genre grid grouped by broad shelves such as Fantasy, Romance, Thriller, Slice of Life if taxonomy supports it.

### Layout - Tablet

2-column or 3-column responsive grid with short copy and count.

### Layout - Mobile

Single-column stacked genre cards or compact 2-column chips with search at the top.

### Components

- PublicHeader
- PublicFooter
- GenrePill
- SearchBar
- EmptyState
- Breadcrumbs

### Interactions

- Clicking a genre card opens `/genres/[genreSlug]`.
- Optional in-page search filters genre cards client-side only after SSR render.

### Loading State

Render 8 to 12 skeleton genre cards with preserved heading.

### Empty State

Show `No active genres available yet` with browse search CTA.

### Error State

Inline error state with retry link to home or search.

### Accessibility

- Genre cards are real links.
- Group headings use semantic heading levels.
- Search field has visible label.

### Analytics Events

- public.genres_index_viewed
- public.genre_index_card_clicked
- public.genre_index_search_used

### Acceptance Criteria

- All active genres are visible.
- Inactive genres are excluded.
- Basic navigation works without JavaScript.

## Page: Genre Story Listing Page

### Route

`/genres/[genreSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page is the main category shelf for readers browsing stories inside a specific genre, similar in product purpose to Wattpad genre listing pages without copying Wattpad branding or layout identity.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Page title pattern: `<Genre Name> Stories - Read Web Novels`.
- Meta description pattern: `Browse public <genre> stories on NovelHive, sorted by trending, recent updates, and completion status.`
- Canonical URL rule: canonical to base `/genres/[genreSlug]` for MVP, even when filters are present.
- Open Graph image rule: genre collection OG image using platform branding.
- Structured data: `CollectionPage` and `BreadcrumbList`.
- Index/noindex rule: index the base genre page, noindex is optional for heavily filtered states if implemented later.

### Data Requirements

- genre: id, name, slug, description, storyCount, relatedTags[]
- stories: id, title, slug, description, storyStatus, publicChapters, totalWords?, updatedAt, author.penName, author.slug, primaryGenre.name, primaryGenre.slug, storyTags[].tag.name, storyTags[].tag.slug, readCount?, libraryAdds?, followCount?, hasEarlyAccess?
- filters: selectedTags, language, storyStatus, maturityRating, minChapterCount, updatedWithinDays, sort, page
- pagination: page, limit, totalResults, hasNextPage

### Layout - Desktop

Breadcrumb row, compact genre hero, left filter rail, top toolbar with result count and sort select, main results grid/list, optional related-tag rail, bottom pagination, short SEO text footer.

### Layout - Tablet

Hero remains compact, filters move into top sheet, results become 2-column cards or single-column list based on metadata density.

### Layout - Mobile

Sticky toolbar with result count, sort, and filter button. Filters open in a full-height Radix Sheet. Cards prioritize cover, title, author, status, chapters, and a 2-line excerpt.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- SearchFilters
- ResponsiveFilterSheet
- SortSelect
- StoryCard
- CompactStoryCard
- GenrePill
- TagPill
- Pagination
- EmptyState
- ErrorState

### Interactions

- Sort updates query params.
- Filter submit updates query params and reloads server content.
- Story card opens story detail page.
- Tag chips optionally deep-link into `/tags/[tagSlug]`.

### Loading State

Show filter shell plus result-card skeletons without shifting the layout.

### Empty State

Show no-results message with clear-filter CTA and link back to `/genres`.

### Error State

Recoverable server error renders page shell plus error card in results region.

### Accessibility

- Filter controls are keyboard accessible.
- Mobile sheet traps focus and restores it correctly.
- Heading hierarchy: page `h1`, section `h2`, filter group labels.

### Analytics Events

- public.genre_viewed
- public.genre_sort_changed
- public.genre_filter_applied
- public.genre_story_clicked
- public.genre_pagination_clicked

### Acceptance Criteria

- Only publicly readable stories with at least one public chapter appear.
- Sort and filter state is shareable through query params.
- Mobile filter sheet is screen-reader and keyboard accessible.

## Page: Tag Story Listing Page

### Route

`/tags/[tagSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page lets readers browse stories around a narrative trope or keyword that can span multiple genres.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Page title pattern: `#<Tag Label> Stories - NovelHive`.
- Meta description pattern: `Explore public stories tagged <tag> across genres on NovelHive.`
- Canonical URL rule: canonical to `/tags/[tagSlug]`.
- Open Graph image rule: tag collection OG image.
- Structured data: `CollectionPage` and `BreadcrumbList`.
- Index/noindex rule: index only allowed tags; blocked tags should 404.

### Data Requirements

- tag: id?, label, slug, description?, storyCount, relatedTags[]
- stories: same as genre listing page
- filters: genre, language, storyStatus, maturityRating, minChapterCount, updatedWithinDays, sort, page
- pagination: page, limit, totalResults, hasNextPage

### Layout - Desktop

Tag hero is lighter than genre hero: hashtag title, short descriptor, related tags row, then results toolbar and main results grid.

### Layout - Tablet

Related tags wrap into 2 rows, filters move into drawer, results remain 2 columns when space allows.

### Layout - Mobile

Top heading, horizontal related-tag chips, sticky sort/filter toolbar, compact cards, load-more button preferred over long pagination.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- TagPill
- SearchFilters
- ResponsiveFilterSheet
- SortSelect
- StoryCard
- CompactStoryCard
- Pagination
- EmptyState
- ErrorState

### Interactions

- Clicking related tags navigates to another tag page.
- Sort/filter query params mirror the genre page behavior.

### Loading State

Render tag hero skeleton plus 6 result-card skeletons.

### Empty State

Explain the tag has no public stories yet and offer nearby tags or a search CTA.

### Error State

Blocked tags show safe unavailable/404 treatment. Recoverable errors show inline failure with search fallback.

### Accessibility

- Related tags are links, not inert chips.
- Sticky toolbar remains reachable and visible at zoomed sizes.

### Analytics Events

- public.tag_viewed
- public.tag_related_clicked
- public.tag_sort_changed
- public.tag_filter_applied

### Acceptance Criteria

- Blocked tags do not render a public listing.
- Results support the same sort/filter behavior as genre listings.
- Page remains useful when server-rendered only.

## Page: Search Page

### Route

`/search`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page is the main search and refinement surface for readers who know a keyword, trope, author, or browsing constraint.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Page title pattern: `Search Stories - NovelHive`.
- Meta description pattern: `Search public stories by keyword, genre, tag, status, and update cadence on NovelHive.`
- Canonical URL rule: canonical to `/search` for empty search and optionally to `/search?q=...` when query exists.
- Open Graph image rule: platform search OG image.
- Structured data: `SearchResultsPage` when richer counts exist.
- Index/noindex rule: index base empty search page; consider noindex filtered search states if thin.

### Data Requirements

- query: q
- stories: id, title, slug, description, storyStatus, publicChapters, updatedAt, author.penName, author.slug, primaryGenre, storyTags
- filters: genre, tag, language, storyStatus, maturityRating, minChapterCount, updatedWithinDays, sort, page
- pagination: page, limit, totalResults, hasNextPage
- optional facets: availableGenres, availableTags, statusCounts

### Layout - Desktop

Header, page intro, search bar full width, left filter rail, top results toolbar, results list/grid, optional recent or suggested searches when query is empty.

### Layout - Tablet

Search bar remains topmost, filters collapse into sheet, results switch to 2-column compact cards.

### Layout - Mobile

Search input stays prominent at top, filters open from sheet, results use compact vertical cards.

### Components

- PublicHeader
- PublicFooter
- SearchBar
- SearchFilters
- ResponsiveFilterSheet
- SortSelect
- StoryCard
- CompactStoryCard
- Pagination
- EmptyState
- ErrorState

### Interactions

- Query and filters write into URL params.
- Submit triggers a server fetch.
- Clearing filters preserves the query.

### Loading State

Keep the existing query visible while result skeletons load below.

### Empty State

Explain there are no results and suggest clearing filters or trying another keyword.

### Error State

Inline error with preserved query and CTA to retry.

### Accessibility

- Search field has visible label.
- Submit button remains operable via keyboard.
- Filter groupings use fieldsets where appropriate.

### Analytics Events

- public.search_viewed
- public.search_submitted
- public.search_filter_applied
- public.search_result_clicked

### Acceptance Criteria

- Search works with empty query plus filters.
- Results never expose unauthorized chapter content.
- URL params are server-readable and shareable.

## Page: Story Detail Page

### Route

`/stories/[authorSlug]/[storySlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page helps readers decide whether to start reading, save the story, follow it, or inspect chapter release cadence.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author
- Admin/moderator, only for safe public preview

### SEO Requirements

- Server-render main content.
- Page title pattern: `<Story Title> - <Author Pen Name>`.
- Meta description pattern: use story description.
- Canonical URL rule: canonical to the public story URL.
- Open Graph image rule: use story cover when available.
- Structured data: `Book` or `CreativeWorkSeries`.
- Index/noindex rule: index only when story is published and has public chapters.

### Data Requirements

- story: id, title, slug, subtitle, description, storyStatus, publicationStatus, publicChapters, totalChapters, updatedAt, languageCode, maturityRating, coverMedia, author.penName, author.slug, author.userProfile.avatarMedia, storyGenres[].genre, storyTags[].tag
- chapters: id, chapterNumber, title, slug, status, summary, readingTimeMinutes, wordCount, publicAt, earlyAccessAt
- readerState: inLibrary, storyFollowed, latestProgress.chapterNumber, latestProgress.chapterSlug, latestProgress.chapterTitle

### Layout - Desktop

2-column hero with cover/media panel left and metadata/action stack right. Below that: description, tags, chapter list, and optional related stories band.

### Layout - Tablet

Cover/media block compresses above metadata; actions remain inline and wrap naturally.

### Layout - Mobile

Cover moves to top, title and author next, action buttons stack or become two-per-row, chapter list becomes compact rows.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- StoryMetadataBadges
- TagPill
- GenrePill
- ChapterList
- LockedChapterCallout
- Reader library/follow controls

### Interactions

- Start Reading opens the first publicly readable chapter.
- Save to Library and Follow Story prompt login if anonymous.
- Chapter row opens public chapter page or locked metadata page.

### Loading State

Skeleton cover, headline, metadata badges, and chapter list rows.

### Empty State

If no public chapter exists, show a safe unavailable message instead of a read CTA.

### Error State

Safe 404 or unavailable treatment for hidden/blocked/deleted stories.

### Accessibility

- Heading hierarchy must not skip from `h1` to decorative labels.
- Chapter list uses actual list semantics.
- Action buttons have clear accessible names.

### Analytics Events

- public.story_viewed
- public.story_start_reading_clicked
- public.story_library_clicked
- public.story_follow_clicked
- public.story_chapter_clicked

### Acceptance Criteria

- Draft, blocked, or hidden stories are not publicly readable.
- Story data is server-rendered.
- Locked chapters show metadata only and never prose.

## Page: Public Chapter Reading Page

### Route

`/stories/[authorSlug]/[storySlug]/chapters/[chapterSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This is the distraction-light reading surface for public chapters and eligible early-access readers.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author
- Admin/moderator, only if relevant

### SEO Requirements

- Server-render main content.
- Page title pattern: `<Chapter Title> - <Story Title>`.
- Meta description pattern: chapter summary when present.
- Canonical URL rule: canonical to the chapter URL.
- Open Graph image rule: story cover fallback.
- Structured data: `Chapter`-like `CreativeWork` child object if implemented.
- Index/noindex rule: index public chapters; noindex locked or non-public chapters.

### Data Requirements

- chapter: id, title, slug, chapterNumber, summary, status, accessTier, wordCount, readingTimeMinutes, publicAt, earlyAccessAt, contentHtml, story.id, story.title, story.slug, story.author.penName, story.author.slug
- access: allowed, reason
- readerProgress: progressPercent, completed
- navigation: previousChapterSlug, nextChapterSlug, previousChapterAccessible, nextChapterAccessible

### Layout - Desktop

Slim reading header, centered reading column with generous measure, chapter metadata above prose, bottom nav band with previous/next and back-to-story links.

### Layout - Tablet

Same reading measure with slightly wider gutters and sticky minimal header.

### Layout - Mobile

Tighter header, readable type using `clamp()`, no dense metadata clutter, bottom nav buttons stack.

### Components

- PublicHeader or ReadingHeader variant
- Breadcrumbs
- LockedChapterCallout
- ErrorState
- ReadingProgressTracker

### Interactions

- Previous/next navigation moves between accessible chapters.
- Locked chapter state prompts login or explains early access is unavailable/coming soon.
- Back to story returns to story detail page.

### Loading State

Skeleton title, metadata lines, and prose blocks matching reading measure.

### Empty State

Not applicable; use safe unavailable or 404 states instead.

### Error State

Unauthorized non-early-access chapters should behave as 404. Locked early-access chapters show metadata-only callout.

### Accessibility

- Strong typography contrast.
- Prose line length capped for readability.
- Previous/next controls have descriptive labels.
- Locked state reason is readable by screen readers.

### Analytics Events

- public.chapter_viewed
- public.chapter_locked_viewed
- public.chapter_prev_clicked
- public.chapter_next_clicked
- public.chapter_completed

### Acceptance Criteria

- Public chapter prose is server-rendered.
- Unauthorized prose is never returned or rendered.
- Previous/next links do not leak inaccessible chapters by body content.

## Page: Author Profile Page

### Route

`/authors/[authorSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page introduces the author, their public writing identity, and their active catalog.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Page title pattern: `<Author Pen Name> - Author Profile`.
- Meta description pattern: use author bio or fallback author summary.
- Canonical URL rule: canonical to `/authors/[authorSlug]`.
- Open Graph image rule: author avatar when available, else platform OG.
- Structured data: `Person`.
- Index/noindex rule: index only active public authors.

### Data Requirements

- author: id, penName, slug, bio, websiteUrl, countryCode, userProfile.displayName, userProfile.username, userProfile.avatarMedia
- stories: id, title, slug, description, storyStatus, publicChapters, updatedAt, primaryGenre, storyTags
- readerState: authorFollowed

### Layout - Desktop

Author summary hero with avatar, pen name, bio, website, follow button, and a right-column story summary or featured-story block. Below: public stories grid.

### Layout - Tablet

Hero becomes stacked but keeps avatar and action row visible above bio.

### Layout - Mobile

Avatar shrinks, follow button becomes full-width or inline under bio, stories use compact cards.

### Components

- PublicHeader
- PublicFooter
- AuthorCard
- StoryCard
- CompactStoryCard
- EmptyState

### Interactions

- Follow author prompts login when anonymous.
- Clicking a story card opens story detail.
- Website link opens in new tab with safe rel attributes.

### Loading State

Skeleton avatar, pen name, bio, and 4 story cards.

### Empty State

If author has no public stories, show an author-first message with return-to-search CTA.

### Error State

Disabled or unavailable authors show safe 404/unavailable page.

### Accessibility

- Avatar alt text includes pen name.
- External website link announces new tab behavior.
- Follow button has stateful accessible text.

### Analytics Events

- public.author_viewed
- public.author_follow_clicked
- public.author_story_clicked
- public.author_website_clicked

### Acceptance Criteria

- Hidden or disabled authors are not exposed unsafely.
- Only public stories are listed.
- Anonymous follow prompts login.

## Page: Author Stories Page

### Route

`/authors/[authorSlug]/stories`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page or tab exposes an author's complete public catalog with sort and filter controls separate from the compact profile overview.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Page title pattern: `<Author Pen Name> Stories - NovelHive`.
- Meta description pattern: `Browse all public stories by <author>.`
- Canonical URL rule: canonical to `/authors/[authorSlug]/stories`.
- Open Graph image rule: author avatar or platform OG.
- Structured data: `CollectionPage`.
- Index/noindex rule: index.

### Data Requirements

- author summary: penName, slug, bio, avatarMedia
- stories: same card fields as story detail listing
- filters: storyStatus, genre, sort, page
- pagination: page, limit, totalResults, hasNextPage

### Layout - Desktop

Compact author header, toolbar, optional left mini-filter rail, story grid/list.

### Layout - Tablet

Header stacked, filters collapse into toolbar.

### Layout - Mobile

Hero becomes compact, toolbar sticky, compact cards preferred.

### Components

- PublicHeader
- PublicFooter
- AuthorCard
- StoryCard
- CompactStoryCard
- SortSelect
- SearchFilters
- Pagination

### Interactions

- Sort/filter update query params.
- Story cards deep-link to story detail page.

### Loading State

Author header skeleton and card skeleton grid.

### Empty State

Explain the author has no public stories in the selected filter state.

### Error State

Fallback to author profile if data subset fails, or safe 404 if author unavailable.

### Accessibility

- Toolbar controls keyboard accessible.
- Page title and breadcrumb reflect author context.

### Analytics Events

- public.author_stories_viewed
- public.author_stories_sort_changed
- public.author_stories_filter_applied

### Acceptance Criteria

- Only published stories are listed.
- Card system stays visually consistent with other public lists.
- Page remains indexable and server-readable.

## Page: Login Page

### Route

`/auth/login`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page lets returning readers and authors access their account quickly with minimal distractions.

### Primary Users

- Anonymous reader
- Author
- Admin/moderator

### SEO Requirements

- Server-render main content.
- Page title pattern: `Sign In - NovelHive`.
- Meta description pattern: `Sign in to continue reading, manage your library, or publish on NovelHive.`
- Canonical URL rule: canonical to `/auth/login`.
- Open Graph image rule: platform auth OG image.
- Structured data: none.
- Index/noindex rule: noindex.

### Data Requirements

- authConfig: googleEnabled
- formState: email, password, redirectTo?

### Layout - Desktop

Centered auth card on a clean canvas with small brand header and support links underneath.

### Layout - Tablet

Same centered form with slightly wider gutters.

### Layout - Mobile

Single-column form with full-width controls and visible helper links.

### Components

- PublicHeader minimal variant or auth brand header
- SearchBar omitted
- ErrorState inline

### Interactions

- Submit email/password.
- Open Google OAuth if configured.
- Navigate to register and forgot-password pages.

### Loading State

Disable submit, show inline button spinner substitute or text change.

### Empty State

Not applicable.

### Error State

Inline field and form-level errors, no toast-only failures.

### Accessibility

- Proper label/input associations.
- Error text tied via `aria-describedby`.
- Focus moves to the error summary on failure.

### Analytics Events

- public.login_viewed
- public.login_submitted
- public.login_failed

### Acceptance Criteria

- Form labels are accessible.
- OAuth button only appears when configured.
- Disabled users cannot complete login.

## Page: Register Page

### Route

`/auth/register`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page converts anonymous visitors into reader accounts and should feel approachable, fast, and low-risk.

### Primary Users

- Anonymous reader
- Future author

### SEO Requirements

- Server-render main content.
- Page title pattern: `Create Account - NovelHive`.
- Meta description pattern: `Create a NovelHive account to save stories, follow authors, and track reading progress.`
- Canonical URL rule: canonical to `/auth/register`.
- Open Graph image rule: platform auth OG image.
- Structured data: none.
- Index/noindex rule: noindex.

### Data Requirements

- authConfig: googleEnabled
- formState: email, password, name, redirectTo?

### Layout - Desktop

Centered registration card with concise benefit copy above or beside the form.

### Layout - Tablet

Centered card with optional short benefits stack under the header.

### Layout - Mobile

Single-column form, benefits reduced to one short paragraph.

### Components

- Auth form card
- ErrorState inline

### Interactions

- Submit registration form.
- Open Google OAuth if configured.
- Link back to login.

### Loading State

Disable submit and preserve input values.

### Empty State

Not applicable.

### Error State

Form-level and field-level messages, including duplicate email conflict.

### Accessibility

- Password requirements described accessibly.
- Keyboard focus order logical.

### Analytics Events

- public.register_viewed
- public.register_submitted
- public.register_failed

### Acceptance Criteria

- Accessible labels and error copy.
- OAuth button only shows when configured.
- Page is free of unrelated discovery clutter.

## Page: Forgot Password Page

### Route

`/auth/forgot-password`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: reviewed in code, Stitch sync pending
- Last synced date: 2026-05-21

### Purpose

This page starts account recovery with a calm, low-friction email form.

### Primary Users

- Anonymous reader
- Author
- Admin/moderator

### SEO Requirements

- Server-render main content.
- Page title pattern: `Forgot Password - NovelHive`.
- Meta description pattern: `Request a password reset link for your NovelHive account.`
- Canonical URL rule: canonical to `/auth/forgot-password`.
- Open Graph image rule: platform auth OG image.
- Structured data: none.
- Index/noindex rule: noindex.

### Data Requirements

- formState: email

### Layout - Desktop

Centered recovery card with explanatory copy and return-to-login link.

### Layout - Tablet

Same centered layout.

### Layout - Mobile

Single-column full-width card.

### Components

- Auth form card
- ErrorState inline

### Interactions

- Submit email.
- Navigate back to login/register.

### Loading State

Disable submit and show pending text.

### Empty State

Not applicable.

### Error State

Show generic success-safe language and avoid user enumeration.

### Accessibility

- Form instruction text linked to input.
- Success and error messages announced politely.

### Analytics Events

- public.forgot_password_viewed
- public.forgot_password_submitted

### Acceptance Criteria

- Accessible labels and helper text.
- No user enumeration leakage.
- Navigation back to login is obvious.

## Page: About Page

### Route

`/about`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page explains the platform mission, the reading model, and the author promise in a calm editorial layout.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author

### SEO Requirements

- Server-render main content.
- Page title pattern: `About NovelHive`.
- Meta description pattern: `Learn what NovelHive is building for readers and serialized fiction authors.`
- Canonical URL rule: canonical to `/about`.
- Open Graph image rule: platform editorial OG image.
- Structured data: `AboutPage`.
- Index/noindex rule: index.

### Data Requirements

- staticContent: title, bodySections, lastUpdatedAt?

### Layout - Desktop

Editorial article layout with narrow prose column and side callout blocks.

### Layout - Tablet

Single-column article with in-flow callouts.

### Layout - Mobile

Single-column article with large readable text and generous spacing.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs

### Interactions

- Footer and header navigation only.

### Loading State

Simple article skeleton.

### Empty State

Not applicable.

### Error State

Fallback to generic static-page error with home CTA.

### Accessibility

- Semantic article structure.
- Clear heading hierarchy.

### Analytics Events

- public.about_viewed

### Acceptance Criteria

- Readable without JavaScript.
- Indexable and server-rendered.
- Footer and header remain consistent with public pages.

## Page: Terms Page

### Route

`/terms`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page presents the platform terms in a simple legal-document layout.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author

### SEO Requirements

- Server-render main content.
- Page title pattern: `Terms - NovelHive`.
- Meta description pattern: `Read the NovelHive terms of use.`
- Canonical URL rule: canonical to `/terms`.
- Open Graph image rule: legal page OG fallback.
- Structured data: `WebPage`.
- Index/noindex rule: index.

### Data Requirements

- staticContent: title, bodySections, lastUpdatedAt

### Layout - Desktop

Article layout with sticky section table of contents if content is long enough.

### Layout - Tablet

TOC becomes inline anchor list.

### Layout - Mobile

Single-column legal article.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs

### Interactions

- Anchor navigation between sections.

### Loading State

Article skeleton with heading bars.

### Empty State

Not applicable.

### Error State

Generic static-page error state.

### Accessibility

- Skip link to content.
- Anchors keyboard accessible.

### Analytics Events

- public.terms_viewed

### Acceptance Criteria

- Readable without JavaScript.
- Last updated date visible.
- Legal copy uses article semantics.

## Page: Privacy Page

### Route

`/privacy`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page explains privacy and data handling in a readable legal format.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author

### SEO Requirements

- Server-render main content.
- Page title pattern: `Privacy - NovelHive`.
- Meta description pattern: `Read the NovelHive privacy policy.`
- Canonical URL rule: canonical to `/privacy`.
- Open Graph image rule: legal page OG fallback.
- Structured data: `WebPage`.
- Index/noindex rule: index.

### Data Requirements

- staticContent: title, bodySections, lastUpdatedAt

### Layout - Desktop

Editorial legal article with compact sidebar TOC if content length warrants it.

### Layout - Tablet

Single main column with inline TOC.

### Layout - Mobile

Readable single-column article.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs

### Interactions

- Anchor navigation.

### Loading State

Article skeleton.

### Empty State

Not applicable.

### Error State

Generic static-page error treatment.

### Accessibility

- Strong heading hierarchy.
- Link text descriptive, not generic.

### Analytics Events

- public.privacy_viewed

### Acceptance Criteria

- Readable without JavaScript.
- Last updated date visible.
- Indexable.

## Page: Content Guidelines Page

### Route

`/content-guidelines`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page explains moderation expectations and the content model for authors and readers.

### Primary Users

- Anonymous reader
- Author
- Admin/moderator, only for reference

### SEO Requirements

- Server-render main content.
- Page title pattern: `Content Guidelines - NovelHive`.
- Meta description pattern: `Review NovelHive content and moderation guidelines.`
- Canonical URL rule: canonical to `/content-guidelines`.
- Open Graph image rule: legal/editorial OG fallback.
- Structured data: `WebPage`.
- Index/noindex rule: index.

### Data Requirements

- staticContent: title, bodySections, lastUpdatedAt

### Layout - Desktop

Editorial article plus summary callout tiles for prohibited content, maturity, and reporting.

### Layout - Tablet

Callouts move inline above article sections.

### Layout - Mobile

Single-column article with concise callout cards.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- ErrorState

### Interactions

- Anchor navigation.
- Link to contact/report channels.

### Loading State

Article skeleton with callout placeholders.

### Empty State

Not applicable.

### Error State

Fallback static-page error state.

### Accessibility

- Good contrast for warnings/callouts.
- Heading hierarchy reflects policy sections.

### Analytics Events

- public.content_guidelines_viewed

### Acceptance Criteria

- Policy readable without JavaScript.
- Last updated date visible.
- Contact/report links are obvious.

## Page: Contact Page

### Route

`/contact`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page gives readers and authors a simple way to reach support or policy contacts.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author

### SEO Requirements

- Server-render main content.
- Page title pattern: `Contact - NovelHive`.
- Meta description pattern: `Contact NovelHive support and policy teams.`
- Canonical URL rule: canonical to `/contact`.
- Open Graph image rule: support/contact OG fallback.
- Structured data: `ContactPage`.
- Index/noindex rule: index by default; product owner may switch to noindex later.

### Data Requirements

- staticContent: supportEmail, policyEmail?, responseExpectation, FAQ links?

### Layout - Desktop

Two-column support layout with left intro and right contact methods card.

### Layout - Tablet

Stacked intro and contact cards.

### Layout - Mobile

Single-column support card and FAQ links.

### Components

- PublicHeader
- PublicFooter
- ErrorState

### Interactions

- Email links open mail client.
- Optional contact form submits if implemented later.

### Loading State

Static card skeleton.

### Empty State

If no contact channels are configured, show safe fallback support email block.

### Error State

Generic static-page error with home CTA.

### Accessibility

- Contact methods use descriptive link text.
- Any form must use proper labels and validation.

### Analytics Events

- public.contact_viewed
- public.contact_email_clicked

### Acceptance Criteria

- Contact information is readable without JavaScript.
- Header/footer match the public system.
- Index/noindex behavior is explicit.

## Page: Public 404 Page

### Route

`/404`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page safely handles missing stories, genres, authors, tags, and unknown routes without exposing moderation or draft details.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Page title pattern: `Page Not Found - NovelHive`.
- Meta description pattern: `The page you tried to open is unavailable. Browse stories, genres, or search instead.`
- Canonical URL rule: none beyond requested path.
- Open Graph image rule: fallback platform OG image.
- Structured data: none.
- Index/noindex rule: noindex.

### Data Requirements

- suggestedGenres: label, slug
- optional search entry

### Layout - Desktop

Centered explanation card with supporting browse/search actions and a small genre shortcut row below.

### Layout - Tablet

Same centered layout with simplified secondary links.

### Layout - Mobile

Single-column card with full-width action buttons.

### Components

- PublicHeader
- PublicFooter
- SearchBar
- EmptyState
- Breadcrumbs

### Interactions

- Search input submits to `/search`.
- Browse genres opens `/genres`.
- Home link opens `/`.

### Loading State

Not applicable.

### Empty State

The entire page is effectively a guided empty state.

### Error State

Not applicable beyond the 404 itself.

### Accessibility

- Clear page title and explanation.
- Focus lands on the main heading when navigated client-side.

### Analytics Events

- public.404_viewed
- public.404_search_used

### Acceptance Criteria

- Missing public entities show safe 404 treatment.
- Blocked content does not reveal private moderation details.
- Search and browse recovery paths are obvious.

## Page: Public Error Page

### Route

`/error`

### Google Stitch Design Source

- Stitch project/screen name or ID: `pending_stitch_design`
- MCP action taken: pending
- Last synced date: 2026-05-21

### Purpose

This page handles recoverable public-page failures without dropping readers into a blank screen.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content where possible.
- Page title pattern: `Something Went Wrong - NovelHive`.
- Meta description pattern: `A public page failed to load. Retry or return to browsing.`
- Canonical URL rule: none.
- Open Graph image rule: fallback platform OG image.
- Structured data: none.
- Index/noindex rule: noindex.

### Data Requirements

- errorId?
- safeSupportLink?

### Layout - Desktop

Centered error card with retry, search, browse genres, and home actions.

### Layout - Tablet

Same layout with stacked action group.

### Layout - Mobile

Full-width error card with large tap targets.

### Components

- PublicHeader
- PublicFooter
- ErrorState
- SearchBar

### Interactions

- Retry action re-runs the current request.
- Search, browse genres, and home links offer exits.

### Loading State

Not applicable.

### Empty State

Not applicable.

### Error State

This page is the safe error state and must never expose raw server stack traces.

### Accessibility

- Error summary announced.
- Retry button is keyboard accessible.

### Analytics Events

- public.error_viewed
- public.error_retry_clicked

### Acceptance Criteria

- Public errors never expose stack traces or private IDs.
- Recovery actions are visible on all breakpoints.
- Page uses the same public header/footer shell when possible.

## Shared Public Components

## Component: PublicHeader

- Purpose: global public navigation with brand, browse, search entry, auth CTAs, and logged-in shortcuts.
- Props: currentUser?, role?, showSearch?, transparent?, compact?
- States: anonymous, reader, author, admin, mobile menu open.
- Accessibility requirements: keyboard-accessible nav, labeled menu button, visible focus, current-page indication.
- Responsive behavior: full nav on desktop, condensed menu plus optional search reveal on mobile.
- Used by pages: all public pages except auth pages may use a minimal variant.

## Component: PublicFooter

- Purpose: close the page with platform links, policy routes, and author/reader pathways.
- Props: linkGroups, supportLinks?, legalLastUpdated?
- States: default.
- Accessibility requirements: semantic footer, list semantics, descriptive links.
- Responsive behavior: 4-column desktop, stacked columns mobile.
- Used by pages: all public pages and static pages.

## Component: StoryCard

- Purpose: rich public discovery card for desktop and roomy tablet layouts.
- Props: title, href, coverUrl?, authorName, authorHref?, description, primaryGenre, tags, statusLabel, chapterCount, wordCount?, updatedLabel, engagementStats?, hasEarlyAccess?
- States: default, hover, loading, unavailable-image fallback.
- Accessibility requirements: full-card link or correctly scoped CTA, alt text on cover, badges readable by screen readers.
- Responsive behavior: vertical card with metadata footer on desktop; trims metadata on smaller widths.
- Used by pages: home, genre, tag, search, author profile, author stories.

## Component: CompactStoryCard

- Purpose: denser list card for mobile search and listing pages.
- Props: same core props as StoryCard with optional reduced metadata.
- States: default, loading.
- Accessibility requirements: tappable link area, cover alt text, text truncation that preserves meaning.
- Responsive behavior: optimized for narrow widths and horizontal rails.
- Used by pages: home mobile rails, genre mobile, tag mobile, search mobile, author stories mobile.

## Component: GenrePill

- Purpose: navigational chip for genres.
- Props: label, slug, count?, selected?, href
- States: default, selected, hover, disabled.
- Accessibility requirements: accessible name includes count when present.
- Responsive behavior: wraps on desktop, horizontal scroll band on mobile when crowded.
- Used by pages: home, genres index, genre page, story detail metadata.

## Component: TagPill

- Purpose: navigational or descriptive chip for tags and subgenres.
- Props: label, slug, selected?, href, muted?
- States: default, selected, hover.
- Accessibility requirements: link semantics when clickable.
- Responsive behavior: wraps or horizontally scrolls depending context.
- Used by pages: home, genre, tag, story detail.

## Component: SearchBar

- Purpose: query entry for search and recovery routes.
- Props: value, placeholder, action, method, autoFocus?, size?
- States: idle, focused, loading, error.
- Accessibility requirements: visible label, submit button text, correct form semantics.
- Responsive behavior: full-width on mobile, inline with toolbar on desktop.
- Used by pages: header variant, search, 404, error.

## Component: SearchFilters

- Purpose: grouped discovery filters for genre, tag, language, status, maturity, chapter count, updated window.
- Props: selectedFilters, availableGenres?, availableTags?, sort?, action
- States: idle, submitting, resettable, no-options.
- Accessibility requirements: fieldsets, legends, label associations, keyboard traversal.
- Responsive behavior: sidebar on desktop, inside sheet on tablet/mobile.
- Used by pages: genre, tag, search, author stories.

## Component: SortSelect

- Purpose: discoverability ordering control.
- Props: value, options, name, action?
- States: idle, focused, loading.
- Accessibility requirements: labeled select.
- Responsive behavior: inline desktop control, full-width mobile control.
- Used by pages: genre, tag, search, author stories.

## Component: Pagination

- Purpose: page navigation for deterministic public feeds.
- Props: currentPage, totalPages?, hasNextPage, hasPrevPage, basePath, query
- States: default, first-page, last-page, loading.
- Accessibility requirements: `aria-current`, descriptive next/prev labels.
- Responsive behavior: full pagination on desktop, simplified prev/next or load more on mobile.
- Used by pages: genre, tag, search, author stories.

## Component: EmptyState

- Purpose: communicate no-content states without dead ends.
- Props: title, description, primaryAction?, secondaryAction?, icon?
- States: neutral, filtered-no-results, unavailable.
- Accessibility requirements: heading plus explanatory text.
- Responsive behavior: centered block with constrained width.
- Used by pages: search, genres, author stories, 404-like soft states.

## Component: ErrorState

- Purpose: show recoverable public-page failures safely.
- Props: title, description, retryAction?, fallbackLinks?
- States: inline section error, full-page error.
- Accessibility requirements: error summary announced, actionable buttons keyboard accessible.
- Responsive behavior: inline card or full-page card.
- Used by pages: search, genre, tag, static pages, error route.

## Component: LockedChapterCallout

- Purpose: explain why a chapter is visible only as metadata and what readers can do next.
- Props: title, message, reason, ctaHref?, ctaLabel?, showEarlyAccessNote?
- States: login-required, early-access, scheduled, blocked-safe.
- Accessibility requirements: heading, explanatory text, CTA label reflects state.
- Responsive behavior: wide card on desktop, full-width stacked card on mobile.
- Used by pages: chapter page, story detail chapter list context.

## Component: ChapterList

- Purpose: render public and locked chapter rows consistently on story detail pages.
- Props: chapters[], readerProgress?, showLockedMetadata, currentChapterSlug?
- States: public row, locked row, completed row, current row, loading.
- Accessibility requirements: list semantics, row link names include chapter number and title.
- Responsive behavior: roomy rows on desktop, compact stacked rows on mobile.
- Used by pages: story detail.

## Component: AuthorCard

- Purpose: summarize author identity, follow action, and short bio.
- Props: penName, avatarUrl?, bio, websiteUrl?, followState?, href?
- States: default, loading, no-avatar.
- Accessibility requirements: avatar alt text, external-link warning text, follow button state.
- Responsive behavior: 2-column desktop hero block, stacked mobile.
- Used by pages: author profile, author stories.

## Component: StoryMetadataBadges

- Purpose: compact display for status, maturity, language, chapter count, word count, updated date.
- Props: statusLabel, maturityLabel?, languageLabel?, chapterCount, wordCount?, updatedLabel
- States: default.
- Accessibility requirements: avoid icon-only communication.
- Responsive behavior: wraps cleanly on small screens.
- Used by pages: story detail, compact cards, chapter header.

## Component: ResponsiveFilterSheet

- Purpose: mobile and tablet container for SearchFilters using Radix dialog/sheet behavior.
- Props: open, onOpenChange, title, children, submitLabel?
- States: closed, open, submitting.
- Accessibility requirements: focus trap, labeled title, escape and close button support.
- Responsive behavior: hidden on desktop, full-height bottom or side sheet on smaller screens.
- Used by pages: genre, tag, search, author stories.

## Component: Breadcrumbs

- Purpose: provide orientation and SEO-friendly context for nested public pages.
- Props: items[]
- States: default.
- Accessibility requirements: nav landmark, `aria-label=\"Breadcrumb\"`, last item `aria-current=\"page\"`.
- Responsive behavior: wrap or horizontally scroll when labels are long.
- Used by pages: genre, tag, story detail, chapter, author stories, static pages.
- Nav-pill-group wraps to multi-row on tablet if the segments don't fit horizontally.
- Avatar + testimonial card layouts stay grid-aligned at every breakpoint.

### Image Behavior

- Product UI fragments inside cards retain native aspect ratios; the cards themselves resize.
- Avatar photos crop to circles at every breakpoint.
- Hero app-mockup card scales proportionally on mobile — the calendar grid stays legible.

## Iteration Guide

1. Focus on ONE component at a time. Reference its YAML key directly (`{component.feature-card}`, `{component.pricing-tier-card-featured}`).
2. Variants of an existing component (`-active`, `-disabled`, `-focused`) live as separate entries in `components:`.
3. Use `{token.refs}` everywhere — never inline hex.
4. Never document hover. Default and Active/Pressed states only.
5. Display headlines stay Cal Sans 600 with negative letter-spacing. Body stays Inter 400. The trinity does not blur.
6. The dark footer is the only dark surface on most pages. Don't add other dark cards casually.
7. When in doubt about emphasis: bigger Cal Sans before bolder Cal Sans.

## Known Gaps

- The dembrandt frequency analyzer captured `Buttons: 0 variants` — Cal.com renders most CTAs as styled `<a>` link elements rather than `<button>` tags, which dembrandt's button selector doesn't capture. Button styles are documented from screenshot ground-truth + standard Cal Sans / Inter baselines.
- Cal Sans is licensed to Cal.com and not available as a public web font; substitutes are documented in the typography section.
- The badge pastel set (orange / pink / violet / emerald) is documented from observed avatar fill colors; exact hex values may shift seasonally.
- Animation and transition timings (calendar slot picker, schedule confirmation, integration grid hover-reveal) are not in scope.
- Form validation states beyond `{component.text-input-focused}` are not extracted — error / success states would need a sign-up or booking flow to confirm.
- The actual booking widget surface (cal.com/{username}) is the product, not a marketing surface; its spec is out of scope.
- Avatar photos in testimonial sections sometimes carry pastel circular fills with initials instead of photographs; both treatments coexist on the same page.

---

## Platform Implementation Notes

> Bagian ini khusus untuk proyek web novel ini. Semua yang di atas adalah design spec sumber; bagian ini adalah mapping ke kode.

### Component Mapping (`packages/ui`)

| DESIGN.md Component                           | File di `packages/ui`    | Status  |
| --------------------------------------------- | ------------------------ | ------- |
| `button-primary`, `button-secondary`          | `src/button.tsx`         | ✅ done |
| `feature-card`                                | `src/card.tsx`           | ✅ done |
| `text-input`                                  | `src/input.tsx`          | ✅ done |
| `badge-pill`                                  | `src/badge.tsx`          | ✅ done |
| Story card (`product-mockup-card` adaptation) | `src/story-card.tsx`     | ✅ done |
| Locked chapter callout                        | `src/locked-chapter.tsx` | ✅ done |

### App-level Author Dashboard Components (`apps/web`)

| Component                  | File                                                                                  | Status  |
| -------------------------- | ------------------------------------------------------------------------------------- | ------- |
| Author dashboard shell     | `src/components/dashboard-shell.tsx`                                                  | ✅ done |
| Admin console shell        | `src/components/admin-shell.tsx`                                                      | ✅ done |
| Restricted chapter editor  | `src/components/chapter-editor.tsx`                                                   | ✅ done |
| Reader progress tracker    | `src/components/reading-progress-tracker.tsx`                                         | ✅ done |
| Reader save/follow toggles | `src/components/reader-library-toggle.tsx`, `src/components/reader-follow-toggle.tsx` | ✅ done |

### Token Mapping (TailwindCSS v4 `@theme`)

Design tokens di atas dipetakan ke CSS custom properties di `apps/web/app/globals.css` via `@theme { ... }`. Nama token mengikuti pola: `{colors.ink}` → `--color-ink`, `{rounded.md}` → `--radius-md`, dst.

### Accepted Deviations

| Tanggal    | Area                           | Deviasi                                                                                                     | Alasan                                                                                                                                                       |
| ---------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-05-16 | Typography                     | Inter dipakai sebagai substitute Cal Sans                                                                   | Cal Sans adalah font proprietary Cal.com. Inter 600 dengan negative tracking adalah substitute yang sudah didokumentasikan di bagian **Known Gaps** di atas. |
| 2026-05-16 | Product chrome                 | Tidak ada calendar/scheduling widget                                                                        | Platform ini adalah web novel. Fragment produk yang di-embed di cards adalah story cards dan chapter reader, bukan calendar widget.                          |
| 2026-05-16 | Public content data            | Phase 5 pages memakai editorial mock data server-side                                                       | Backend Phase 4 sudah ada, tetapi runtime walkthrough masih terblokir local PostgreSQL dan Cloudinary verification.                                          |
| 2026-05-16 | Author dashboard data          | Dashboard overview, analytics, dan fallback reads masih memakai fixture data                                | Onboarding, story, dan chapter forms sudah terhubung ke author APIs, tetapi runtime lokal belum cukup stabil untuk menghapus semua fallback data.            |
| 2026-05-17 | Monetization dashboard actions | Dashboard monetization sekarang membaca config dan author plan live, tetapi tombol checkout tetap tidak ada | Arsitektur monetization sudah siap, namun launch masih mewajibkan `STRIPE_ENABLED=false` tanpa checkout nyata.                                               |
| 2026-05-17 | Admin console look and feel    | Admin pages memakai shell utilitarian yang mengikuti token NovelHive, bukan meniru marketing bands Cal.com  | Console moderation perlu density dan scan speed lebih tinggi daripada surface marketing publik.                                                              |

# Archived Legacy Public Page Draft

> Deprecated legacy draft. Ignore this section for implementation.
> The active source of truth is **Public Page Specifications** above.

## Stitch Availability

- Stitch project: `NovelHive Public Pages` (pending)
- MCP action taken: `pending_stitch_design`
- Last synced date: 2026-05-18
- Reason: Google Stitch endpoint was inaccessible from the current agent environment (`labs.google.com/stitch` returned 404). The public page design draft is grounded in the current `apps/web` routes and `packages/ui` components.

## Page: Landing Page

### Route

`/`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Landing Page` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

The landing page introduces NovelHive to anonymous and logged-in users, communicates the platform promise, and routes readers to discovery and author conversion flows.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author

### SEO Requirements

- Server-render main content.
- Title: `NovelHive - Read and Publish Web Novels`.
- Meta description: mention reading serialized fiction, browsing genres, author publishing, and early-access chapters without keyword stuffing.
- Canonical URL: `/`.
- Open Graph image: story cover or brand hero variant.
- Structured data: `WebPage` for home page metadata.
- Index rule: `index`.

### Data Requirements

- featuredStories: id, title, slug, coverUrl?, authorName, authorSlug, primaryGenre, description, storyStatus, publicChapters, updatedAt, storyTags
- featuredGenres: id, name, slug, storyCount
- featuredTags: label, slug, storyCount
- hero CTA targets: `/search`, `/auth/register`
- optional author CTA text and illustration copy

API support: partial. `/feed/home`, `/genres`, and `/tags` endpoints are available, but the current home page uses fixture helpers. A final implementation should use `GET /feed/home` for featured stories and `GET /genres` / `GET /tags` to build discovery chips.

### Layout - Desktop

- Fixed height header at top.
- Hero band with left-aligned headline, subhead, primary and secondary CTAs, and supporting value props.
- Right-side story preview / feature panel that visually signals serialized reading.
- Below hero, editorial sections: featured feed rail, genre discovery cards, recent updates, completed story highlights, author value proposition.
- Footer spans full width with About, Terms, Privacy, Content Guidelines, Contact links.

### Layout - Tablet

- Header remains horizontal but tightens navigation.
- Hero transforms to stacked content with CTA row below the headline and feature panel below text.
- Story previews collapse to two-column grid or horizontal scroll.
- Discovery chips wrap into multi-row groups.

### Layout - Mobile

- Compact header with logo and menu toggle.
- Hero stacks vertically with CTAs full width.
- Search entry is prominent below hero or in the header.
- Story sections become horizontal swipe rails or one-column compact cards.
- Footers are single-column.

### Components

- PublicHeader
- PublicFooter
- StoryCard
- GenrePill
- TagPill
- SearchBar
- Button
- EmptyState

### Interactions

- Click hero CTA `Browse Stories` to `/search`.
- Click secondary CTA `Create Reader Account` to `/auth/register`.
- Click story card to open story detail.
- Click genre pill to navigate to `/genres/[genreSlug]`.
- Click tag pill to navigate to `/tags/[tagSlug]`.

### Loading State

- Hero skeleton with text bars and button placeholders.
- Story card skeleton grid.
- Chip skeleton line blocks.

### Empty State

- Show a friendly editorial message when the home feed is empty.
- Suggest `Browse Stories` and `Search`.

### Error State

- Render a full-width callout: `Unable to load discovery content. Refresh or try again later.`
- Keep header and footer visible.

### Accessibility

- Keyboard focus visible on CTAs, chips, and story cards.
- Alt text for all cover images.
- Landmarks for header, main, footer.
- Color contrast for text and buttons meets AA.

### Analytics Events

- public.home_viewed
- public.home_cta_clicked
- public.story_card_clicked
- public.genre_chip_clicked
- public.tag_chip_clicked

### Acceptance Criteria

- Anonymous users understand the product within 5 seconds.
- `Browse Stories` links to discovery/search feed.
- `Create Reader Account` links to `/auth/register` or author onboarding if logged in.
- Featured story sections are server-rendered.

## Page: Genre Index Page

### Route

`/genres`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Genre Index` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Helps readers choose a genre before browsing story results.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Title: `Browse Web Novel Genres`.
- Meta description: mention browsing genres, story discovery, and serialized fiction categories.
- Canonical: `/genres`.
- Open Graph: category discovery image.
- Index rule: `index`.

### Data Requirements

- genres: id, name, slug, description, storyCount, parentCategory?
- popularGenres: same fields
- optional trendingGenres: same fields

API support: existing `GET /genres` supports genre listing. Route implementation is currently missing; spec recommends using this endpoint.

### Layout - Desktop

- Page heading with intro copy.
- Genre grid grouped by broad categories if taxonomy exists.
- Each genre card includes name, description, story count, and link.
- Optional trending subsection.

### Layout - Tablet

- Two-column genre grid with category grouping.
- Cards remain large enough for short descriptions.

### Layout - Mobile

- Single-column stacked genre cards.
- Search or filter input pinned near the top.

### Components

- PublicHeader
- PublicFooter
- GenrePill
- StoryMetadataBadges
- EmptyState

### Interactions

- Click genre card navigates to `/genres/[genreSlug]`.
- Optional search within genres if a filter input is present.

### Loading State

- Card skeletons for genres.

### Empty State

- `No genres found` message with `Browse Stories` button.

### Error State

- Show message: `Unable to load genres. Try again later.`

### Accessibility

- Proper heading hierarchy: H1 page title, H2 section headings.
- Cards are link-wrapped with accessible focus.
- Screen-reader accessible card labels.

### Analytics Events

- public.genre_index_viewed
- public.genre_card_clicked

### Acceptance Criteria

- All active genres are visible or discoverable.
- Inactive genres are hidden.
- Basic navigation works without client-side JavaScript.

## Page: Genre Story Listing Page

### Route

`/genres/[genreSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Genre Story Listing` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Helps readers browse public stories inside a genre with filters and sort controls.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Title pattern: `<Genre Name> Stories - Read Web Novels`.
- Meta description: include genre name, story discovery, and public reading.
- Canonical: base genre URL `/genres/[genreSlug]`.
- Open Graph: genre landing preview.
- Index rule: `index` for base page; filtered query pages may canonicalize to base genre URL.

### Data Requirements

- genre: id, name, slug, description, storyCount
- relatedTags: label, slug
- stories: id, title, slug, coverUrl?, authorName, authorSlug, storyStatus, maturityRating, publicChapters, totalWords?, updatedAt, description, storyTags, primaryGenre
- filters: selectedTags, language, status, maturity, minChapterCount, updatedWithinDays, sort, page
- pagination: currentPage, totalPages, hasMore

API support: partial. `GET /genres/:genreSlug` exists but currently only supports `limit`. Advanced sort/filter behavior requires enhancing the backend endpoint or using `GET /search` with `genre` plus filters.

### Layout - Desktop

- Header + breadcrumb: Home > Genres > Genre Name.
- Genre hero with title, description, and story count.
- Left sidebar filter panel.
- Main results with toolbar: result count, sort dropdown, and filter toggle.
- Two-column story grid or list.
- Right rail optional for related tags or featured stories.

### Layout - Tablet

- Filters collapse into a top drawer or sheet.
- Story results in a two-column grid or list.
- Related tags displayed beneath hero.

### Layout - Mobile

- Sticky top toolbar with sort and filter buttons.
- Filter controls open in a `ResponsiveFilterSheet`.
- Story cards stack in a single column.
- Related tags are horizontally scrollable chips.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- GenrePill
- TagPill
- SearchFilters
- SortSelect
- StoryCard
- ResponsiveFilterSheet
- Pagination
- EmptyState
- ErrorState

### Interactions

- Click story card opens story detail.
- Change sort updates query params and reloads server results.
- Apply filter updates query params and reloads server results.
- Toggle mobile filters opens sheet.
- Load more or pagination updates results.

### Loading State

- Skeleton header and hero text.
- Story card skeleton grid.
- Filter skeleton lines.

### Empty State

- Show friendly message: `No stories match these filters yet.`
- Suggest clearing filters or exploring tags.

### Error State

- Show callout: `Unable to load this genre right now.`
- Keep header/footer and allow retry.

### Accessibility

- Filter controls are keyboard navigable.
- Proper landmark regions for sidebar and main content.
- Accessible sort select with aria labels.
- Chip buttons have descriptive labels.

### Analytics Events

- public.genre_viewed
- public.genre_sort_changed
- public.genre_filter_applied
- public.genre_story_clicked
- public.genre_load_more_clicked

### Acceptance Criteria

- Only published stories with public chapters are displayed.
- Draft, hidden, deleted, and blocked stories are excluded.
- Sort and filters update the URL query string.
- Story and genre cards are server-rendered with visible metadata.

## Page: Tag Story Listing Page

### Route

`/tags/[tagSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Tag Story Listing` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Helps readers browse public stories by tag, surfacing related tags and cross-genre discovery.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Title pattern: `#<Tag Label> stories - NovelHive`.
- Meta description: mention the tag, story discovery, and public reading.
- Canonical: `/tags/[tagSlug]`.
- Open Graph: tag preview image.
- Index rule: `index` for allowed tags.

### Data Requirements

- tag: label, slug, description?
- relatedTags: label, slug
- stories: id, title, slug, authorName, authorSlug, primaryGenre, storyStatus, maturityRating, publicChapters, updatedAt, description, storyTags
- filters and sort same as genre page

API support: partial. `GET /tags/:tagSlug` exists but currently only supports `limit`. Advanced tag filtering and sorting requires backend expansion or reuse of `/search` with `tag` parameter.

### Layout - Desktop

- Tag hero with `#tag` heading and optional description.
- Related tags row.
- Results toolbar with sort/select and filter controls.
- Story list or grid.

### Layout - Tablet

- Related tags remain a sticky row.
- Filter controls become a top section.

### Layout - Mobile

- Related tags become horizontal chips.
- Filter button opens sheet.
- Story cards are single-column.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- TagPill
- StoryCard
- SearchFilters
- SortSelect
- ResponsiveFilterSheet
- Pagination
- EmptyState
- ErrorState

### Interactions

- Click related tag patches the URL.
- Sort/filter updates query params.
- Click story card opens story detail.

### Loading State

- Tag hero skeleton and chips skeleton.
- Story card skeleton rows.

### Empty State

- `No stories tagged with #... yet.`
- Suggest browse genres or search.

### Error State

- `This tag page cannot be loaded right now.`

### Accessibility

- Tag chips are buttons with aria-labels.
- Breadcrumbs announce path.
- Filters are keyboard accessible.

### Analytics Events

- public.tag_viewed
- public.tag_sort_changed
- public.tag_filter_applied
- public.tag_story_clicked

### Acceptance Criteria

- Blocked tags show safe unavailable state or 404.
- Allowed tags are indexable.
- Results use the same story card system.

## Page: Search Page

### Route

`/search`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Search Page` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Lets readers find stories across keywords, genres, tags, and discovery filters.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Title: `Search stories`.
- Meta description: mention searching serialized novels by title, author, genre, and mood.
- Canonical: `/search`.
- Open Graph: search preview.
- Index rule: `index`.

### Data Requirements

- query: q
- filters: genre, tag, language, storyStatus, maturityRating, minChapterCount, updatedWithinDays, sort, page
- stories: id, title, slug, authorName, authorSlug, description, publicChapters, updatedAt, storyTags, storyStatus
- resultCount and pagination metadata

API support: existing `GET /search` supports the required filters and sort values. The current page UI needs broader filter panels to match this API capability.

### Layout - Desktop

- Search form with primary query input and sort control.
- Expanded filter panel below with genre, tag, language, status, maturity, chapter count, and date range.
- Story result grid/list.

### Layout - Tablet

- Search controls and filters collapse into a two-row layout.
- Results in two columns.

### Layout - Mobile

- Query input at top.
- Filter button opens sheet.
- Results stack single-column.

### Components

- PublicHeader
- PublicFooter
- SearchBar
- SearchFilters
- SortSelect
- StoryCard
- ResponsiveFilterSheet
- Pagination
- EmptyState
- ErrorState

### Interactions

- Submit search updates `?q=` and reloads results.
- Apply filters updates query params.
- Clear filters returns to default search results.

### Loading State

- Search input skeleton and results skeleton cards.

### Empty State

- If no results: `No stories matched your search. Try different keywords or remove filters.`
- Suggest trending tags or top genres.

### Error State

- `Search is currently unavailable. Please try again later.`

### Accessibility

- Search input uses `htmlFor` and input labeling.
- Form controls have accessible names.
- Clear filter button is keyboard focusable.

### Analytics Events

- public.search_viewed
- public.search_submitted
- public.search_filter_applied
- public.search_story_clicked

### Acceptance Criteria

- Search supports empty query with filters.
- No-results state suggests alternative searches.
- Page does not expose unauthorized chapter content.

## Page: Story Detail Page

### Route

`/stories/[authorSlug]/[storySlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Story Detail` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Helps readers evaluate a story and decide whether to start reading, save, or follow.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Title: story title.
- Meta description: story hook and genre.
- Canonical: story URL.
- Open Graph: story cover image.
- Structured data: `CreativeWork` or `Book`.
- Index rule: `index` if story is published and public.

### Data Requirements

- story: id, title, slug, description, hook, status, maturityRating, languageCode, authorName, authorSlug, primaryGenre, storyTags, publicChapters, totalWords?, updatedAt, coverUrl?, synopsis[], chapters[]
- chapterRows: title, chapterNumber, slug, isLocked, isPublic, summary, estimatedReadingTime, publishedLabel
- reader state: inLibrary, storyFollowed, authorFollowed, latestProgress
- engagement indicators: readCount, saves, follows (optional)

API support: `GET /stories/:authorSlug/:storySlug` exists for basic story data. Reader state APIs exist for save/follow. Total words and language may require explicit API fields if not already returned.

### Layout - Desktop

- Top hero with story title, genre badge, status badges, author link, and CTAs.
- Side panel or inline summary with metadata and action buttons.
- Synopsis section and tag strip.
- Chapter list below with locked chapter markers.

### Layout - Tablet

- Hero stacks into a single column with story meta under the title.
- Chapter list uses full width.

### Layout - Mobile

- Compact header, cover accent block, metadata badges stacked.
- Primary actions full width.
- Tags wrap.
- Chapter rows remain tappable cards.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- StoryMetadataBadges
- Badge
- AuthorCard
- StoryCard
- LockedChapterCallout
- ChapterList
- Button

### Interactions

- Click `Start Reading` to first available public chapter.
- Save to library and follow story prompt login if anonymous.
- Click author name to author profile.
- Click chapter row to chapter reading page.

### Loading State

- Story detail skeleton with headline shimmer and metadata placeholders.

### Empty State

- `Story not found` if slug resolves to no published story.

### Error State

- `Unable to load story details.` with retry suggestion.

### Accessibility

- Author link and action buttons are keyboard accessible.
- All badges have visible labels.
- Chapters are accessible list items.

### Analytics Events

- public.story_viewed
- public.story_saved_prompted
- public.story_follow_prompted
- public.chapter_clicked

### Acceptance Criteria

- Draft/hidden/blocked stories are not publicly accessible.
- Server-rendered story metadata is present.
- Locked chapters only expose metadata, not prose.
- Anonymous follow/save actions prompt login.

## Page: Chapter Reading Page

### Route

`/stories/[authorSlug]/[storySlug]/chapter/[chapterSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Chapter Reading` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Provides a comfortable reading experience for public chapters and a safe locked-chapter landing for restricted content.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Title pattern: `<Chapter Title> — <Story Title>`.
- Meta description: chapter summary or story hook.
- Canonical: chapter URL.
- Open Graph: story cover or chapter art.
- Index rule: `index` for public chapters; `noindex` for locked chapters or metadata-only pages if privacy is required.

### Data Requirements

- story metadata: title, slug, authorName, authorSlug, coverUrl?, genre, status
- chapter metadata: title, chapterNumber, slug, summary, publishedLabel, estimatedReadingTime, isLocked, isPublic, excerpt?, paragraphs
- navigation: previousChapterSlug, nextChapterSlug, previousChapterTitle, nextChapterTitle
- reader progress state: completed? currentPercent

API support: `GET /stories/:authorSlug/:storySlug/chapters/:chapterSlug` exists for chapter data. Previous/next navigation metadata may need API augmentation or client-side derive from story chapter list.

### Layout - Desktop

- Minimal header with story title and author.
- Reading header with chapter title, published label, and metadata.
- Main prose area with wide typographic measure and generous vertical rhythm.
- Bottom navigation with previous/next and back to story.

### Layout - Tablet

- Similar to desktop with reduced max width.
- Story metadata appears above content.

### Layout - Mobile

- Stacked header followed by content.
- CTA buttons full width.
- Keep line length narrow for readability.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- LockedChapterCallout
- PageSection
- ReadingProgressTracker
- Button

### Interactions

- Click previous/next to navigate chapters.
- Click back to story detail.
- If locked, click CTA to log in or learn more.

### Loading State

- Prose skeleton with paragraph bars.

### Empty State

- `Chapter not found` or `This chapter is not available yet.`

### Error State

- `Unable to load chapter content.`

### Accessibility

- Prose uses semantic `<article>` and `<p>` elements.
- Headings are ordered by importance.
- Link labels include chapter numbers.

### Analytics Events

- public.chapter_viewed
- public.chapter_navigation_clicked
- public.chapter_locked_viewed

### Acceptance Criteria

- Public chapter body is server-rendered when available.
- Unauthorized chapter bodies are never rendered.
- Navigation skips inaccessible chapters unless a locked metadata landing is intended.

## Page: Author Profile Page

### Route

`/authors/[authorSlug]`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Author Profile` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Introduces an author, their bio, and public story portfolio.

### Primary Users

- Anonymous reader
- Logged-in reader
- Author

### SEO Requirements

- Server-render main content.
- Title: `<Author Name> author profile`.
- Meta description: author bio and published stories.
- Canonical: author URL.
- Open Graph: author profile preview.
- Index rule: `index`.

### Data Requirements

- author: name, slug, bio, tagline, websiteUrl?, avatarUrl?
- followerCount?
- reader follow state
- stories: id, title, slug, description, storyStatus, publicChapters, updatedAt, storyTags

API support: `GET /authors/:authorSlug` exists. Reader follow state is available through `GET /reader/authors/:authorSlug/state` for authenticated readers.

### Layout - Desktop

- Author hero with name, tagline, follow button, and bio panel.
- Featured story list or grid.
- Optional author stats panel.

### Layout - Tablet

- Hero stacks with follow button below details.
- Story grid transitions to 2 columns.

### Layout - Mobile

- Single-column profile summary.
- Follow button full width.

### Components

- PublicHeader
- PublicFooter
- AuthorCard
- StoryCard
- Button
- Badge
- Breadcrumbs

### Interactions

- Click follow author toggles follow state (login prompt if anonymous).
- Click story card opens story detail.

### Loading State

- Profile skeleton and story card skeletons.

### Empty State

- If the author has no public stories, show `This author has not published any stories yet.`

### Error State

- `Unable to load author profile.`

### Accessibility

- Profile actions are focusable.
- Avatar alt text and author link semantics are clear.

### Analytics Events

- public.author_viewed
- public.author_follow_prompted
- public.story_card_clicked

### Acceptance Criteria

- Disabled or hidden authors show a safe unavailable state.
- Public story list excludes unpublished stories.
- Anonymous follows prompt login.

## Page: Author Stories Page or Tab

### Route

`/authors/[authorSlug]/stories`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Author Stories` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Lists all public stories from a single author, optionally as a tab on the author profile.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render main content.
- Title: `<Author Name> stories - NovelHive`.
- Meta description: list of public stories by the author.
- Canonical: `/authors/[authorSlug]/stories`.
- Index rule: `index`.

### Data Requirements

- author metadata: name, slug, tagline
- stories: id, title, slug, description, storyStatus, publicChapters, updatedAt, storyTags, genre
- filters: status, genre

API support: if dedicated route is implemented, reuse `GET /authors/:authorSlug` and author story list data. If a tab only, no additional API endpoint is required.

### Layout - Desktop

- Header with author summary and stats.
- Story filter row with status/genre.
- Story list grid.

### Layout - Tablet

- Filters above the story grid.

### Layout - Mobile

- Compact story list with stacked cards.
- Filter sheet for status and genre.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- StoryCard
- SearchFilters
- ResponsiveFilterSheet
- EmptyState

### Interactions

- Apply author-story filters.
- Click story card to open detail.

### Loading State

- Card skeleton list.

### Empty State

- `This author has no publicly available stories yet.`

### Error State

- `Unable to load author stories.`

### Accessibility

- Filters are keyboard accessible.

### Analytics Events

- public.author_stories_viewed
- public.author_story_filter_applied

### Acceptance Criteria

- Only published stories appear.
- Page is indexable.
- Story cards match public story card behavior.

## Page: Auth Public Pages

### Route

`/auth/login`
`/auth/register`
`/auth/forgot-password`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Auth Forms` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Provides simple, accessible authentication entry points for readers and authors.

### Primary Users

- Anonymous reader
- New reader author

### SEO Requirements

- Server-render main content.
- Titles: `Login`, `Register`, `Forgot Password`.
- Meta descriptions: describe the auth action.
- Canonical: each specific route.
- Index rule: `index`.

### Data Requirements

- form labels and helper text
- error messages
- optional Google OAuth availability
- links to alternate auth pages

API support: auth routes are already implemented in `apps/web/app/auth/` and share form UI components. The pages are present and should be kept minimal.

### Layout - Desktop

- Centered card with auth form.
- Secondary links for register/login/forgot password.
- Optional OAuth button if enabled.

### Layout - Tablet

- Same form card with tighter max width.

### Layout - Mobile

- Full-width card with stacked inputs.

### Components

- PublicHeader? optional minimal header
- PublicFooter? optional for auth brand consistency
- Button
- Input
- ErrorState

### Interactions

- Submit form and display inline validation.
- Alternate auth links swap pages.
- Google OAuth button visible only when configured.

### Loading State

- Button spinner and disabled inputs while submitting.

### Empty State

- N/A for auth forms.

### Error State

- Inline form error messages.
- Global callout for network/auth failures.

### Accessibility

- Form inputs labeled.
- Buttons keyboard accessible.
- Errors attached to inputs.

### Analytics Events

- auth.login_viewed
- auth.register_viewed
- auth.forgot_password_viewed
- auth.form_submitted

### Acceptance Criteria

- Form labels are accessible.
- Errors are screen-reader readable.
- Disabled users cannot log in.

## Page: Static Public Pages

### Route

`/about`
`/terms`
`/privacy`
`/content-guidelines`
`/contact`

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive Static Pages` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Provides legal, informational, and contact content in clean editorial layouts.

### Primary Users

- Anonymous reader
- Logged-in reader
- Compliance reviewer

### SEO Requirements

- Server-render main content.
- Title: page-specific.
- Meta description: summarize page purpose.
- Canonical: exact route.
- Index rule: index for most pages; `contact` may be `noindex` if product owner prefers.

### Data Requirements

- pageTitle
- bodyHtml or markdown content
- lastUpdatedDate for legal pages

API support: no API needed. These are static pages. Currently not implemented in code.

### Layout - Desktop

- Wide editorial column with page title and body.
- Sidebar or in-page table of contents if content is long.

### Layout - Tablet

- Same single-column editorial layout.

### Layout - Mobile

- Comfortable reading width, large headings, spaced paragraphs.

### Components

- PublicHeader
- PublicFooter
- Breadcrumbs
- PageSection
- ErrorState

### Interactions

- Anchor link navigation within long pages.

### Loading State

- Content skeleton for long text.

### Empty State

- If page content is missing, show `This page is not available yet.`

### Error State

- `Unable to load this page.`

### Accessibility

- Use semantic headings, lists, and links.
- Ensure contrast and body text size.

### Analytics Events

- public.static_page_viewed

### Acceptance Criteria

- Pages are readable without JavaScript.
- Legal pages are indexable unless configured otherwise.

## Page: Public 404 and Error Pages

### Route

`/404` and App Router `error.tsx` fallback

### Google Stitch Design Source

- Stitch project/screen name or ID: `NovelHive 404 / Error` (pending)
- MCP action taken: pending_stitch_design
- Last synced date: 2026-05-18

### Purpose

Provides a friendly recovery path for missing content or application errors.

### Primary Users

- Anonymous reader
- Logged-in reader

### SEO Requirements

- Server-render message.
- Title: `Page not found` or `Something went wrong`.
- Meta description: brief error guidance.
- Canonical: current request or no canonical.
- Index rule: `noindex` for error pages; `noindex` preferred for 404.

### Data Requirements

- pageMessage
- searchInput optional
- links to home and genres

API support: none.

### Layout - Desktop

- Centered message with illustration or icon, search input, and primary links.

### Layout - Tablet

- Similar to desktop with simpler content.

### Layout - Mobile

- Stacked layout with large heading and button.

### Components

- PublicHeader
- PublicFooter
- SearchBar
- Button
- ErrorState

### Interactions

- Search input if available.
- Link to home and genres.

### Loading State

- Minimal skeleton or static message.

### Empty State

- N/A.

### Error State

- Primary 500 page fallback with retry instruction.

### Accessibility

- Use `role="alert"` for the error message.
- Ensure search input is labeled.

### Analytics Events

- public.error_page_viewed
- public.not_found_viewed

### Acceptance Criteria

- Missing story/author/genre pages render safe 404.
- Blocked content does not leak private information.

## Shared Component Specs

### PublicHeader

- Purpose: site-level navigation for public and authenticated users.
- Props: `currentUser?`, `isAuthor?`, `isAdmin?`, `onMenuToggle?`.
- States: anonymous, authenticated reader, author, admin.
- Accessibility: keyboard nav, aria-expanded for mobile menu, responsive collapse.
- Responsive behavior: full nav on desktop, hamburger menu on mobile.
- Used by: all public pages.

### PublicFooter

- Purpose: persistent footer with discovery, author, and account links.
- Props: `links?`, `brandCopy?`, `legalLinks?`.
- States: default, compact.
- Accessibility: semantic footer, link list headings.
- Responsive behavior: multi-column desktop, stacked mobile.
- Used by: all public pages and auth pages.

### StoryCard

- Purpose: surface published story metadata in discovery and detail contexts.
- Props: `title`, `authorName`, `href`, `description`, `statusLabel`, `chapterCount`, `updatedLabel`, `tags?`, `coverUrl?`, `estimatedReadingTime?`, `engagementLabels?`.
- States: default, featured, loading skeleton.
- Accessibility: link-wrapped card, alt text for cover, status badge labels.
- Responsive behavior: grid card that scales from 3-up desktop to 1-up mobile.
- Used by: landing, genre, tag, search, author stories, story detail related stories.

### CompactStoryCard

- Purpose: smaller story preview for narrow spaces and mobile lists.
- Props: `title`, `authorName`, `href`, `statusLabel`, `chapterCount`, `updatedLabel`, `tags?`.
- States: default, selected, loading.
- Accessibility: accessible link card, badge labels.
- Responsive behavior: collapses metadata to two rows on mobile.
- Used by: search, author story list, author profile, related stories.

### GenrePill

- Purpose: genre navigation chip for discovery and filters.
- Props: `label`, `slug`, `href`, `selected?`.
- States: default, selected, hover/focus.
- Accessibility: button or link role with aria-pressed when selected.
- Responsive behavior: wrap in a row, scrollable on mobile.
- Used by: landing, genre index, story detail, filters.

### TagPill

- Purpose: tag chip used in discovery and story metadata.
- Props: `label`, `slug`, `href`, `selected?`.
- States: default, selected, focus.
- Accessibility: accessible link semantics.
- Responsive behavior: wrap and scroll horizontally in mobile lists.
- Used by: landing, genre/tag pages, story detail.

### SearchBar

- Purpose: primary search input for story discovery.
- Props: `query`, `onSubmit`, `placeholder`, `loading?`.
- States: idle, focused, submitting.
- Accessibility: label text, role search.
- Responsive behavior: full width on mobile.
- Used by: landing, search, 404 page.

### SearchFilters

- Purpose: filter form for stories by genre, tag, language, status, maturity, chapters, and recency.
- Props: `filters`, `onChange`, `onReset`.
- States: open, closed, active filter.
- Accessibility: fieldset/legend semantics, labelled selects and inputs.
- Responsive behavior: panel on desktop, sheet on mobile.
- Used by: genre page, tag page, search page, author stories page.

### SortSelect

- Purpose: sort control for ordering story results.
- Props: `value`, `options`, `onChange`, `label`.
- States: default, open, selected.
- Accessibility: native select or ARIA compliant custom select.
- Responsive behavior: responsive width in toolbar.
- Used by: genre page, tag page, search page.

### Pagination / LoadMoreButton

- Purpose: navigate paginated discovery results.
- Props: `currentPage`, `hasMore`, `onPageChange`, `onLoadMore`, `isLoading?`.
- States: default, loading, disabled.
- Accessibility: aria-current for current page, button labels.
- Responsive behavior: compact button on mobile.
- Used by: genre page, tag page, search page.

### EmptyState

- Purpose: gentle guidance when lists are empty.
- Props: `title`, `description`, `ctaLabel?`, `ctaHref?`, `icon?`.
- States: default, error-specific.
- Accessibility: semantic heading and paragraph.
- Responsive behavior: centered single-column.
- Used by: genre page, tag page, search page, author stories page, static pages.

### ErrorState

- Purpose: communicate recoverable page-level failures.
- Props: `title`, `description`, `retryLabel?`, `onRetry?`, `linkHref?`.
- States: offline, network error, not found.
- Accessibility: role alert, clear messaging.
- Responsive behavior: full-width centered.
- Used by: all public pages.

### LockedChapterCallout

- Purpose: explain locked chapters without exposing content.
- Props: `title?`, `eyebrow?`, `message`, `ctaHref?`.
- States: locked, early-access unavailable.
- Accessibility: heading semantics, descriptive copy.
- Responsive behavior: card width adapts to reading column.
- Used by: chapter reading page, story detail chapters list.

### ChapterList

- Purpose: render story chapters in a structured list.
- Props: `chapters`, `currentChapterSlug?`, `onChapterSelect?`.
- States: public, locked, completed, current.
- Accessibility: list semantics, link titles.
- Responsive behavior: stacked cards on mobile, row layout on desktop.
- Used by: story detail, author story overview, chapter navigation.

### AuthorCard

- Purpose: surface author identity and follow action.
- Props: `name`, `slug`, `tagline`, `avatarUrl?`, `bio?`, `followed?`, `onFollow?`.
- States: default, followed, loading.
- Accessibility: button has aria-pressed, image alt text.
- Responsive behavior: profile block stacks on mobile.
- Used by: author profile, story detail, related author panels.

### StoryMetadataBadges

- Purpose: display story metadata like status, maturity, genre, and reading time.
- Props: `badges` array.
- States: default, compact.
- Accessibility: descriptive badge text.
- Responsive behavior: wrap chips and collapse to a vertical stack on narrow screens.
- Used by: story detail, story cards, search results.

### ResponsiveFilterSheet

- Purpose: mobile-only filter sheet for drawers and overlays.
- Props: `open`, `onOpenChange`, `title`, `children`.
- States: open, closed.
- Accessibility: dialog semantics, focus trap.
- Responsive behavior: full-screen sheet on mobile, hidden on desktop.
- Used by: genre page, tag page, search page, author stories page.

### Breadcrumbs

- Purpose: show navigation context for genre, tag, author, and story pages.
- Props: `items: { label, href }[]`.
- States: default.
- Accessibility: nav landmark with `aria-label="Breadcrumb"`.
- Responsive behavior: horizontal overflow with truncation on mobile.
- Used by: genre page, tag page, story detail, chapter page, author page.

## API Contract Notes

- `GET /feed/home` supports landing page featured story list.
- `GET /genres` supports genre index content.
- `GET /genres/:genreSlug` and `GET /tags/:tagSlug` currently support only pagination `limit`; filter/sort query support must be added for full genre/tag page behavior.
- `GET /search` already supports the required search filters and sort values.
- `GET /stories/:authorSlug/:storySlug` exists for story detail metadata.
- `GET /stories/:authorSlug/:storySlug/chapters/:chapterSlug` exists for chapter content, but previous/next navigation may need API augmentation.
- `GET /authors/:authorSlug` exists for author profiles.
- Static pages and the 404/error UI are currently not implemented in the codebase.

## Implementation Notes

- Use the existing `SiteHeader` and `SiteFooter` as the base for `PublicHeader` and `PublicFooter`.
- Use `packages/ui/src/story-card.tsx` as the starting point for the public story card system.
- Add new UI components in `packages/ui` as needed for pills, filters, pagination, and compact cards.
- Keep all public pages server-rendered for SEO and initial load.
- Mark each page in code with the same route names and use query params for filters/sort on discovery pages.
- If Google Stitch access is restored, update these pending design sources with real Stitch screen IDs and replace `pending_stitch_design` markers.
