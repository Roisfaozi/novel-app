import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { searchStories } from "@/lib/public-content";
import { absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Search stories",
  description: "Search public stories, genres, and tags on NovelHive.",
  alternates: { canonical: absoluteUrl("/search") },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const results = searchStories(q);

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Search" title="Find your next reading rabbit hole">
        <form
          action="/search"
          className="mb-10 rounded-xl border border-hairline bg-surface-card p-4"
        >
          <label className="block text-sm font-medium text-ink" htmlFor="search">
            Story, author, genre, or tag
          </label>
          <div className="mt-3 flex flex-col gap-3 md:flex-row">
            <input
              className="h-11 flex-1 rounded-md border border-hairline bg-canvas px-4 text-sm text-ink outline-none"
              defaultValue={q}
              id="search"
              name="q"
              placeholder="Try fantasy, Kaia Morrow, or slow burn"
            />
            <button
              className="h-11 rounded-md bg-ink px-5 text-sm font-semibold text-on-primary"
              type="submit"
            >
              Search
            </button>
          </div>
        </form>
        <div className="mb-6 text-sm text-muted">
          {q
            ? `Showing ${results.length} result(s) for "${q}".`
            : `Showing ${results.length} public stories.`}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {results.map((story) => (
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
