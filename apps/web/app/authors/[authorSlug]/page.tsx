import { getCurrentUserFromHeaders } from "@app/auth";
import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { ReaderFollowToggle } from "@/components/reader-follow-toggle";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAuthorBySlug, getStoriesByAuthor } from "@/lib/public-content";
import { getReaderApiBaseUrl, getReaderAuthorState } from "@/lib/reader-api";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ authorSlug: string }>;
}): Promise<Metadata> {
  const { authorSlug } = await params;
  const author = getAuthorBySlug(authorSlug);

  if (!author) {
    return { title: "Author not found" };
  }

  return {
    title: `${author.name} author profile`,
    description: author.bio,
    alternates: {
      canonical: absoluteUrl(`/authors/${author.slug}`),
    },
    openGraph: {
      title: `${author.name} on NovelHive`,
      description: author.bio,
      url: absoluteUrl(`/authors/${author.slug}`),
    },
  };
}

export default async function AuthorPage({ params }: { params: Promise<{ authorSlug: string }> }) {
  const { authorSlug } = await params;
  const author = getAuthorBySlug(authorSlug);
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!author) {
    notFound();
  }

  const stories = getStoriesByAuthor(authorSlug);
  const readerState = await getReaderAuthorState(authorSlug, Boolean(currentUser));

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection>
        <div className="space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Author profile
          </p>
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-4">
              <h1 className="font-display text-5xl font-semibold tracking-[-0.06em] text-ink">
                {author.name}
              </h1>
              <p className="text-lg text-muted">{author.tagline}</p>
              <ReaderFollowToggle
                apiBaseUrl={getReaderApiBaseUrl()}
                authenticated={Boolean(currentUser)}
                authorSlug={author.slug}
                initiallyFollowed={readerState.authorFollowed}
                kind="author"
              />
            </div>
            <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
              {author.bio}
            </div>
          </div>
        </div>
      </PageSection>
      <PageSection eyebrow="Published worlds" title="Public stories from this author">
        <div className="grid gap-6 lg:grid-cols-2">
          {stories.map((story) => (
            <StoryCard
              key={story.slug}
              authorName={story.authorName}
              chapterCount={story.chapterCount}
              description={story.description}
              href={`/stories/${story.authorSlug}/${story.slug}`}
              statusLabel={story.statusLabel}
              tags={story.tags.map((tag) => ({ label: tag.label }))}
              title={story.title}
              updatedLabel={story.updatedLabel}
            />
          ))}
        </div>
      </PageSection>
      <SiteFooter />
    </main>
  );
}
