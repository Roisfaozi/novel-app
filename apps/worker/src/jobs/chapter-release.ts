export function resolveDueChapterStatus(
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
