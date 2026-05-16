import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getTagBySlug } from "@/lib/public-content";
import { absoluteUrl } from "@/lib/site-config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tagSlug: string }>;
}): Promise<Metadata> {
  const { tagSlug } = await params;
  const tag = getTagBySlug(tagSlug);

  if (!tag) {
    return { title: "Tag not found" };
  }

  return {
    title: `${tag.label} stories`,
    description: `Explore stories tagged ${tag.label} on NovelHive.`,
    alternates: { canonical: absoluteUrl(`/tags/${tag.slug}`) },
  };
}

export default async function TagPage({ params }: { params: Promise<{ tagSlug: string }> }) {
  const { tagSlug } = await params;
  const tag = getTagBySlug(tagSlug);

  if (!tag) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Tag archive" title={`Stories tagged ${tag.label}`}>
        <div className="grid gap-6 lg:grid-cols-2">
          {tag.stories.map((story) => (
            <StoryCard
              key={story.slug}
              authorName={story.authorName}
              chapterCount={story.chapterCount}
              description={story.description}
              href={`/stories/${story.authorSlug}/${story.slug}`}
              statusLabel={story.statusLabel}
              tags={story.tags.map((entry) => ({ label: entry.label }))}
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
