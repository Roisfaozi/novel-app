import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublicAuthorBySlug } from "@/lib/public-api";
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
    title: `${author.penName} stories - NovelHive`,
    description: `List of public stories by ${author.penName}`,
    alternates: {
      canonical: absoluteUrl(`/authors/${author.slug}/stories`),
    },
  };
}

export default async function AuthorStoriesPage({
  params,
}: {
  params: Promise<{ authorSlug: string }>;
}) {
  const { authorSlug } = await params;
  const author = await getPublicAuthorBySlug(authorSlug).catch(() => null);

  if (!author) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />

      <div className="container max-w-6xl py-8">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex items-center space-x-2 text-sm text-muted">
            <li>
              <Link href="/authors" className="hover:text-ink transition-colors">
                Authors
              </Link>
            </li>
            <li>/</li>
            <li>
              <Link href={`/authors/${author.slug}`} className="hover:text-ink transition-colors">
                {author.penName}
              </Link>
            </li>
            <li>/</li>
            <li aria-current="page" className="text-ink font-medium">
              Stories
            </li>
          </ol>
        </nav>

        <PageSection eyebrow="All works" title={`Stories by ${author.penName}`}>
          {author.stories.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 mt-8 rounded-lg bg-surface-variant border border-outline">
              <h2 className="text-xl font-semibold mb-2">No stories available</h2>
              <p className="text-muted-foreground text-center">
                This author has no publicly available stories yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2 mt-8">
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
          )}
        </PageSection>
      </div>

      <SiteFooter />
    </main>
  );
}
