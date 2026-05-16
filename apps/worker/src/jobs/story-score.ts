interface FeedMetricInput {
  authorPassConversions: number;
  chapterCompletions: number;
  follows: number;
  libraryAdds: number;
  metricDate: Date;
  views: number;
}

export interface FeedScoreStoryInput {
  lastChapterPublicAt: Date | null;
  metricDaily: FeedMetricInput[];
  totalChapters: number;
}

export interface FeedScoreBreakdown {
  authorConsistencyScore: number;
  completionScore: number;
  engagementScore: number;
  finalScore: number;
  genreMatchBaseScore: number;
  recencyScore: number;
  subscriberConversionScore: number;
}

export function calculateFeedScoreBreakdown(
  story: FeedScoreStoryInput,
  now: Date,
  thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
): FeedScoreBreakdown {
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

  return {
    authorConsistencyScore,
    completionScore,
    engagementScore,
    finalScore,
    genreMatchBaseScore,
    recencyScore,
    subscriberConversionScore,
  };
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}
