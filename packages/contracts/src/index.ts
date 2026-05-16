// ─── Role & Status Enums ───────────────────────────────────────────

export const USER_ROLES = ["reader", "author", "moderator", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "disabled", "deleted"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const STORY_STATUSES = ["draft", "ongoing", "completed", "hiatus", "cancelled"] as const;
export type StoryStatus = (typeof STORY_STATUSES)[number];

export const PUBLICATION_STATUSES = ["draft", "published", "hidden", "blocked", "deleted"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const CHAPTER_STATUSES = [
  "draft",
  "scheduled",
  "early_access",
  "public",
  "archived",
  "blocked",
] as const;
export type ChapterStatus = (typeof CHAPTER_STATUSES)[number];

export const ACCESS_TIERS = ["public", "author_pass"] as const;
export type AccessTier = (typeof ACCESS_TIERS)[number];

export const MATURITY_RATINGS = ["general", "teen", "mature"] as const;
export type MaturityRating = (typeof MATURITY_RATINGS)[number];

export const LIBRARY_STATUSES = ["saved", "reading", "completed", "dropped"] as const;
export type LibraryStatus = (typeof LIBRARY_STATUSES)[number];

export const MONETIZATION_STATUSES = [
  "disabled",
  "coming_soon",
  "eligible",
  "onboarding_required",
  "active",
  "paused",
  "rejected",
] as const;
export type MonetizationStatus = (typeof MONETIZATION_STATUSES)[number];

export const SUBSCRIPTION_STATUSES = [
  "inactive",
  "trialing",
  "active",
  "past_due",
  "canceled",
  "unpaid",
  "paused",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

// ─── Chapter Access ────────────────────────────────────────────────

export const CHAPTER_ACCESS_REASONS = [
  "public",
  "subscriber",
  "author_owner",
  "admin",
  "not_authenticated",
  "not_subscribed",
  "not_released",
  "blocked",
] as const;
export type ChapterAccessReason = (typeof CHAPTER_ACCESS_REASONS)[number];

export interface ChapterAccessResult {
  allowed: boolean;
  reason: ChapterAccessReason;
}

// ─── API Response ──────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total?: number;
    page?: number;
    pageSize?: number;
    hasMore?: boolean;
  };
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  details?: unknown;
}

// ─── Shared Validation Schemas ────────────────────────────────────

import { z } from "zod";

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(12),
  cursor: z.string().uuid().optional(),
});

export const authorProfileInputSchema = z.object({
  penName: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100),
  bio: z.string().trim().max(2000).optional().or(z.literal("")),
  websiteUrl: z.string().trim().url().max(300).optional().or(z.literal("")),
  countryCode: z.string().trim().length(2).optional().or(z.literal("")),
});

export const storyInputSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(220).optional().or(z.literal("")),
  subtitle: z.string().trim().max(220).optional().or(z.literal("")),
  description: z.string().trim().min(20).max(10000),
  languageCode: z.string().trim().min(2).max(10).default("en"),
  maturityRating: z.enum(MATURITY_RATINGS).default("general"),
  storyStatus: z.enum(STORY_STATUSES).default("draft"),
  publicationStatus: z.enum(PUBLICATION_STATUSES).default("draft"),
  copyrightNotice: z.string().trim().max(500).optional().or(z.literal("")),
  primaryGenreId: z.string().uuid().optional().nullable(),
  genreIds: z.array(z.string().uuid()).max(5).default([]),
  tags: z.array(z.string().trim().min(1).max(80)).max(10).default([]),
  coverMediaId: z.string().uuid().optional().nullable(),
});

export const chapterInputSchema = z.object({
  chapterNumber: z.coerce.number().int().min(1),
  title: z.string().trim().min(1).max(180),
  slug: z.string().trim().min(1).max(220).optional().or(z.literal("")),
  summary: z.string().trim().max(2000).optional().or(z.literal("")),
  accessTier: z.enum(ACCESS_TIERS).default("public"),
  editorJson: z.unknown().optional().nullable(),
  contentHtml: z.string().trim().max(500000).optional().or(z.literal("")),
  earlyAccessAt: z.coerce.date().optional().nullable(),
  publicAt: z.coerce.date().optional().nullable(),
});

export const chapterPublishInputSchema = z.object({
  mode: z.enum(["now", "schedule"]).default("now"),
});

export const readingProgressInputSchema = z.object({
  progressPercent: z.coerce.number().min(0).max(100),
  completed: z.boolean().optional().default(false),
  lastPosition: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const searchStoriesQuerySchema = z.object({
  query: z.string().trim().max(120).optional(),
  genre: z.string().trim().max(100).optional(),
  tag: z.string().trim().max(100).optional(),
  language: z.string().trim().max(10).optional(),
  storyStatus: z.enum(STORY_STATUSES).optional(),
  maturityRating: z.enum(MATURITY_RATINGS).optional(),
  updatedWithinDays: z.coerce.number().int().min(1).max(365).optional(),
  minChapterCount: z.coerce.number().int().min(0).max(10000).optional(),
  sort: z
    .enum(["relevance", "trending", "newest_update", "most_read", "completed", "updated"])
    .default("trending"),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  page: z.coerce.number().int().min(1).optional(),
  cursor: z.string().optional(),
});

export const authorPassPlanInputSchema = z.object({
  name: z.string().trim().min(2).max(80).default("Author Pass"),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  monthlyPriceCents: z.coerce.number().int().min(100).max(500000),
  currency: z.string().trim().length(3).default("USD"),
  status: z.enum(MONETIZATION_STATUSES).default("disabled"),
});

export const subscriberGrantInputSchema = z.object({
  readerUserId: z.string().trim().min(1),
  authorSlug: z.string().trim().min(2).max(100),
  reason: z.string().trim().min(2).max(40).default("admin_test"),
  expiresAt: z.coerce.date().optional().nullable(),
});

export const stripeCheckoutStubInputSchema = z.object({
  returnUrl: z.string().trim().url().optional(),
});

export const adminListQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  query: z.string().trim().max(120).optional(),
});

export const adminUserStatusInputSchema = z.object({
  status: z.enum(USER_STATUSES),
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});

export const adminStoryModerationInputSchema = z.object({
  publicationStatus: z.enum(PUBLICATION_STATUSES),
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});

export const adminChapterModerationInputSchema = z.object({
  status: z.enum(CHAPTER_STATUSES),
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});

export const adminReportResolutionInputSchema = z.object({
  status: z.enum(["open", "resolved", "dismissed"]).default("resolved"),
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});

export const adminGenreInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  parentGenreId: z.string().uuid().optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(0),
  isActive: z.boolean().default(true),
});

export const adminTagBlockInputSchema = z.object({
  isBlocked: z.boolean(),
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});

export type AuthorProfileInput = z.infer<typeof authorProfileInputSchema>;
export type StoryInput = z.infer<typeof storyInputSchema>;
export type ChapterInput = z.infer<typeof chapterInputSchema>;
export type ChapterPublishInput = z.infer<typeof chapterPublishInputSchema>;
export type ReadingProgressInput = z.infer<typeof readingProgressInputSchema>;
export type SearchStoriesQuery = z.infer<typeof searchStoriesQuerySchema>;
export type AuthorPassPlanInput = z.infer<typeof authorPassPlanInputSchema>;
export type SubscriberGrantInput = z.infer<typeof subscriberGrantInputSchema>;
export type StripeCheckoutStubInput = z.infer<typeof stripeCheckoutStubInputSchema>;
export type AdminListQuery = z.infer<typeof adminListQuerySchema>;
export type AdminUserStatusInput = z.infer<typeof adminUserStatusInputSchema>;
export type AdminStoryModerationInput = z.infer<typeof adminStoryModerationInputSchema>;
export type AdminChapterModerationInput = z.infer<typeof adminChapterModerationInputSchema>;
export type AdminReportResolutionInput = z.infer<typeof adminReportResolutionInputSchema>;
export type AdminGenreInput = z.infer<typeof adminGenreInputSchema>;
export type AdminTagBlockInput = z.infer<typeof adminTagBlockInputSchema>;
