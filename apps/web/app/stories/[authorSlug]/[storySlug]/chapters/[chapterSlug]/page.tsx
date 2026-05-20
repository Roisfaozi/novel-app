import { getCurrentUserFromHeaders } from "@app/auth";
import { LockedChapter } from "@app/ui";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { ReadingProgressTracker } from "@/components/reading-progress-tracker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublicChapterBySlug } from "@/lib/public-api";
import { getReaderApiBaseUrl } from "@/lib/reader-api";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ authorSlug: string; storySlug: string; chapterSlug: string }>;
}): Promise<Metadata> {
  const { authorSlug, storySlug, chapterSlug } = await params;
  const result = await getPublicChapterBySlug(authorSlug, storySlug, chapterSlug).catch(() => null);

  if (!result) {
    return { title: "Chapter not found" };
  }

  const { chapter } = result;

  return {
    title: `${chapter.title} — ${chapter.story.title}`,
    description: chapter.summary ?? chapter.title,
    alternates: {
      canonical: absoluteUrl(
        `/stories/${chapter.story.author.slug}/${chapter.story.slug}/chapters/${chapter.slug}`,
      ),
    },
    openGraph: {
      title: `${chapter.title} — ${chapter.story.title}`,
      description: chapter.summary ?? chapter.title,
      url: absoluteUrl(
        `/stories/${chapter.story.author.slug}/${chapter.story.slug}/chapters/${chapter.slug}`,
      ),
    },
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ authorSlug: string; storySlug: string; chapterSlug: string }>;
}) {
  const { authorSlug, storySlug, chapterSlug } = await params;
  const result = await getPublicChapterBySlug(authorSlug, storySlug, chapterSlug).catch(() => null);
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!result) {
    notFound();
  }

  const { chapter, access } = result;
  const isLocked = !access.allowed;

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection>
        <div className="mx-auto max-w-3xl space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            {chapter.story.title} · Chapter {chapter.chapterNumber}
          </p>
          <h1 className="font-display text-5xl font-semibold tracking-[-0.06em] text-ink">
            {chapter.title}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted">
            <span>{chapter.readingTimeMinutes} min read</span>
            <span>
              {chapter.status === "early_access"
                ? "Early access"
                : chapter.publicAt
                  ? new Date(chapter.publicAt).toLocaleDateString()
                  : "Public now"}
            </span>
            <span>{isLocked ? "Locked chapter" : "Public chapter"}</span>
          </div>
          <p className="text-lg leading-8 text-body">{chapter.summary ?? chapter.title}</p>
        </div>
      </PageSection>

      <PageSection>
        <div className="mx-auto max-w-3xl">
          {isLocked ? (
            <LockedChapter
              message={
                chapter.summary || "This early-access chapter is visible only to eligible readers."
              }
            />
          ) : (
            <article
              className="chapter-prose max-w-none text-lg leading-8 text-body"
              /* biome-ignore lint/security/noDangerouslySetInnerHtml: chapter HTML is sanitized server-side before persistence. */
              dangerouslySetInnerHTML={{ __html: chapter.contentHtml ?? "" }}
            />
          )}
        </div>
      </PageSection>

      {!isLocked ? (
        <PageSection>
          <div className="mx-auto max-w-3xl">
            <ReadingProgressTracker
              apiBaseUrl={getReaderApiBaseUrl()}
              authenticated={Boolean(currentUser)}
              authorSlug={authorSlug}
              chapterSlug={chapterSlug}
              storySlug={storySlug}
            />
          </div>
        </PageSection>
      ) : null}

      <SiteFooter />
    </main>
  );
}
