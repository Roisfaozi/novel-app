import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardStory } from "@/lib/author-dashboard-content";

export default async function StoryChaptersPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  const story = getDashboardStory(storyId);

  if (!story) {
    notFound();
  }

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Review chapter states, schedule upcoming releases, and jump into the editor for any installment."
      title={`${story.title} chapters`}
    >
      <div className="flex justify-end">
        <a
          href={`/dashboard/stories/${story.id}/chapters/new`}
          className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
        >
          New chapter
        </a>
      </div>
      <div className="space-y-4">
        {story.chapters.map((chapter) => (
          <div
            key={chapter.id}
            className="grid gap-4 rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] lg:grid-cols-[1fr_auto]"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
                Chapter {chapter.chapterNumber} · {chapter.status}
              </p>
              <p className="text-xl font-semibold text-ink">{chapter.title}</p>
              <p className="text-sm text-muted">
                {chapter.wordCount} words{chapter.publicAt ? ` · ${chapter.publicAt}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:flex-col lg:items-end">
              <a
                href={`/dashboard/stories/${story.id}/chapters/${chapter.id}/edit`}
                className="text-sm font-medium text-ink"
              >
                Edit
              </a>
              <a
                href={`/dashboard/stories/${story.id}/chapters/${chapter.id}/schedule`}
                className="text-sm font-medium text-ink"
              >
                Schedule
              </a>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
