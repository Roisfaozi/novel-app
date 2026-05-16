import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardChapter } from "@/lib/author-dashboard-content";

export default async function ScheduleChapterPage({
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
      subtitle="Choose when subscribers see a chapter first and when the public release should follow."
      title={`Schedule ${result.chapter.title}`}
    >
      <form className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <DateField label="Early access at" />
          <DateField label="Public at" />
          <div className="flex flex-wrap gap-3">
            <button
              className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
              type="button"
            >
              Save schedule
            </button>
            <button
              className="rounded-md border border-hairline bg-canvas px-5 py-3 text-sm font-semibold text-ink"
              type="button"
            >
              Publish now
            </button>
          </div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
          The backend already enforces that `public_at` cannot be earlier than `early_access_at`.
          This page is the UI shell that will connect to those rules.
        </div>
      </form>
    </DashboardShell>
  );
}

function DateField({ label }: { label: string }) {
  const fieldId = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        className="h-11 w-full rounded-md border border-hairline bg-canvas px-3.5 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        type="datetime-local"
      />
    </div>
  );
}
