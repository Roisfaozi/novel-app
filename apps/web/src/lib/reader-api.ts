import "server-only";

import { getEnvSafe } from "@app/config";
import { headers } from "next/headers";

const env = getEnvSafe();
const apiBaseUrl = (
  env.API_BASE_URL ||
  process.env.API_BASE_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

export interface ReaderStoryState {
  authorFollowed: boolean;
  inLibrary: boolean;
  latestProgress: {
    chapterNumber: number;
    chapterSlug: string;
    chapterTitle: string;
    completed: boolean;
    lastReadAt: string;
    progressPercent: number;
  } | null;
  storyFollowed: boolean;
}

export interface ReaderAuthorState {
  authorFollowed: boolean;
}

export interface ReaderLibraryItem {
  latestProgress: {
    chapterNumber: number;
    chapterSlug: string;
    chapterTitle: string;
    completed: boolean;
    lastReadAt: string;
    progressPercent: number;
  } | null;
  status: string;
  story: {
    author: {
      penName: string;
      slug: string;
    };
    description: string;
    id: string;
    primaryGenre: {
      id: string;
      name: string;
      slug: string;
    } | null;
    publicChapters: number;
    slug: string;
    storyStatus: string;
    title: string;
    totalChapters: number;
  };
}

export interface ContinueReadingItem {
  chapter: {
    chapterNumber: number;
    slug: string;
    title: string;
  };
  completed: boolean;
  lastReadAt: string;
  progressPercent: number;
  story: {
    author: {
      penName: string;
      slug: string;
    };
    description: string;
    id: string;
    primaryGenre: {
      id: string;
      name: string;
      slug: string;
    } | null;
    slug: string;
    storyStatus: string;
    title: string;
  };
}

export function getReaderApiBaseUrl() {
  return apiBaseUrl;
}

export async function getReaderStoryState(
  authorSlug: string,
  storySlug: string,
  enabled: boolean,
): Promise<ReaderStoryState> {
  if (!enabled) {
    return {
      authorFollowed: false,
      inLibrary: false,
      latestProgress: null,
      storyFollowed: false,
    };
  }

  try {
    const response = await apiFetch<{ state: ReaderStoryState }>(
      `/reader/stories/${authorSlug}/${storySlug}/state`,
    );

    return response.state;
  } catch {
    return {
      authorFollowed: false,
      inLibrary: false,
      latestProgress: null,
      storyFollowed: false,
    };
  }
}

export async function getReaderAuthorState(
  authorSlug: string,
  enabled: boolean,
): Promise<ReaderAuthorState> {
  if (!enabled) {
    return { authorFollowed: false };
  }

  try {
    const response = await apiFetch<{ state: ReaderAuthorState }>(
      `/reader/authors/${authorSlug}/state`,
    );
    return response.state;
  } catch {
    return { authorFollowed: false };
  }
}

export async function listReaderLibrary(): Promise<ReaderLibraryItem[]> {
  try {
    const response = await apiFetch<{ items: ReaderLibraryItem[] }>("/reader/library");
    return response.items;
  } catch {
    return [];
  }
}

export async function listContinueReading(): Promise<ContinueReadingItem[]> {
  try {
    const response = await apiFetch<{ items: ContinueReadingItem[] }>("/reader/continue-reading");
    return response.items;
  } catch {
    return [];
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
