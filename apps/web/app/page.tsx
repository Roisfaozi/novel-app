import { Badge, Button, StoryCard } from "@app/ui";
import { BookOpenText, LibraryBig, LockKeyhole, Search } from "lucide-react";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getHomeStories } from "@/lib/public-api";
import { getFeaturedGenres, getFeaturedTags } from "@/lib/public-content";

export default async function HomePage() {
  const stories = await getHomeStories();
  const genres = getFeaturedGenres();
  const tags = getFeaturedTags();

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />

      <PageSection>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-7">
            <Badge className="rounded-full bg-surface-card px-4 py-1 text-sm text-ink">
              Serialized fiction for ambitious readers
            </Badge>
            <div className="space-y-5">
              <h1 className="font-display text-5xl font-semibold tracking-[-0.06em] text-ink md:text-7xl">
                Your next long obsession starts on the first scroll.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted">
                Explore fantasy cities, romantic suspense, and character-driven serials from authors
                publishing chapter by chapter. Save favorites, track your progress, and unlock
                early-access stories when they go live.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="/search">Browse Stories</a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <a href="/auth/register">Create Reader Account</a>
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
            <div className="grid gap-4 sm:grid-cols-2">
              <FeaturePanel
                description="Pinned feeds, progress tracking, and the next chapter already waiting."
                icon={<LibraryBig className="h-5 w-5" />}
                title="Reader library"
              />
              <FeaturePanel
                description="A locked chapter state that teases the story without leaking the prose."
                icon={<LockKeyhole className="h-5 w-5" />}
                title="Early access"
              />
              <FeaturePanel
                description="Search by genre, tag, mood, and update cadence once discovery lands."
                icon={<Search className="h-5 w-5" />}
                title="Discovery"
              />
              <FeaturePanel
                description="Author-first publishing with scheduled chapter releases and clean editorial pacing."
                icon={<BookOpenText className="h-5 w-5" />}
                title="Serial storytelling"
              />
            </div>
          </div>
        </div>
      </PageSection>

      <PageSection eyebrow="Featured feed" title="Fresh chapters from worlds worth getting lost in">
        <div className="grid gap-6 lg:grid-cols-2">
          {stories.map((story) => (
            <StoryCard
              key={story.slug}
              authorName={story.author.penName}
              chapterCount={story.publicChapters}
              description={story.description}
              href={`/stories/${story.author.slug}/${story.slug}`}
              statusLabel={story.storyStatus}
              tags={(story.storyTags ?? []).map((tag) => ({ label: tag.tag.name }))}
              title={story.title}
              updatedLabel={new Date(story.updatedAt).toLocaleDateString()}
            />
          ))}
        </div>
      </PageSection>

      <PageSection eyebrow="Browse by shelf" title="Genres and tags for every reading mood">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-xl border border-hairline bg-surface-card p-8">
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
              Popular genres
            </p>
            <div className="flex flex-wrap gap-3">
              {genres.map((genre) => (
                <a
                  key={genre.slug}
                  href={`/genres/${genre.slug}`}
                  className="rounded-full border border-hairline bg-canvas px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-soft"
                >
                  {genre.label} · {genre.count}
                </a>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
              Reader tags
            </p>
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <a
                  key={tag.slug}
                  href={`/tags/${tag.slug}`}
                  className="rounded-full bg-surface-card px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-soft"
                >
                  {tag.label} · {tag.count}
                </a>
              ))}
            </div>
          </div>
        </div>
      </PageSection>

      <SiteFooter />
    </main>
  );
}

function FeaturePanel({
  description,
  icon,
  title,
}: {
  description: string;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="rounded-lg bg-surface-card p-5">
      <div className="mb-3 text-ink">{icon}</div>
      <p className="text-base font-semibold text-ink">{title}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}
