import { getCurrentUserFromHeaders } from "@app/auth";
import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { ReaderFollowToggle } from "@/components/reader-follow-toggle";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublicAuthorBySlug } from "@/lib/public-api";
import { getReaderApiBaseUrl, getReaderAuthorState } from "@/lib/reader-api";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ authorSlug: string }>;
}): Promise<Metadata> {
  const { authorSlug } = await params;
  const author = await getPublicAuthorBySlug(authorSlug).catch(() => null);

  if (!author) {
    return { title: "Author not found" };
  }

  return {
    title: `${author.penName} author profile`,
    description: author.bio || author.userProfile?.bio || `${author.penName} on NovelHive`,
    alternates: {
      canonical: absoluteUrl(`/authors/${author.slug}`),
    },
    openGraph: {
      title: `${author.penName} on NovelHive`,
      description: author.bio || author.userProfile?.bio || `${author.penName} on NovelHive`,
      url: absoluteUrl(`/authors/${author.slug}`),
    },
  };
}

export default async function AuthorPage({ params }: { params: Promise<{ authorSlug: string }> }) {
  const { authorSlug } = await params;
  const author = await getPublicAuthorBySlug(authorSlug).catch(() => null);
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!author) {
    notFound();
  }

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
                {author.penName}
              </h1>
              <p className="text-lg text-muted">
                {author.userProfile?.displayName || "Serialized fiction author"}
              </p>
              <ReaderFollowToggle
                apiBaseUrl={getReaderApiBaseUrl()}
                authenticated={Boolean(currentUser)}
                authorSlug={author.slug}
                initiallyFollowed={readerState.authorFollowed}
                kind="author"
              />
            </div>
            <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
              {author.bio ||
                author.userProfile?.bio ||
                "This author has not added a public bio yet."}
            </div>
          </div>
        </div>
      </PageSection>
      <PageSection eyebrow="Published worlds" title="Public stories from this author">
        <div className="grid gap-6 lg:grid-cols-2">
          {author.stories.map((story) => (
            <StoryCard
              key={story.id}
              authorName={author.penName}
              chapterCount={story.publicChapters}
              description={story.description}
              href={`/stories/${author.slug}/${story.slug}`}
              statusLabel={story.storyStatus}
              tags={(story.storyTags ?? []).map((tag) => ({ label: tag.tag.name }))}
              title={story.title}
              updatedLabel={new Date(story.updatedAt).toLocaleDateString()}
            />
          ))}
        </div>
      </PageSection>
      <SiteFooter />
    </main>
  );
}
