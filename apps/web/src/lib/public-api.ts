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

export async function getHomeStories(limit = 12): Promise<ApiStory[]> {
  return apiFetch<{ stories: ApiStory[] }>(`/feed/home?limit=${limit}`).then((res) => res.stories);
}

export async function getGenreStories(
  genreSlug: string,
  limit = 12,
): Promise<{ genre: ApiGenre & { stories: ApiStory[] } }> {
  return apiFetch<{ genre: ApiGenre & { stories: ApiStory[] } }>(
    `/genres/${encodeURIComponent(genreSlug)}?limit=${limit}`,
  );
}

export async function getTagStories(
  tagSlug: string,
  limit = 12,
): Promise<{ tag: { label: string; slug: string; stories: ApiStory[] } }> {
  return apiFetch<{
    tag: { label: string; slug: string; stories: ApiStory[] };
  }>(`/tags/${encodeURIComponent(tagSlug)}?limit=${limit}`);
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
}): Promise<ApiStory[]> {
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
  return apiFetch<{ stories: ApiStory[] }>(`/search?${queryString}`).then((res) => res.stories);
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
