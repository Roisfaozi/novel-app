import { expect, test } from "@playwright/test";
import {
  ADMIN_ACCOUNT,
  AUTHOR_ACCOUNT,
  READER_ACCOUNT,
  STORY_FIXTURE,
  createAnonymousApiContext,
  createAuthedApiContext,
  createAuthorProfile,
  createFixtureStory,
  createLockedScheduledChapter,
  createPublicChapter,
  elevateUserRole,
  fetchJson,
  getReaderStateCounts,
  getUserIdByEmail,
  loginThroughUi,
  logoutThroughUi,
  promoteStoryToPublished,
  registerThroughUi,
  resetE2eState,
  runWorkerCycle,
  setChapterPublicAtToPast,
} from "./helpers";

test.describe("Core reader, author, admin, and worker flows", () => {
  test.describe.configure({ mode: "serial" });
  test.setTimeout(120_000);

  test.beforeAll(async () => {
    await resetE2eState();
  });

  test.afterAll(async () => {
    await resetE2eState();
  });

  test("supports author publishing, reader progress, admin grants, and worker promotion", async ({
    browser,
  }) => {
    const authorPage = await browser.newPage();

    await registerThroughUi(authorPage, AUTHOR_ACCOUNT);
    await expect(authorPage).toHaveURL("/dashboard");
    await createAuthorProfile(authorPage);
    const storyId = await createFixtureStory(authorPage);
    const publicChapterId = await createPublicChapter(authorPage);
    const lockedChapterId = await createLockedScheduledChapter(authorPage);
    await promoteStoryToPublished();
    await runWorkerCycle();

    const readerPage = await browser.newPage();

    await registerThroughUi(readerPage, READER_ACCOUNT);
    await expect(readerPage).toHaveURL("/dashboard");
    await logoutThroughUi(readerPage);
    await loginThroughUi(readerPage, READER_ACCOUNT);
    await expect(readerPage).toHaveURL("/dashboard");

    await readerPage.goto(`/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}`);
    await readerPage.getByRole("button", { name: "Save to library" }).click();
    await expect(readerPage.getByRole("button", { name: "Remove from library" })).toBeVisible();
    await readerPage.getByRole("button", { name: "Follow story" }).click();
    await expect(readerPage.getByRole("button", { name: "Following story" })).toBeVisible();

    await readerPage.goto(`/authors/${STORY_FIXTURE.authorSlug}`);
    await readerPage.getByRole("button", { name: "Follow author" }).click();
    await expect(readerPage.getByRole("button", { name: "Following author" })).toBeVisible();

    await readerPage.goto(`/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}`);
    await readerPage.getByRole("link", { name: "Start reading" }).click();
    await expect(readerPage).toHaveURL(
      `/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}/chapters/${STORY_FIXTURE.publicChapterSlug}`,
    );
    await readerPage.getByRole("button", { name: "Mark chapter complete" }).click();
    await expect(readerPage.getByRole("button", { name: "Completed" })).toBeVisible();

    await readerPage.goto(`/continue-reading`);
    await expect(
      readerPage.getByRole("link", { name: /Revisit chapter|Resume chapter/ }),
    ).toBeVisible();
    await expect(readerPage.getByText(STORY_FIXTURE.storyTitle)).toBeVisible();

    await readerPage.goto(`/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}`);
    await expect(
      readerPage.getByText(`Continue from chapter 1: ${STORY_FIXTURE.publicChapterTitle}`),
    ).toBeVisible();

    const readerApi = await createAuthedApiContext(readerPage);
    const duplicateLibraryAdd = await fetchJson(
      readerApi,
      `/reader/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}/library`,
      { method: "POST" },
    );
    expect(
      duplicateLibraryAdd.response.ok(),
      `duplicate library add failed with ${duplicateLibraryAdd.response.status()} ${JSON.stringify(duplicateLibraryAdd.body)}`,
    ).toBeTruthy();

    const duplicateStoryFollow = await fetchJson(
      readerApi,
      `/reader/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}/follow`,
      { method: "POST" },
    );
    expect(
      duplicateStoryFollow.response.ok(),
      `duplicate story follow failed with ${duplicateStoryFollow.response.status()} ${JSON.stringify(duplicateStoryFollow.body)}`,
    ).toBeTruthy();

    const duplicateAuthorFollow = await fetchJson(
      readerApi,
      `/reader/authors/${STORY_FIXTURE.authorSlug}/follow`,
      { method: "POST" },
    );
    expect(
      duplicateAuthorFollow.response.ok(),
      `duplicate author follow failed with ${duplicateAuthorFollow.response.status()} ${JSON.stringify(duplicateAuthorFollow.body)}`,
    ).toBeTruthy();

    const readerUserId = await getUserIdByEmail(READER_ACCOUNT.email);
    expect(readerUserId).toBeTruthy();

    const stateCounts = await getReaderStateCounts(readerUserId ?? "");
    expect(stateCounts).toEqual({
      authorFollows: 1,
      libraryItems: 1,
      progressEntries: 1,
      storyFollows: 1,
    });

    const lockedBeforeGrant = await fetchJson(
      readerApi,
      `/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}/chapters/${STORY_FIXTURE.lockedChapterSlug}`,
    );
    expect(lockedBeforeGrant.response.ok()).toBeTruthy();
    expect((lockedBeforeGrant.body as { access: { allowed: boolean } }).access.allowed).toBe(false);
    expect(
      (lockedBeforeGrant.body as { chapter: { contentHtml: string | null } }).chapter.contentHtml,
    ).toBeNull();

    await readerPage.goto("/library");
    await expect(readerPage.getByText(STORY_FIXTURE.storyTitle)).toBeVisible();
    await readerPage.getByRole("button", { name: "Remove from library" }).click();
    await expect(readerPage.getByText("No saved stories yet.")).toBeVisible();

    const adminPage = await browser.newPage();

    await registerThroughUi(adminPage, ADMIN_ACCOUNT);
    await expect(adminPage).toHaveURL("/dashboard");
    await elevateUserRole(ADMIN_ACCOUNT.email, "admin");
    await adminPage.goto("/admin");
    await expect(adminPage.getByText("Admin overview")).toBeVisible();

    const adminApi = await createAuthedApiContext(adminPage);
    const grantResult = await fetchJson(adminApi, "/admin/monetization/grants", {
      method: "POST",
      data: {
        authorSlug: STORY_FIXTURE.authorSlug,
        readerUserId,
        reason: "admin_test",
      },
    });
    expect(grantResult.response.ok()).toBeTruthy();

    const lockedAfterGrant = await fetchJson(
      readerApi,
      `/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}/chapters/${STORY_FIXTURE.lockedChapterSlug}`,
    );
    expect(lockedAfterGrant.response.ok()).toBeTruthy();
    expect((lockedAfterGrant.body as { access: { allowed: boolean } }).access.allowed).toBe(true);
    expect(
      (
        lockedAfterGrant.body as { chapter: { contentHtml: string | null } }
      ).chapter.contentHtml,
    ).toContain("river god named its price");

    await setChapterPublicAtToPast(lockedChapterId);
    await runWorkerCycle();

    const anonymousApi = await createAnonymousApiContext();
    const publicAfterWorker = await fetchJson(
      anonymousApi,
      `/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}/chapters/${STORY_FIXTURE.lockedChapterSlug}`,
    );
    expect(publicAfterWorker.response.ok()).toBeTruthy();
    expect(
      (
        publicAfterWorker.body as { chapter: { status: string; contentHtml: string | null } }
      ).chapter.status,
    ).toBe("public");
    expect(
      (
        publicAfterWorker.body as { chapter: { contentHtml: string | null } }
      ).chapter.contentHtml,
    ).toContain("river god named its price");

    await adminPage.goto("/admin/moderation?query=Gate");
    const publicChapterCard = adminPage.locator("article").filter({
      hasText: `Chapter 1: ${STORY_FIXTURE.publicChapterTitle}`,
    });
    await publicChapterCard.locator('select[name="status"]').selectOption("blocked");
    await Promise.all([
      adminPage.waitForResponse(
        (response) =>
          response.request().method() === "PATCH" &&
          response.url().includes(`/admin/chapters/${publicChapterId}/status`) &&
          response.status() === 200,
      ),
      publicChapterCard.getByRole("button", { name: "Save chapter" }).click(),
    ]);

    const blockedChapter = await fetchJson(
      anonymousApi,
      `/stories/${STORY_FIXTURE.authorSlug}/${STORY_FIXTURE.storySlug}/chapters/${STORY_FIXTURE.publicChapterSlug}`,
    );
    expect(blockedChapter.response.status()).toBe(404);

    await Promise.all([readerApi.dispose(), adminApi.dispose(), anonymousApi.dispose()]);
    await Promise.all([authorPage.close(), readerPage.close(), adminPage.close()]);

    expect(storyId).toBeTruthy();
    expect(publicChapterId).toBeTruthy();
    expect(lockedChapterId).toBeTruthy();
  });
});
