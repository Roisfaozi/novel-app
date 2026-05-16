import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardAnalyticsSnapshot } from "@/lib/author-dashboard-api";

export default async function DashboardAnalyticsPage() {
  const analytics = await getDashboardAnalyticsSnapshot();
  const metrics = [
    ["Views", formatMetric(analytics.views)],
    ["Unique readers", formatMetric(analytics.uniqueReaders)],
    ["Library adds", formatMetric(analytics.libraryAdds)],
    ["Follows", formatMetric(analytics.follows)],
    ["Completions", formatMetric(analytics.chapterCompletions)],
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
        Analytics stay intentionally simple in the MVP: story views, followers, library adds, and
        completion trends are pulled from daily story metrics. More granular chapter performance and
        conversion panels can layer on top later.
      </div>
    </DashboardShell>
  );
}

function formatMetric(value: number) {
  return new Intl.NumberFormat("en", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
  }).format(value);
}
