import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getTagStories } from "@/lib/public-api";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tagSlug: string }>;
}): Promise<Metadata> {
  const { tagSlug } = await params;
  const tag = await getTagStories(tagSlug);

  if (!tag) {
    return { title: "Tag not found" };
  }

  return {
    title: `${tag.tag.label} stories`,
    description: `Explore stories tagged ${tag.tag.label} on NovelHive.`,
    alternates: { canonical: absoluteUrl(`/tags/${tag.tag.slug}`) },
  };
}

export default async function TagPage({ params }: { params: Promise<{ tagSlug: string }> }) {
  const { tagSlug } = await params;
  const tag = await getTagStories(tagSlug);

  if (!tag?.tag) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Tag archive" title={`Stories tagged ${tag.tag.label}`}>
        <div className="grid gap-6 lg:grid-cols-2">
          {tag.tag.stories.map((story) => (
            <StoryCard
              key={story.slug}
              authorName={story.author.penName}
              chapterCount={story.publicChapters}
              description={story.description}
              href={`/stories/${story.author.slug}/${story.slug}`}
              statusLabel={story.storyStatus}
              tags={story.storyTags.map((entry) => ({ label: entry.tag.name }))}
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
