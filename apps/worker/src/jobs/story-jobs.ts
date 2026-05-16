import { Prisma, prisma } from "@app/database";
import type { Logger } from "@app/logger";
import { resolveDueChapterStatus } from "./chapter-release";
import { calculateFeedScoreBreakdown } from "./story-score";

interface ReleaseSummary {
  promotedToEarlyAccess: number;
  promotedToPublic: number;
  refreshedStories: number;
}

interface FeedScoreSummary {
  calculatedStories: number;
}

export interface WorkerCycleSummary extends ReleaseSummary, FeedScoreSummary {
  ranAt: string;
}

export async function runStoryMaintenanceCycle(logger: Logger): Promise<WorkerCycleSummary> {
  const now = new Date();

  const releaseSummary = await promoteDueChapters(now, logger);
  const feedSummary = await calculateFeedScores(now);

  logger.info(
    {
      promotedToEarlyAccess: releaseSummary.promotedToEarlyAccess,
      promotedToPublic: releaseSummary.promotedToPublic,
      refreshedStories: releaseSummary.refreshedStories,
      calculatedStories: feedSummary.calculatedStories,
      ranAt: now.toISOString(),
    },
    "Worker cycle completed",
  );

  return {
    ...releaseSummary,
    ...feedSummary,
    ranAt: now.toISOString(),
  };
}

async function promoteDueChapters(now: Date, logger: Logger): Promise<ReleaseSummary> {
  const dueChapters = await prisma.chapter.findMany({
    where: {
      story: {
        deletedAt: null,
      },
      OR: [
        {
          status: "scheduled",
          publicAt: { lte: now },
        },
        {
          status: "scheduled",
          earlyAccessAt: { lte: now },
        },
        {
          status: "early_access",
          publicAt: { lte: now },
        },
      ],
    },
    select: {
      id: true,
      storyId: true,
      title: true,
      status: true,
      earlyAccessAt: true,
      publicAt: true,
      publishedAt: true,
    },
    orderBy: [{ publicAt: "asc" }, { earlyAccessAt: "asc" }, { chapterNumber: "asc" }],
  });

  if (dueChapters.length === 0) {
    logger.info("No scheduled chapters were due in this cycle");
    return {
      promotedToEarlyAccess: 0,
      promotedToPublic: 0,
      refreshedStories: 0,
    };
  }

  let promotedToEarlyAccess = 0;
  let promotedToPublic = 0;
  const touchedStoryIds = new Set<string>();

  for (const chapter of dueChapters) {
    const nextStatus = resolveDueChapterStatus(chapter, now);
    if (!nextStatus || nextStatus === chapter.status) {
      continue;
    }

    await prisma.$transaction(async (tx) => {
      const updated = await tx.chapter.update({
        where: { id: chapter.id },
        data: {
          status: nextStatus,
          archivedAt: null,
          publishedAt: nextStatus === "public" ? (chapter.publishedAt ?? now) : chapter.publishedAt,
          publicAt: nextStatus === "public" ? (chapter.publicAt ?? now) : chapter.publicAt,
        },
      });

      await tx.auditLog.create({
        data: {
          action:
            nextStatus === "public" ? "chapter.released_public" : "chapter.released_early_access",
          actorUserId: null,
          entityId: updated.id,
          entityType: "chapter",
          metadata: {
            previousStatus: chapter.status,
            nextStatus,
            storyId: chapter.storyId,
            worker: "scheduled-release",
          },
        },
      });
    });

    touchedStoryIds.add(chapter.storyId);
    if (nextStatus === "public") {
      promotedToPublic += 1;
    } else {
      promotedToEarlyAccess += 1;
    }
  }

  for (const storyId of touchedStoryIds) {
    await refreshStoryCounters(storyId);
  }

  return {
    promotedToEarlyAccess,
    promotedToPublic,
    refreshedStories: touchedStoryIds.size,
  };
}

async function refreshStoryCounters(storyId: string) {
  const chapters = await prisma.chapter.findMany({
    where: { storyId },
    select: {
      status: true,
      wordCount: true,
      publicAt: true,
      earlyAccessAt: true,
    },
  });

  const publicChapters = chapters.filter((chapter) => chapter.status === "public");
  const visibleChapters = chapters.filter((chapter) =>
    ["public", "early_access"].includes(chapter.status),
  );

  await prisma.story.update({
    where: { id: storyId },
    data: {
      totalChapters: chapters.length,
      publicChapters: publicChapters.length,
      totalWords: chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0),
      lastChapterPublicAt:
        publicChapters
          .map((chapter) => chapter.publicAt)
          .filter((value): value is Date => Boolean(value))
          .sort((left, right) => right.getTime() - left.getTime())[0] ?? null,
      lastChapterAnyVisibleAt:
        visibleChapters
          .map((chapter) => chapter.publicAt ?? chapter.earlyAccessAt)
          .filter((value): value is Date => Boolean(value))
          .sort((left, right) => right.getTime() - left.getTime())[0] ?? null,
    },
  });
}

async function calculateFeedScores(now: Date): Promise<FeedScoreSummary> {
  const stories = await prisma.story.findMany({
    where: { publicationStatus: "published", deletedAt: null },
    include: {
      metricDaily: true,
    },
  });

  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  for (const story of stories) {
    const breakdown = calculateFeedScoreBreakdown(story, now, thirtyDaysAgo);

    await prisma.storyFeedScore.upsert({
      where: { storyId: story.id },
      update: {
        recencyScore: decimal(breakdown.recencyScore),
        engagementScore: decimal(breakdown.engagementScore),
        completionScore: decimal(breakdown.completionScore),
        subscriberConversionScore: decimal(breakdown.subscriberConversionScore),
        authorConsistencyScore: decimal(breakdown.authorConsistencyScore),
        genreMatchBaseScore: decimal(breakdown.genreMatchBaseScore),
        finalScore: decimal(breakdown.finalScore),
        calculatedAt: now,
      },
      create: {
        storyId: story.id,
        recencyScore: decimal(breakdown.recencyScore),
        engagementScore: decimal(breakdown.engagementScore),
        completionScore: decimal(breakdown.completionScore),
        subscriberConversionScore: decimal(breakdown.subscriberConversionScore),
        authorConsistencyScore: decimal(breakdown.authorConsistencyScore),
        genreMatchBaseScore: decimal(breakdown.genreMatchBaseScore),
        finalScore: decimal(breakdown.finalScore),
        calculatedAt: now,
      },
    });
  }

  return { calculatedStories: stories.length };
}
function decimal(value: number) {
  return new Prisma.Decimal(value);
}
