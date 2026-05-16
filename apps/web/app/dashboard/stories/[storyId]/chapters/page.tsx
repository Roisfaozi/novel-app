import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getStoryEditorRecord, listStoryChapters } from "@/lib/author-dashboard-api";

export default async function StoryChaptersPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (!currentUser.profile.authorProfile) {
    redirect("/dashboard/onboarding");
  }

  const { storyId } = await params;
  const story = await getStoryEditorRecord(storyId);

  if (!story) {
    notFound();
  }

  const chapters = await listStoryChapters(story.id);

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Review chapter states, schedule upcoming releases, and jump into the editor for any installment."
      title={`${story.title} chapters`}
    >
      <div className="flex justify-end">
        <Link
          href={`/dashboard/stories/${story.id}/chapters/new`}
          className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
        >
          New chapter
        </Link>
      </div>
      <div className="space-y-4">
        {chapters.map((chapter) => (
          <div
            key={chapter.id}
            className="grid gap-4 rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] lg:grid-cols-[1fr_auto]"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
                Chapter {chapter.chapterNumber} · {chapter.status}
                {chapter.accessTier === "author_pass" ? " · Author pass" : ""}
              </p>
              <p className="text-xl font-semibold text-ink">{chapter.title}</p>
              {chapter.summary ? (
                <p className="max-w-3xl text-sm leading-6 text-body">{chapter.summary}</p>
              ) : null}
              <p className="text-sm text-muted">
                {chapter.wordCount} words{chapter.publicAt ? ` · ${chapter.publicAt}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:flex-col lg:items-end">
              <Link
                href={`/dashboard/stories/${story.id}/chapters/${chapter.id}/edit`}
                className="text-sm font-medium text-ink"
              >
                Edit
              </Link>
              <Link
                href={`/dashboard/stories/${story.id}/chapters/${chapter.id}/schedule`}
                className="text-sm font-medium text-ink"
              >
                Schedule
              </Link>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
