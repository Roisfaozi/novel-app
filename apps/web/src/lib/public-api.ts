import "server-only";

import { getEnvSafe } from "@app/config";

const env = getEnvSafe();
const apiBaseUrl = (
  env.API_BASE_URL ||
  process.env.API_BASE_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

export interface ApiStoryTag {
  tag: {
    name: string;
    slug: string;
  };
}

export interface ApiStoryAuthor {
  penName: string;
  slug: string;
}

export interface ApiGenre {
  id: string;
  name: string;
  slug: string;
}

export interface ApiStory {
  id: string;
  title: string;
  slug: string;
  description: string;
  storyStatus: string;
  publicationStatus: string;
  publicChapters: number;
  totalChapters: number;
  updatedAt: string;
  author: ApiStoryAuthor;
  primaryGenre: ApiGenre | null;
  storyTags: ApiStoryTag[];
}

export interface ApiPublicStoryChapter {
  chapterNumber: number;
  earlyAccessAt?: string | null;
  id: string;
  publicAt?: string | null;
  readingTimeMinutes: number;
  slug: string;
  status: string;
  summary: string | null;
  title: string;
  wordCount: number;
}

export interface ApiPublicStoryDetail extends ApiStory {
  author: ApiStoryAuthor & {
    userProfile?: {
      avatarMedia?: unknown;
      displayName?: string | null;
      username?: string | null;
    };
  };
  chapters: ApiPublicStoryChapter[];
  coverMedia?: unknown;
  storyGenres?: Array<{ genre: ApiGenre }>;
}

export interface ApiPublicAuthor {
  bio?: string | null;
  countryCode?: string | null;
  id: string;
  penName: string;
  slug: string;
  stories: ApiStory[];
  userProfile?: {
    avatarMedia?: unknown;
    bio?: string | null;
    displayName?: string | null;
    username?: string | null;
  };
}

export interface ApiPublicChapterDetail {
  accessTier: "author_pass" | "public";
  chapterNumber: number;
  contentHtml: string | null;
  contentText: string | null;
  earlyAccessAt?: string | null;
  id: string;
  publicAt?: string | null;
  publishedAt?: string | null;
  readingTimeMinutes: number;
  slug: string;
  status: string;
  story: {
    author: ApiStoryAuthor;
    id: string;
    slug: string;
    title: string;
  };
  summary: string | null;
  title: string;
  wordCount: number;
}

export interface ApiChapterAccess {
  allowed: boolean;
  reason: string;
}

export async function getHomeStories(limit = 12): Promise<ApiStory[]> {
  return apiFetch<{ stories: ApiStory[] }>(`/feed/home?limit=${limit}`).then((res) => res.stories);
}

export async function getPublicAuthorBySlug(authorSlug: string): Promise<ApiPublicAuthor> {
  return apiFetch<{ author: ApiPublicAuthor }>(`/authors/${encodeURIComponent(authorSlug)}`).then(
    (res) => res.author,
  );
}

export async function getPublicStoryBySlug(
  authorSlug: string,
  storySlug: string,
): Promise<ApiPublicStoryDetail> {
  return apiFetch<{ story: ApiPublicStoryDetail }>(
    `/stories/${encodeURIComponent(authorSlug)}/${encodeURIComponent(storySlug)}`,
  ).then((res) => res.story);
}

export async function getPublicChapterBySlug(
  authorSlug: string,
  storySlug: string,
  chapterSlug: string,
): Promise<{ access: ApiChapterAccess; chapter: ApiPublicChapterDetail }> {
  return apiFetch<{ access: ApiChapterAccess; chapter: ApiPublicChapterDetail }>(
    `/stories/${encodeURIComponent(authorSlug)}/${encodeURIComponent(storySlug)}/chapters/${encodeURIComponent(chapterSlug)}`,
  );
}

export async function getGenreStories(
  genreSlug: string,
  limit = 12,
): Promise<{ genre: ApiGenre & { stories: ApiStory[] }; meta?: { totalStories: number } }> {
  return apiFetch<{ genre: ApiGenre & { stories: ApiStory[] }; meta?: { totalStories: number } }>(
    `/genres/${encodeURIComponent(genreSlug)}?limit=${limit}`,
  );
}

export async function getTagStories(
  tagSlug: string,
  limit = 12,
): Promise<{
  tag: { label: string; slug: string; stories: ApiStory[] };
  meta?: { totalStories: number };
} | null> {
  try {
    const data = await apiFetch<{
      tag: { name: string; slug: string; storyTags?: { story: ApiStory }[] };
      meta?: { totalStories: number };
    }>(`/tags/${encodeURIComponent(tagSlug)}?limit=${limit}`);

    if (!data?.tag) return null;

    return {
      tag: {
        label: data.tag.name,
        slug: data.tag.slug,
        stories: (data.tag.storyTags || []).map((entry) => entry.story),
      },
      meta: data.meta,
    };
  } catch (_error) {
    return null;
  }
}

export interface ApiPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function searchStories(params: {
  query?: string;
  genre?: string;
  tag?: string;
  language?: string;
  storyStatus?: string;
  maturityRating?: string;
  updatedWithinDays?: string;
  minChapterCount?: string;
  sort?: string;
  page?: string;
  limit?: string;
}): Promise<{ stories: ApiStory[]; meta: ApiPaginationMeta }> {
  const query = new URLSearchParams();

  if (params.query) query.set("query", params.query.trim());
  if (params.genre) query.set("genre", params.genre);
  if (params.tag) query.set("tag", params.tag);
  if (params.language) query.set("language", params.language);
  if (params.storyStatus) query.set("storyStatus", params.storyStatus);
  if (params.maturityRating) query.set("maturityRating", params.maturityRating);
  if (params.updatedWithinDays) query.set("updatedWithinDays", params.updatedWithinDays);
  if (params.minChapterCount) query.set("minChapterCount", params.minChapterCount);
  if (params.sort) query.set("sort", params.sort);
  if (params.page) query.set("page", params.page);
  if (params.limit) query.set("limit", params.limit);

  const queryString = query.toString();
  return apiFetch<{ stories: ApiStory[]; meta: ApiPaginationMeta }>(`/search?${queryString}`);
}

export async function getGenres(): Promise<ApiGenre[]> {
  return apiFetch<{ genres: ApiGenre[] }>("/genres").then((res) => res.genres);
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}
