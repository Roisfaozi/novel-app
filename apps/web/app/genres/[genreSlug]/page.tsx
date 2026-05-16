import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getGenreStories } from "@/lib/public-api";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ genreSlug: string }>;
}): Promise<Metadata> {
  const { genreSlug } = await params;
  const genre = await getGenreStories(genreSlug);

  if (!genre) {
    return { title: "Genre not found" };
  }

  return {
    title: `${genre.genre.name} stories`,
    description: `Browse ${genre.genre.name.toLowerCase()} stories on NovelHive.`,
    alternates: { canonical: absoluteUrl(`/genres/${genre.genre.slug}`) },
  };
}

export default async function GenrePage({ params }: { params: Promise<{ genreSlug: string }> }) {
  const { genreSlug } = await params;
  const genre = await getGenreStories(genreSlug);

  if (!genre?.genre) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Genre shelf" title={`${genre.genre.name} stories worth sinking into`}>
        <div className="grid gap-6 lg:grid-cols-2">
          {genre.genre.stories.map((story) => (
            <StoryCard
              key={story.slug}
              authorName={story.author.penName}
              chapterCount={story.publicChapters}
              description={story.description}
              href={`/stories/${story.author.slug}/${story.slug}`}
              statusLabel={story.storyStatus}
              tags={story.storyTags.map((tag) => ({ label: tag.tag.name }))}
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
