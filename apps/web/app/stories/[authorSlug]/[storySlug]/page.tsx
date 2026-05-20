import { getCurrentUserFromHeaders } from "@app/auth";
import { Badge, Button } from "@app/ui";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { ReaderFollowToggle } from "@/components/reader-follow-toggle";
import { ReaderLibraryToggle } from "@/components/reader-library-toggle";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublicStoryBySlug } from "@/lib/public-api";
import { getReaderApiBaseUrl, getReaderStoryState } from "@/lib/reader-api";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ authorSlug: string; storySlug: string }>;
}): Promise<Metadata> {
  const { authorSlug, storySlug } = await params;
  const story = await getPublicStoryBySlug(authorSlug, storySlug).catch(() => null);

  if (!story) {
    return { title: "Story not found" };
  }

  return {
    title: story.title,
    description: story.description,
    alternates: {
      canonical: absoluteUrl(`/stories/${authorSlug}/${storySlug}`),
    },
    openGraph: {
      title: story.title,
      description: story.description,
      url: absoluteUrl(`/stories/${authorSlug}/${storySlug}`),
    },
  };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ authorSlug: string; storySlug: string }>;
}) {
  const { authorSlug, storySlug } = await params;
  const story = await getPublicStoryBySlug(authorSlug, storySlug).catch(() => null);
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!story) {
    notFound();
  }

  const readerState = await getReaderStoryState(authorSlug, storySlug, Boolean(currentUser));

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection>
        <div className="grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <div className="rounded-xl bg-gradient-to-br from-[#f8f9fa] via-[#f5f5f5] to-[#e5e7eb] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
            <div className="rounded-xl border border-white/80 bg-white/80 p-8 backdrop-blur">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
                {story.primaryGenre?.name ?? "Uncategorized"}
              </p>
              <h1 className="mt-4 font-display text-5xl font-semibold tracking-[-0.06em] text-ink">
                {story.title}
              </h1>
              <p className="mt-4 text-lg leading-8 text-muted">{story.description}</p>
            </div>
          </div>
          <div className="space-y-7">
            <div className="flex flex-wrap gap-3">
              <Badge className="rounded-full bg-surface-card px-4 py-1 text-sm text-ink">
                {story.storyStatus}
              </Badge>
              <Badge className="rounded-full bg-surface-card px-4 py-1 text-sm text-ink">
                Updated {new Date(story.updatedAt).toLocaleDateString()}
              </Badge>
            </div>
            <div className="space-y-4">
              <p className="text-lg text-muted">
                by{" "}
                <a href={`/authors/${story.author.slug}`} className="font-medium text-ink">
                  {story.author.penName}
                </a>
              </p>
              <p className="max-w-3xl text-lg leading-8 text-body">{story.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(story.storyTags ?? []).map((tag) => (
                <a
                  key={tag.tag.slug}
                  href={`/tags/${tag.tag.slug}`}
                  className="rounded-full bg-surface-card px-4 py-2 text-sm font-medium text-ink"
                >
                  {tag.tag.name}
                </a>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <a
                  href={`/stories/${story.author.slug}/${story.slug}/chapters/${story.chapters[0]?.slug}`}
                >
                  Start reading
                </a>
              </Button>
              <ReaderLibraryToggle
                apiBaseUrl={getReaderApiBaseUrl()}
                authenticated={Boolean(currentUser)}
                authorSlug={story.author.slug}
                initiallySaved={readerState.inLibrary}
                storySlug={story.slug}
              />
              <ReaderFollowToggle
                apiBaseUrl={getReaderApiBaseUrl()}
                authenticated={Boolean(currentUser)}
                authorSlug={story.author.slug}
                initiallyFollowed={readerState.storyFollowed}
                kind="story"
                storySlug={story.slug}
              />
            </div>
            {readerState.latestProgress ? (
              <p className="text-sm text-muted">
                Continue from chapter {readerState.latestProgress.chapterNumber}:{" "}
                {readerState.latestProgress.chapterTitle}
              </p>
            ) : null}
          </div>
        </div>
      </PageSection>

      <PageSection eyebrow="Chapter list" title={`${story.totalChapters} chapters and counting`}>
        <div className="space-y-4">
          {story.chapters.map((chapter) => (
            <a
              key={chapter.slug}
              href={`/stories/${story.author.slug}/${story.slug}/chapters/${chapter.slug}`}
              className="flex flex-col gap-4 rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] transition-colors hover:bg-surface-soft md:flex-row md:items-center md:justify-between"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
                    Chapter {chapter.chapterNumber}
                  </span>
                  <Badge className="rounded-full bg-surface-card px-3 py-1 text-xs text-ink">
                    {chapter.status === "early_access" ? "Locked" : "Public"}
                  </Badge>
                </div>
                <p className="text-xl font-semibold text-ink">{chapter.title}</p>
                <p className="text-sm leading-6 text-muted">
                  {chapter.summary ?? "No summary yet."}
                </p>
              </div>
              <div className="text-sm text-muted">
                <p>{chapter.readingTimeMinutes} min read</p>
                <p>
                  {chapter.status === "early_access"
                    ? "Early access"
                    : chapter.publicAt
                      ? new Date(chapter.publicAt).toLocaleDateString()
                      : "Public now"}
                </p>
              </div>
            </a>
          ))}
        </div>
      </PageSection>

      <SiteFooter />
    </main>
  );
}
