import "server-only";

import { getCurrentUserFromHeaders } from "@app/auth";
import { getEnvSafe } from "@app/config";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const env = getEnvSafe();
const apiBaseUrl = (
  env.API_BASE_URL ||
  process.env.API_BASE_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

export function getAdminApiBaseUrl() {
  return apiBaseUrl;
}

export async function requireAdminUser() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (currentUser.profile.status !== "active") {
    redirect("/");
  }

  if (currentUser.profile.role !== "admin") {
    redirect("/dashboard");
  }

  return currentUser;
}

export async function getAdminDashboardSnapshot() {
  return apiFetch<{
    summary: {
      blockedChapters: number;
      disabledUsers: number;
      hiddenStories: number;
      openReports: number;
      totalStories: number;
      totalUsers: number;
    };
    recentActions: Array<{
      action: string;
      createdAt: string;
      id: string;
      moderator: { displayName: string; username: string } | null;
      reason: string | null;
      targetId: string;
      targetType: string;
    }>;
    recentReports: Array<{
      createdAt: string;
      description: string | null;
      id: string;
      reason: string;
      reporter: { displayName: string; username: string } | null;
      status: string;
      targetId: string;
      targetType: string;
    }>;
  }>("/admin/dashboard");
}

export async function listAdminUsers(query?: string) {
  return apiFetch<{
    users: Array<{
      authorProfile: { id: string; penName: string; slug: string } | null;
      bio: string | null;
      displayName: string;
      languageCode: string;
      role: string;
      status: string;
      updatedAt: string;
      user: { email: string };
      userId: string;
      username: string;
    }>;
  }>(withQuery("/admin/users", query));
}

export async function listAdminStories(query?: string) {
  return apiFetch<{
    stories: Array<{
      author: { penName: string; slug: string };
      id: string;
      primaryGenre: { name: string; slug: string } | null;
      publicationStatus: string;
      slug: string;
      storyStatus: string;
      title: string;
      updatedAt: string;
    }>;
  }>(withQuery("/admin/stories", query));
}

export async function listAdminChapters(query?: string) {
  return apiFetch<{
    chapters: Array<{
      chapterNumber: number;
      id: string;
      status: string;
      story: {
        author: { penName: string; slug: string };
        id: string;
        slug: string;
        title: string;
      };
      title: string;
      updatedAt: string;
    }>;
  }>(withQuery("/admin/chapters", query));
}

export async function listAdminReports(query?: string) {
  return apiFetch<{
    reports: Array<{
      createdAt: string;
      description: string | null;
      id: string;
      reason: string;
      reporter: { displayName: string; username: string } | null;
      resolvedAt: string | null;
      status: string;
      targetId: string;
      targetType: string;
    }>;
  }>(withQuery("/admin/reports", query));
}

export async function listAdminGenres() {
  return apiFetch<{
    genres: Array<{
      description: string | null;
      id: string;
      isActive: boolean;
      name: string;
      parentGenre: { id: string; name: string; slug: string } | null;
      slug: string;
      sortOrder: number;
    }>;
  }>("/admin/genres");
}

export async function listAdminTags(query?: string) {
  return apiFetch<{
    tags: Array<{
      id: string;
      isBlocked: boolean;
      name: string;
      slug: string;
      usageCount: number;
    }>;
  }>(withQuery("/admin/tags", query));
}

export async function listAdminAuditLogs(query?: string) {
  return apiFetch<{
    logs: Array<{
      action: string;
      actor: { displayName: string; role: string; username: string } | null;
      createdAt: string;
      entityId: string | null;
      entityType: string | null;
      id: string;
      metadata: unknown;
    }>;
  }>(withQuery("/admin/audit-logs", query));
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

function withQuery(path: string, query?: string) {
  const normalized = query?.trim();

  if (!normalized) {
    return `${path}?limit=24`;
  }

  return `${path}?limit=24&query=${encodeURIComponent(normalized)}`;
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
