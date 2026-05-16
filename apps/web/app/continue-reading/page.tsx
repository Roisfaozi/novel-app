import { getCurrentUserFromHeaders } from "@app/auth";
import { Button } from "@app/ui";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageSection } from "@/components/page-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listContinueReading } from "@/lib/reader-api";

export default async function ContinueReadingPage() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  const items = await listContinueReading();

  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <PageSection eyebrow="Continue reading" title="Jump back into the last chapter you touched">
        {items.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
            <p>No active reading sessions yet.</p>
            <p className="mt-3">
              Open a chapter and your progress will appear here automatically, including partial
              reads and completed chapters.
            </p>
            <Button asChild className="mt-5">
              <Link href="/search">Find something to read</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={`${item.story.id}-${item.chapter.slug}`}
                className="grid gap-4 rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] lg:grid-cols-[1fr_auto]"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
                    {item.story.primaryGenre?.name ?? "Unassigned"} · {item.story.storyStatus}
                  </p>
                  <div className="space-y-2">
                    <Link
                      href={`/stories/${item.story.author.slug}/${item.story.slug}`}
                      className="text-2xl font-semibold text-ink"
                    >
                      {item.story.title}
                    </Link>
                    <p className="text-sm text-muted">
                      Chapter {item.chapter.chapterNumber}: {item.chapter.title}
                    </p>
                  </div>
                  <p className="max-w-3xl text-base leading-7 text-body">
                    {item.story.description}
                  </p>
                  <p className="text-sm text-muted">
                    {item.completed ? "Completed" : `${item.progressPercent}% read`} · Last synced{" "}
                    {formatLastRead(item.lastReadAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 lg:flex-col lg:items-end">
                  <Button asChild>
                    <Link
                      href={`/stories/${item.story.author.slug}/${item.story.slug}/chapters/${item.chapter.slug}`}
                    >
                      {item.completed ? "Revisit chapter" : "Resume chapter"}
                    </Link>
                  </Button>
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

function formatLastRead(input: string) {
  const date = new Date(input);
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (60 * 60 * 1000));

  if (Number.isNaN(diffHours) || diffHours < 1) {
    return "just now";
  }

  if (diffHours === 1) {
    return "1 hour ago";
  }

  if (diffHours < 24) {
    return `${diffHours} hours ago`;
  }

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays === 1) {
    return "1 day ago";
  }

  return `${diffDays} days ago`;
}
