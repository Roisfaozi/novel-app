import { LockedChapter } from "@app/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getChapterBySlug } from "@/lib/public-content";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ authorSlug: string; storySlug: string; chapterSlug: string }>;
}): Promise<Metadata> {
  const { authorSlug, storySlug, chapterSlug } = await params;
  const result = getChapterBySlug(authorSlug, storySlug, chapterSlug);

  if (!result) {
    return { title: "Chapter not found" };
  }

  const { story, chapter } = result;

  return {
    title: `${chapter.title} — ${story.title}`,
    description: chapter.isLocked ? chapter.summary : chapter.summary,
    alternates: {
      canonical: absoluteUrl(`/stories/${story.authorSlug}/${story.slug}/chapters/${chapter.slug}`),
    },
    openGraph: {
      title: `${chapter.title} — ${story.title}`,
      description: chapter.summary,
      url: absoluteUrl(`/stories/${story.authorSlug}/${story.slug}/chapters/${chapter.slug}`),
    },
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ authorSlug: string; storySlug: string; chapterSlug: string }>;
}) {
  const { authorSlug, storySlug, chapterSlug } = await params;
  const result = getChapterBySlug(authorSlug, storySlug, chapterSlug);

  if (!result) {
    notFound();
  }

  const { story, chapter } = result;

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection>
        <div className="mx-auto max-w-3xl space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            {story.title} · Chapter {chapter.chapterNumber}
          </p>
          <h1 className="font-display text-5xl font-semibold tracking-[-0.06em] text-ink">
            {chapter.title}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted">
            <span>{chapter.estimatedReadingTime}</span>
            <span>{chapter.publishedLabel}</span>
            <span>{chapter.isLocked ? "Locked chapter" : "Public chapter"}</span>
          </div>
          <p className="text-lg leading-8 text-body">{chapter.summary}</p>
        </div>
      </PageSection>

      <PageSection>
        <div className="mx-auto max-w-3xl">
          {chapter.isLocked ? (
            <LockedChapter
              message={
                chapter.excerpt || "This early-access chapter is visible only to eligible readers."
              }
            />
          ) : (
            <article className="chapter-prose max-w-none text-lg leading-8 text-body">
              {chapter.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          )}
        </div>
      </PageSection>

      <SiteFooter />
    </main>
  );
}
