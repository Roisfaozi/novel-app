import { AdminShell } from "@/components/admin-shell";
import { getAdminDashboardSnapshot, requireAdminUser } from "@/lib/admin-api";

export default async function AdminOverviewPage() {
  await requireAdminUser();
  const snapshot = await getAdminDashboardSnapshot();

  return (
    <AdminShell
      currentPath="/admin"
      subtitle="Moderate readers, stories, chapters, reports, and taxonomy from one server-rendered console."
      title="Admin overview"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total users" value={snapshot.summary.totalUsers} />
        <StatCard label="Disabled users" value={snapshot.summary.disabledUsers} />
        <StatCard label="Published stories in review" value={snapshot.summary.hiddenStories} />
        <StatCard label="Blocked chapters" value={snapshot.summary.blockedChapters} />
        <StatCard label="Open reports" value={snapshot.summary.openReports} />
        <StatCard label="Total stories" value={snapshot.summary.totalStories} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Recent reports
          </p>
          <div className="mt-4 space-y-4">
            {snapshot.recentReports.map((report) => (
              <div
                key={report.id}
                className="rounded-lg border border-hairline bg-surface-card p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-ink">
                    {report.targetType} · {report.reason}
                  </p>
                  <p className="text-xs uppercase tracking-[0.14em] text-muted-soft">
                    {report.status}
                  </p>
                </div>
                <p className="mt-2 text-sm text-body">
                  Reporter: {report.reporter?.displayName ?? "Anonymous"} · Target ID:{" "}
                  {report.targetId}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Recent moderation
          </p>
          <div className="mt-4 space-y-4">
            {snapshot.recentActions.map((action) => (
              <div
                key={action.id}
                className="rounded-lg border border-hairline bg-surface-card p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-ink">{action.action}</p>
                  <p className="text-xs text-muted-soft">
                    {new Date(action.createdAt).toLocaleString("en-US")}
                  </p>
                </div>
                <p className="mt-2 text-sm text-body">
                  Moderator: {action.moderator?.displayName ?? "Unknown"} · {action.targetType} ·{" "}
                  {action.targetId}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-3 font-display text-4xl font-semibold tracking-[-0.05em] text-ink">
        {value}
      </p>
    </div>
  );
}
