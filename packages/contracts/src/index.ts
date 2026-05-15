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
