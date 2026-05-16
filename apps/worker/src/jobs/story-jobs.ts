import { Prisma, prisma } from "@app/database";
import type { Logger } from "@app/logger";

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

function resolveDueChapterStatus(
  chapter: {
    status: string;
    earlyAccessAt: Date | null;
    publicAt: Date | null;
  },
  now: Date,
) {
  if (chapter.publicAt && chapter.publicAt <= now) {
    return "public";
  }

  if (chapter.status === "scheduled" && chapter.earlyAccessAt && chapter.earlyAccessAt <= now) {
    return "early_access";
  }

  return null;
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
    const recentMetrics = story.metricDaily.filter(
      (metric) => new Date(metric.metricDate) >= thirtyDaysAgo,
    );

    const lastChapterAgeDays = story.lastChapterPublicAt
      ? (now.getTime() - story.lastChapterPublicAt.getTime()) / (24 * 60 * 60 * 1000)
      : Number.POSITIVE_INFINITY;
    const recencyScore = clamp01(1 - lastChapterAgeDays / 30);

    const totalViews = recentMetrics.reduce((sum, metric) => sum + metric.views, 0);
    const totalLibraryAdds = recentMetrics.reduce((sum, metric) => sum + metric.libraryAdds, 0);
    const totalFollows = recentMetrics.reduce((sum, metric) => sum + metric.follows, 0);
    const totalCompletions = recentMetrics.reduce(
      (sum, metric) => sum + metric.chapterCompletions,
      0,
    );
    const totalConversions = recentMetrics.reduce(
      (sum, metric) => sum + metric.authorPassConversions,
      0,
    );

    const engagementScore = clamp01(
      (totalViews + totalLibraryAdds * 10 + totalFollows * 50) / 10_000,
    );
    const completionScore = clamp01(
      story.totalChapters > 0 ? totalCompletions / story.totalChapters : 0,
    );
    const subscriberConversionScore = clamp01(totalConversions / 100);
    const authorConsistencyScore = clamp01(recentMetrics.length / 30);
    const genreMatchBaseScore = 0.5;

    const finalScore =
      recencyScore * 15 +
      engagementScore * 30 +
      completionScore * 15 +
      subscriberConversionScore * 10 +
      authorConsistencyScore * 15 +
      genreMatchBaseScore * 15;

    await prisma.storyFeedScore.upsert({
      where: { storyId: story.id },
      update: {
        recencyScore: decimal(recencyScore),
        engagementScore: decimal(engagementScore),
        completionScore: decimal(completionScore),
        subscriberConversionScore: decimal(subscriberConversionScore),
        authorConsistencyScore: decimal(authorConsistencyScore),
        genreMatchBaseScore: decimal(genreMatchBaseScore),
        finalScore: decimal(finalScore),
        calculatedAt: now,
      },
      create: {
        storyId: story.id,
        recencyScore: decimal(recencyScore),
        engagementScore: decimal(engagementScore),
        completionScore: decimal(completionScore),
        subscriberConversionScore: decimal(subscriberConversionScore),
        authorConsistencyScore: decimal(authorConsistencyScore),
        genreMatchBaseScore: decimal(genreMatchBaseScore),
        finalScore: decimal(finalScore),
        calculatedAt: now,
      },
    });
  }

  return { calculatedStories: stories.length };
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function decimal(value: number) {
  return new Prisma.Decimal(value);
}
