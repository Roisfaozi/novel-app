import { DashboardShell } from "@/components/dashboard-shell";
import { dashboardStories } from "@/lib/author-dashboard-content";

export default function DashboardStoriesPage() {
  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Manage metadata, chapter queues, and release cadence across every active serial."
      title="Your stories"
    >
      <div className="flex justify-end">
        <a
          href="/dashboard/stories/new"
          className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
        >
          Create story
        </a>
      </div>
      <div className="space-y-4">
        {dashboardStories.map((story) => (
          <div
            key={story.id}
            className="grid gap-4 rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)] lg:grid-cols-[1fr_auto]"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
                {story.genreLabel} · {story.status}
              </p>
              <p className="text-2xl font-semibold text-ink">{story.title}</p>
              <p className="max-w-3xl text-base leading-7 text-body">{story.description}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:flex-col lg:items-end">
              <a
                href={`/dashboard/stories/${story.id}/edit`}
                className="text-sm font-medium text-ink"
              >
                Edit story
              </a>
              <a
                href={`/dashboard/stories/${story.id}/chapters`}
                className="text-sm font-medium text-ink"
              >
                Chapters
              </a>
              <span className="text-sm text-muted">Updated {story.lastUpdated}</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
