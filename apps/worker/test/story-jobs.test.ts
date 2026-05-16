import assert from "node:assert/strict";
import test from "node:test";
import { resolveDueChapterStatus } from "../src/jobs/chapter-release.ts";
import { calculateFeedScoreBreakdown } from "../src/jobs/story-score.ts";

test("resolveDueChapterStatus prefers public release when publicAt is due", () => {
  const now = new Date("2026-05-17T12:00:00.000Z");

  assert.equal(
    resolveDueChapterStatus(
      {
        earlyAccessAt: new Date("2026-05-16T12:00:00.000Z"),
        publicAt: new Date("2026-05-17T11:59:00.000Z"),
        status: "scheduled",
      },
      now,
    ),
    "public",
  );

  assert.equal(
    resolveDueChapterStatus(
      {
        earlyAccessAt: new Date("2026-05-17T11:30:00.000Z"),
        publicAt: new Date("2026-05-18T12:00:00.000Z"),
        status: "scheduled",
      },
      now,
    ),
    "early_access",
  );

  assert.equal(
    resolveDueChapterStatus(
      {
        earlyAccessAt: null,
        publicAt: new Date("2026-05-18T12:00:00.000Z"),
        status: "scheduled",
      },
      now,
    ),
    null,
  );
});

test("calculateFeedScoreBreakdown clamps and combines scoring inputs deterministically", () => {
  const now = new Date("2026-05-17T12:00:00.000Z");
  const breakdown = calculateFeedScoreBreakdown(
    {
      lastChapterPublicAt: new Date("2026-05-12T12:00:00.000Z"),
      metricDaily: [
        {
          authorPassConversions: 4,
          chapterCompletions: 6,
          follows: 10,
          libraryAdds: 25,
          metricDate: new Date("2026-05-16T12:00:00.000Z"),
          views: 400,
        },
        {
          authorPassConversions: 2,
          chapterCompletions: 2,
          follows: 5,
          libraryAdds: 10,
          metricDate: new Date("2026-04-20T12:00:00.000Z"),
          views: 100,
        },
      ],
      totalChapters: 4,
    },
    now,
  );

  assert.equal(Number(breakdown.recencyScore.toFixed(4)), Number((5 / 6).toFixed(4)));
  assert.equal(breakdown.engagementScore, 0.16);
  assert.equal(breakdown.completionScore, 1);
  assert.equal(breakdown.subscriberConversionScore, 0.06);
  assert.equal(Number(breakdown.authorConsistencyScore.toFixed(4)), Number((2 / 30).toFixed(4)));
  assert.equal(breakdown.genreMatchBaseScore, 0.5);
  assert.equal(Number(breakdown.finalScore.toFixed(2)), 41.4);
});
