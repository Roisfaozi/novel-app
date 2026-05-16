import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardStory } from "@/lib/author-dashboard-content";

export default async function EditStoryPage({ params }: { params: Promise<{ storyId: string }> }) {
  const { storyId } = await params;
  const story = getDashboardStory(storyId);

  if (!story) {
    notFound();
  }

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Update public metadata, keep the promise of your hook clear, and tune discovery details before publishing."
      title={`Edit ${story.title}`}
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <Field fieldId="edit-story-title" label="Title" defaultValue={story.title} />
          <Field fieldId="edit-story-genre" label="Genre" defaultValue={story.genreLabel} />
          <Field fieldId="edit-story-status" label="Status" defaultValue={story.status} />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-ink" htmlFor="edit-story-description">
              Description
            </label>
            <textarea
              id="edit-story-description"
              className="min-h-40 w-full rounded-md border border-hairline bg-canvas px-3.5 py-3 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
              defaultValue={story.description}
            />
          </div>
          <button
            className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
            type="button"
          >
            Save changes
          </button>
        </div>
        <div className="rounded-xl border border-hairline bg-surface-card p-6">
          <p className="text-sm text-muted">Story health</p>
          <p className="mt-3 text-2xl font-semibold text-ink">{story.chapterCount} chapters</p>
          <p className="mt-2 text-base leading-7 text-body">{story.synopsis}</p>
        </div>
      </div>
    </DashboardShell>
  );
}

function Field({
  defaultValue,
  fieldId,
  label,
}: {
  defaultValue: string;
  fieldId: string;
  label: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        className="h-11 w-full rounded-md border border-hairline bg-canvas px-3.5 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        defaultValue={defaultValue}
      />
    </div>
  );
}
