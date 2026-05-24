import { StoryCard } from "@app/ui";
import type { Metadata } from "next";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { searchStories } from "@/lib/public-api";
import { absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Search stories",
  description: "Search public stories, genres, and tags on NovelHive.",
  alternates: { canonical: absoluteUrl("/search") },
};

const SORT_OPTIONS = [
  { label: "Trending", value: "trending" },
  { label: "Newest update", value: "newest_update" },
  { label: "Most read", value: "most_read" },
  { label: "Completed", value: "completed" },
  { label: "Relevance", value: "relevance" },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    genre?: string;
    tag?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const { q, genre, tag, sort, page } = await searchParams;
  const results = await searchStories({
    query: q,
    genre,
    tag,
    sort,
    page,
    limit: "12",
  });

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Search" title="Find your next reading rabbit hole">
        <form
          action="/search"
          className="mb-8 rounded-xl border border-hairline bg-surface-card p-4"
        >
          <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
            <div>
              <label className="block text-sm font-medium text-ink" htmlFor="q">
                Search query
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-hairline bg-canvas px-4 text-sm text-ink outline-none"
                defaultValue={q}
                id="q"
                name="q"
                placeholder="Try fantasy, Kaia Morrow, or slow burn"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink" htmlFor="sort">
                Sort by
              </label>
              <select
                className="mt-2 h-11 w-full rounded-md border border-hairline bg-canvas px-4 text-sm text-ink outline-none"
                defaultValue={sort ?? "trending"}
                id="sort"
                name="sort"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-ink" htmlFor="genre">
                Genre slug
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-hairline bg-canvas px-4 text-sm text-ink outline-none"
                defaultValue={genre}
                id="genre"
                name="genre"
                placeholder="e.g. fantasy"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink" htmlFor="tag">
                Tag slug
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-hairline bg-canvas px-4 text-sm text-ink outline-none"
                defaultValue={tag}
                id="tag"
                name="tag"
                placeholder="e.g. romance"
              />
            </div>
            <div className="flex items-end">
              <button
                className="h-11 w-full rounded-md bg-ink px-5 text-sm font-semibold text-on-primary"
                type="submit"
              >
                Apply filters
              </button>
            </div>
          </div>
        </form>
        <div className="mb-6 text-sm text-muted">
          {q || genre || tag
            ? `Showing ${results.meta.total} result(s)`
            : `Showing ${results.meta.total} public stories.`}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {results.stories.map((story) => (
            <StoryCard
              key={story.id}
              authorName={story.author.penName}
              chapterCount={story.publicChapters}
              description={story.description}
              href={`/stories/${story.author.slug}/${story.slug}`}
              statusLabel={story.storyStatus}
              tags={story.storyTags.map((tagEntry) => ({ label: tagEntry.tag.name }))}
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
