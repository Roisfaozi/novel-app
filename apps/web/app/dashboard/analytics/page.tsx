import { DashboardShell } from "@/components/dashboard-shell";
import { dashboardAnalytics } from "@/lib/author-dashboard-content";

export default function DashboardAnalyticsPage() {
  const metrics = [
    ["Views", dashboardAnalytics.totalViews],
    ["Unique readers", dashboardAnalytics.uniqueReaders],
    ["Library adds", dashboardAnalytics.libraryAdds],
    ["Follows", dashboardAnalytics.follows],
    ["Completions", dashboardAnalytics.chapterCompletions],
  ] as const;

  return (
    <DashboardShell
      currentPath="/dashboard/analytics"
      subtitle="A delayed MVP analytics view showing the signals authors need most often: reads, followers, and completions."
      title="Analytics"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {metrics.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
          >
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
        Analytics remain intentionally simple in the MVP: story views, followers, library adds, and
        completion trends. More granular chapter performance and conversion panels will plug into
        batch-calculated metrics later.
      </div>
    </DashboardShell>
  );
}
