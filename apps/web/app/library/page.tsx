import { getCurrentUserFromHeaders } from "@app/auth";
import { Button } from "@app/ui";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { ReaderLibraryToggle } from "@/components/reader-library-toggle";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getReaderApiBaseUrl, listReaderLibrary } from "@/lib/reader-api";

export default async function LibraryPage() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  const items = await listReaderLibrary();

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Reader library" title="Saved stories waiting for your next session">
        {items.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
            <p>No saved stories yet.</p>
            <p className="mt-3">
              Browse the public catalog, save a story you want to keep nearby, and it will appear
              here with its latest reading state.
            </p>
            <Button asChild className="mt-5">
              <Link href="/search">Browse stories</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.story.id}
                className="grid gap-4 rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] lg:grid-cols-[1fr_auto]"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
                    {item.story.primaryGenre?.name ?? "Unassigned"} · {item.status}
                  </p>
                  <div className="space-y-2">
                    <Link
                      href={`/stories/${item.story.author.slug}/${item.story.slug}`}
                      className="text-2xl font-semibold text-ink"
                    >
                      {item.story.title}
                    </Link>
                    <p className="text-sm text-muted">by {item.story.author.penName}</p>
                  </div>
                  <p className="max-w-3xl text-base leading-7 text-body">
                    {item.story.description}
                  </p>
                  {item.latestProgress ? (
                    <p className="text-sm text-muted">
                      Last read chapter {item.latestProgress.chapterNumber} ·{" "}
                      {item.latestProgress.progressPercent}% complete
                    </p>
                  ) : (
                    <p className="text-sm text-muted">
                      Saved and ready to start. {item.story.publicChapters} public chapters
                      available.
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 lg:flex-col lg:items-end">
                  <Button asChild>
                    <Link
                      href={
                        item.latestProgress
                          ? `/stories/${item.story.author.slug}/${item.story.slug}/chapters/${item.latestProgress.chapterSlug}`
                          : `/stories/${item.story.author.slug}/${item.story.slug}`
                      }
                    >
                      {item.latestProgress ? "Resume reading" : "Open story"}
                    </Link>
                  </Button>
                  <ReaderLibraryToggle
                    apiBaseUrl={getReaderApiBaseUrl()}
                    authenticated
                    authorSlug={item.story.author.slug}
                    initiallySaved
                    storySlug={item.story.slug}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </PageSection>
      <SiteFooter />
    </main>
  );
}
