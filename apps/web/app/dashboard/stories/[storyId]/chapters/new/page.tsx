import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardStory } from "@/lib/author-dashboard-content";

export default async function NewChapterPage({ params }: { params: Promise<{ storyId: string }> }) {
  const { storyId } = await params;
  const story = getDashboardStory(storyId);

  if (!story) {
    notFound();
  }

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Draft a new installment with a restricted editor shell, clean chapter metadata, and a future release plan."
      title={`New chapter for ${story.title}`}
    >
      <EditorShell storyId={story.id} chapterTitle="Untitled chapter" />
    </DashboardShell>
  );
}

function EditorShell({ chapterTitle, storyId }: { chapterTitle: string; storyId: string }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
        <input
          className="h-12 w-full rounded-md border border-hairline bg-canvas px-4 text-xl font-semibold text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          defaultValue={chapterTitle}
        />
        <div className="rounded-xl border border-hairline bg-surface-card p-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Editor shell
          </p>
          <div className="mt-4 min-h-72 rounded-lg border border-dashed border-hairline bg-canvas p-5 text-base leading-7 text-body">
            TipTap/ProseMirror will live here. For now, this shell preserves the structure of a
            restricted chapter editor without placing business rules inside the component.
          </div>
        </div>
      </div>
      <div className="space-y-4 rounded-xl border border-hairline bg-surface-card p-6">
        <p className="text-sm font-semibold text-ink">Publishing controls</p>
        <a
          href={`/dashboard/stories/${storyId}/chapters/draft/schedule`}
          className="block rounded-md bg-canvas px-4 py-3 text-sm font-medium text-ink"
        >
          Open schedule form
        </a>
        <button
          className="w-full rounded-md bg-ink px-4 py-3 text-sm font-semibold text-on-primary"
          type="button"
        >
          Save draft
        </button>
      </div>
    </div>
  );
}
