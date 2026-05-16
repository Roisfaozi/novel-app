import assert from "node:assert/strict";
import test from "node:test";
import { evaluateChapterAccessRules } from "../src/story/chapter-access.ts";

test("chapter access denies blocked and archived chapters", async () => {
  const blocked = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "blocked",
    earlyAccessAt: null,
    now: new Date(),
    viewerHasActiveAuthorAccess: false,
    viewerRole: "reader",
    viewerUserId: "reader-1",
  });

  const archived = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "archived",
    earlyAccessAt: null,
    now: new Date(),
    viewerHasActiveAuthorAccess: false,
    viewerRole: "reader",
    viewerUserId: "reader-1",
  });

  assert.deepEqual(blocked, { allowed: false, reason: "blocked" });
  assert.deepEqual(archived, { allowed: false, reason: "blocked" });
});

test("chapter access allows public, admin, moderator, and author-owner access", async () => {
  const now = new Date();

  const publicAccess = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "public",
    earlyAccessAt: null,
    now,
    viewerHasActiveAuthorAccess: false,
    viewerRole: null,
  });

  const adminAccess = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "scheduled",
    earlyAccessAt: new Date(now.getTime() + 60_000),
    now,
    viewerHasActiveAuthorAccess: false,
    viewerRole: "admin",
    viewerUserId: "admin-user-id",
  });

  const moderatorAccess = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "scheduled",
    earlyAccessAt: new Date(now.getTime() + 60_000),
    now,
    viewerHasActiveAuthorAccess: false,
    viewerRole: "moderator",
    viewerUserId: "mod-user-id",
  });

  const ownerAccess = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "early_access",
    earlyAccessAt: now,
    now,
    viewerHasActiveAuthorAccess: false,
    viewerRole: "author",
    viewerUserId: "author-user-id",
  });

  assert.deepEqual(publicAccess, { allowed: true, reason: "public" });
  assert.deepEqual(adminAccess, { allowed: true, reason: "admin" });
  assert.deepEqual(moderatorAccess, { allowed: true, reason: "admin" });
  assert.deepEqual(ownerAccess, { allowed: true, reason: "author_owner" });
});

test("chapter access enforces authentication, release windows, and subscriber grants", async () => {
  const now = new Date();

  const anonymous = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "early_access",
    earlyAccessAt: now,
    now,
    viewerHasActiveAuthorAccess: false,
    viewerRole: null,
  });

  const unreleased = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "scheduled",
    earlyAccessAt: new Date(now.getTime() + 60_000),
    now,
    viewerHasActiveAuthorAccess: false,
    viewerRole: "reader",
    viewerUserId: "reader-1",
  });

  const subscribed = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "early_access",
    earlyAccessAt: now,
    now,
    viewerHasActiveAuthorAccess: true,
    viewerRole: "reader",
    viewerUserId: "subscribed-reader",
  });

  const unsubscribed = evaluateChapterAccessRules({
    authorUserId: "author-user-id",
    chapterStatus: "early_access",
    earlyAccessAt: now,
    now,
    viewerHasActiveAuthorAccess: false,
    viewerRole: "reader",
    viewerUserId: "reader-2",
  });

  assert.deepEqual(anonymous, { allowed: false, reason: "not_authenticated" });
  assert.deepEqual(unreleased, { allowed: false, reason: "not_released" });
  assert.deepEqual(subscribed, { allowed: true, reason: "subscriber" });
  assert.deepEqual(unsubscribed, { allowed: false, reason: "not_subscribed" });
});
