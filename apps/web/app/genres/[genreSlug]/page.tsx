import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getGenreBySlug } from "@/lib/public-content";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ genreSlug: string }>;
}): Promise<Metadata> {
  const { genreSlug } = await params;
  const genre = getGenreBySlug(genreSlug);

  if (!genre) {
    return { title: "Genre not found" };
  }

  return {
    title: `${genre.label} stories`,
    description: `Browse ${genre.label.toLowerCase()} stories on NovelHive.`,
    alternates: { canonical: absoluteUrl(`/genres/${genre.slug}`) },
  };
}

export default async function GenrePage({ params }: { params: Promise<{ genreSlug: string }> }) {
  const { genreSlug } = await params;
  const genre = getGenreBySlug(genreSlug);

  if (!genre) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Genre shelf" title={`${genre.label} stories worth sinking into`}>
        <div className="grid gap-6 lg:grid-cols-2">
          {genre.stories.map((story) => (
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
