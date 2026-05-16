import "server-only";

import { getEnvSafe } from "@app/config";
import { headers } from "next/headers";
import {
  type DashboardChapterSummary,
  type DashboardStoryDetail,
  dashboardAnalytics,
  dashboardStories,
  getDashboardChapter,
  getDashboardStory,
} from "@/lib/author-dashboard-content";

export interface GenreOption {
  id: string;
  name: string;
  slug: string;
}

export interface AuthorProfileDraft {
  bio?: string | null;
  countryCode?: string | null;
  penName: string;
  slug: string;
  websiteUrl?: string | null;
}

export interface StoryEditorRecord extends DashboardStoryDetail {
  id: string;
}

export interface ChapterEditorRecord extends DashboardChapterSummary {
  chapterNumber: number;
  earlyAccessAtIso: string;
  publicAtIso: string;
}

export interface MonetizationPlanRecord {
  currency: string;
  description: string | null;
  monthlyPriceCents: number;
  name: string;
  status: string;
}

export interface MonetizationConfigRecord {
  countryCode: string | null;
  countrySupported: boolean;
  status: string;
  stripeEnabled: boolean;
  supportedCountries: string[];
}

export interface DashboardOverviewSnapshot {
  displayName: string;
  follows: number;
  storiesCount: number;
  totalViews: number;
  uniqueReaders: number;
}

export interface DashboardAnalyticsSnapshot {
  chapterCompletions: number;
  follows: number;
  libraryAdds: number;
  uniqueReaders: number;
  views: number;
}

interface ApiGenreRecord {
  id: string;
  name: string;
  slug: string;
}

interface ApiStoryRecord {
  chapters?: ApiChapterRecord[];
  copyrightNotice?: string | null;
  description: string;
  id: string;
  languageCode?: string;
  maturityRating?: string;
  primaryGenre?: { id: string; name: string; slug: string } | null;
  primaryGenreId?: string | null;
  publicationStatus?: string;
  slug: string;
  storyStatus?: string;
  storyTags?: Array<{ tag: { name: string; slug: string } }>;
  subtitle?: string | null;
  title: string;
  updatedAt?: string;
}

interface ApiChapterRecord {
  accessTier?: "author_pass" | "public";
  chapterNumber: number;
  contentHtml?: string | null;
  earlyAccessAt?: string | Date | null;
  editorJson?: unknown;
  id: string;
  publicAt?: string | Date | null;
  slug?: string;
  status: string;
  summary?: string | null;
  title: string;
  wordCount: number;
}

interface ApiMonetizationPlanRecord {
  currency: string;
  description: string | null;
  monthlyPriceCents: number;
  name: string;
  status: string;
}

interface ApiMonetizationConfigRecord {
  countryCode: string | null;
  countrySupported: boolean;
  status: string;
  stripeEnabled: boolean;
  supportedCountries: string[];
}

interface ApiDashboardOverviewSnapshot {
  displayName: string;
  follows: number;
  storiesCount: number;
  totalViews: number;
  uniqueReaders: number;
}

interface ApiDashboardAnalyticsSnapshot {
  chapterCompletions: number;
  follows: number;
  libraryAdds: number;
  uniqueReaders: number;
  views: number;
}

const env = getEnvSafe();
const apiBaseUrl = (
  env.API_BASE_URL ||
  process.env.API_BASE_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

export function getAuthorDashboardApiBaseUrl() {
  return apiBaseUrl;
}

export async function listGenreOptions(): Promise<GenreOption[]> {
  try {
    const response = await apiFetch<{ genres: ApiGenreRecord[] }>("/genres");
    return response.genres.map((genre) => ({
      id: genre.id,
      name: genre.name,
      slug: genre.slug,
    }));
  } catch {
    return [];
  }
}

export async function listDashboardStories(): Promise<StoryEditorRecord[]> {
  try {
    const response = await apiFetch<{ stories: ApiStoryRecord[] }>("/author/stories");
    return response.stories.map(mapApiStoryToDashboardStory);
  } catch {
    return dashboardStories;
  }
}

export async function getStoryEditorRecord(storyId: string): Promise<StoryEditorRecord | null> {
  try {
    const response = await apiFetch<{ story: ApiStoryRecord }>(`/author/stories/${storyId}`);
    return mapApiStoryToDashboardStory(response.story);
  } catch {
    return getDashboardStory(storyId);
  }
}

export async function listStoryChapters(storyId: string): Promise<DashboardChapterSummary[]> {
  try {
    const response = await apiFetch<{ chapters: ApiChapterRecord[] }>(
      `/author/stories/${storyId}/chapters`,
    );
    return response.chapters.map(mapApiChapterToDashboardChapter);
  } catch {
    return getDashboardStory(storyId)?.chapters ?? [];
  }
}

export async function getChapterEditorRecord(
  storyId: string,
  chapterId: string,
): Promise<{ chapter: ChapterEditorRecord; story: StoryEditorRecord } | null> {
  try {
    const [storyResponse, chapterResponse] = await Promise.all([
      apiFetch<{ story: ApiStoryRecord }>(`/author/stories/${storyId}`),
      apiFetch<{ chapter: ApiChapterRecord }>(`/author/stories/${storyId}/chapters/${chapterId}`),
    ]);

    return {
      story: mapApiStoryToDashboardStory(storyResponse.story),
      chapter: mapApiChapterToDashboardChapter(chapterResponse.chapter),
    };
  } catch {
    const fallback = getDashboardChapter(storyId, chapterId);

    if (!fallback) {
      return null;
    }

    return {
      story: fallback.story,
      chapter: mapFixtureChapterToEditorRecord(fallback.chapter),
    };
  }
}

export async function getMonetizationSnapshot(): Promise<{
  config: MonetizationConfigRecord;
  plan: MonetizationPlanRecord | null;
}> {
  try {
    const response = await apiFetch<{
      monetization: ApiMonetizationConfigRecord;
      plan: ApiMonetizationPlanRecord | null;
    }>("/author/monetization/plan");

    return {
      config: response.monetization,
      plan: response.plan,
    };
  } catch {
    return {
      config: {
        countryCode: null,
        countrySupported: false,
        status: "disabled",
        stripeEnabled: false,
        supportedCountries: [],
      },
      plan: null,
    };
  }
}

export async function getDashboardOverviewSnapshot(): Promise<{
  overview: DashboardOverviewSnapshot;
  stories: StoryEditorRecord[];
}> {
  try {
    const response = await apiFetch<{
      overview: ApiDashboardOverviewSnapshot;
      stories: ApiStoryRecord[];
    }>("/author/dashboard");

    return {
      overview: response.overview,
      stories: response.stories.map(mapApiStoryToDashboardStory),
    };
  } catch {
    return {
      overview: {
        displayName: "Author",
        follows: 842,
        storiesCount: dashboardStories.length,
        totalViews: 18_400,
        uniqueReaders: 6_200,
      },
      stories: dashboardStories,
    };
  }
}

export async function getDashboardAnalyticsSnapshot(): Promise<DashboardAnalyticsSnapshot> {
  try {
    const response = await apiFetch<{ analytics: ApiDashboardAnalyticsSnapshot }>(
      "/author/analytics",
    );

    return response.analytics;
  } catch {
    return {
      chapterCompletions: parseCompactMetric(dashboardAnalytics.chapterCompletions),
      follows: parseCompactMetric(dashboardAnalytics.follows),
      libraryAdds: parseCompactMetric(dashboardAnalytics.libraryAdds),
      uniqueReaders: parseCompactMetric(dashboardAnalytics.uniqueReaders),
      views: parseCompactMetric(dashboardAnalytics.totalViews),
    };
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headerStore = await headers();
  const cookie = headerStore.get("cookie");
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(await extractApiError(response));
  }

  return (await response.json()) as T;
}

async function extractApiError(response: Response) {
  try {
    const body = (await response.json()) as { message?: string | string[] };

    if (Array.isArray(body.message)) {
      return body.message.join(", ");
    }

    return body.message || `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

function mapApiStoryToDashboardStory(story: ApiStoryRecord): StoryEditorRecord {
  const chapters = (story.chapters ?? []).map(mapApiChapterToDashboardChapter);

  return {
    id: story.id,
    title: story.title,
    status: humanizeStoryStatus(story.storyStatus ?? "draft"),
    chapterCount: chapters.length,
    lastUpdated: formatRelativeDate(story.updatedAt),
    genreLabel: story.primaryGenre?.name ?? "Unassigned",
    synopsis: story.subtitle?.trim() || story.description,
    subtitle: story.subtitle ?? "",
    slug: story.slug,
    description: story.description,
    languageCode: story.languageCode ?? "en",
    maturityRating: story.maturityRating ?? "general",
    publicationStatus: story.publicationStatus ?? "draft",
    primaryGenreId: story.primaryGenreId ?? story.primaryGenre?.id ?? null,
    genreIds: story.primaryGenre?.id ? [story.primaryGenre.id] : [],
    tags: story.storyTags?.map((entry) => entry.tag.name) ?? [],
    copyrightNotice: story.copyrightNotice ?? "",
    chapters,
  };
}

function mapApiChapterToDashboardChapter(chapter: ApiChapterRecord): ChapterEditorRecord {
  return {
    id: chapter.id,
    chapterNumber: chapter.chapterNumber,
    title: chapter.title,
    slug: chapter.slug,
    status: humanizeChapterStatus(chapter.status),
    summary: chapter.summary ?? "",
    accessTier: chapter.accessTier,
    earlyAccessAt: formatPublishMoment(chapter.earlyAccessAt),
    earlyAccessAtIso: toDateTimeLocalValue(chapter.earlyAccessAt),
    editorJson: chapter.editorJson,
    wordCount: chapter.wordCount,
    publicAt: formatPublishMoment(chapter.publicAt),
    publicAtIso: toDateTimeLocalValue(chapter.publicAt),
    editorHtml: chapter.contentHtml ?? undefined,
  };
}

function mapFixtureChapterToEditorRecord(chapter: DashboardChapterSummary): ChapterEditorRecord {
  return {
    ...chapter,
    earlyAccessAtIso: "",
    publicAtIso: "",
  };
}

function formatRelativeDate(input?: string) {
  if (!input) {
    return "recently";
  }

  const date = new Date(input);
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  if (Number.isNaN(diffDays) || diffDays < 1) {
    return "today";
  }

  if (diffDays === 1) {
    return "1 day ago";
  }

  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  const diffWeeks = Math.floor(diffDays / 7);

  if (diffWeeks === 1) {
    return "1 week ago";
  }

  return `${diffWeeks} weeks ago`;
}

function formatPublishMoment(input?: string | Date | null) {
  if (!input) {
    return undefined;
  }

  const date = typeof input === "string" ? new Date(input) : input;
  const diffMs = date.getTime() - Date.now();
  const diffDays = Math.round(diffMs / (24 * 60 * 60 * 1000));

  if (Number.isNaN(diffDays)) {
    return undefined;
  }

  if (diffDays <= 0) {
    return "Now";
  }

  if (diffDays === 1) {
    return "In 1 day";
  }

  return `In ${diffDays} days`;
}

function toDateTimeLocalValue(input?: string | Date | null) {
  if (!input) {
    return "";
  }

  const date = typeof input === "string" ? new Date(input) : input;

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hours = `${date.getHours()}`.padStart(2, "0");
  const minutes = `${date.getMinutes()}`.padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function humanizeStoryStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function humanizeChapterStatus(status: string) {
  return status.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function parseCompactMetric(value: string) {
  const normalized = value.trim().toLowerCase().replace(/,/g, "");
  const numeric = Number.parseFloat(normalized);

  if (Number.isNaN(numeric)) {
    return 0;
  }

  if (normalized.endsWith("k")) {
    return Math.round(numeric * 1_000);
  }

  if (normalized.endsWith("m")) {
    return Math.round(numeric * 1_000_000);
  }

  return Math.round(numeric);
}
