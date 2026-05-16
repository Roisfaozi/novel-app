export type ChapterAccessReason =
  | "admin"
  | "author_owner"
  | "blocked"
  | "not_authenticated"
  | "not_released"
  | "not_subscribed"
  | "public"
  | "subscriber";

export type ChapterAccessDecision = {
  allowed: boolean;
  reason: ChapterAccessReason;
};

export type ChapterAccessViewerRole = "admin" | "author" | "moderator" | "reader" | null;

export function evaluateChapterAccessRules(input: {
  chapterStatus: string;
  earlyAccessAt: Date | null;
  authorUserId: string;
  now: Date;
  viewerHasActiveAuthorAccess: boolean;
  viewerRole: ChapterAccessViewerRole;
  viewerUserId?: string;
}): ChapterAccessDecision {
  if (input.chapterStatus === "blocked" || input.chapterStatus === "archived") {
    return { allowed: false, reason: "blocked" };
  }

  if (input.chapterStatus === "public") {
    return { allowed: true, reason: "public" };
  }

  if (!input.viewerUserId) {
    return {
      allowed: false,
      reason: input.chapterStatus === "early_access" ? "not_authenticated" : "not_released",
    };
  }

  if (input.viewerRole === "admin" || input.viewerRole === "moderator") {
    return { allowed: true, reason: "admin" };
  }

  if (input.authorUserId === input.viewerUserId) {
    return { allowed: true, reason: "author_owner" };
  }

  const isEarlyAccessVisible =
    input.chapterStatus === "early_access" &&
    input.earlyAccessAt &&
    input.earlyAccessAt <= input.now;

  if (!isEarlyAccessVisible) {
    return { allowed: false, reason: "not_released" };
  }

  if (input.viewerHasActiveAuthorAccess) {
    return { allowed: true, reason: "subscriber" };
  }

  return { allowed: false, reason: "not_subscribed" };
}
