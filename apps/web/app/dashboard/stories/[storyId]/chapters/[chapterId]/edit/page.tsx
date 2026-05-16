import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardChapter } from "@/lib/author-dashboard-content";

export default async function EditChapterPage({
  params,
}: {
  params: Promise<{ storyId: string; chapterId: string }>;
}) {
  const { storyId, chapterId } = await params;
  const result = getDashboardChapter(storyId, chapterId);

  if (!result) {
    notFound();
  }

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Revise chapter copy, preserve release state, and keep the scheduling controls close to the editor."
      title={`Edit ${result.chapter.title}`}
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <input
            className="h-12 w-full rounded-md border border-hairline bg-canvas px-4 text-xl font-semibold text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
            defaultValue={result.chapter.title}
          />
          <div className="rounded-xl border border-hairline bg-surface-card p-6">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
              Restricted editor shell
            </p>
            <div className="mt-4 min-h-72 rounded-lg border border-dashed border-hairline bg-canvas p-5 text-base leading-7 text-body">
              Existing prose would be hydrated here from stored editor JSON. The live editor
              integration is deferred, but the edit route and publishing affordances are now
              present.
            </div>
          </div>
        </div>
        <div className="space-y-4 rounded-xl border border-hairline bg-surface-card p-6">
          <p className="text-sm font-semibold text-ink">Chapter state</p>
          <p className="text-sm text-muted">
            Status: {result.chapter.status} · {result.chapter.wordCount} words
          </p>
          <a
            href={`/dashboard/stories/${result.story.id}/chapters/${result.chapter.id}/schedule`}
            className="block rounded-md bg-canvas px-4 py-3 text-sm font-medium text-ink"
          >
            Edit schedule
          </a>
          <button
            className="w-full rounded-md bg-ink px-4 py-3 text-sm font-semibold text-on-primary"
            type="button"
          >
            Save changes
          </button>
        </div>
      </div>
    </DashboardShell>
  );
}
