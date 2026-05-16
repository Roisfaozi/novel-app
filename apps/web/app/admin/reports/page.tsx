import { AdminReportStatusForm } from "@/components/admin-actions";
import { AdminShell } from "@/components/admin-shell";
import { getAdminApiBaseUrl, listAdminReports, requireAdminUser } from "@/lib/admin-api";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  await requireAdminUser();
  const params = (await searchParams) ?? {};
  const apiBaseUrl = getAdminApiBaseUrl();
  const query = params.query ?? "";
  const { reports } = await listAdminReports(query);

  return (
    <AdminShell
      currentPath="/admin/reports"
      subtitle="Work through incoming reader reports, keep outcomes explicit, and preserve a review trail."
      title="Report queue"
    >
      <SearchForm defaultValue={query} />
      <div className="space-y-4">
        {reports.map((report) => (
          <article
            key={report.id}
            className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
          >
            <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-ink">
                  {report.targetType} · {report.reason}
                </h2>
                <p className="text-sm text-body">
                  Target ID: {report.targetId} · Reporter:{" "}
                  {report.reporter?.displayName ?? "Anonymous"}
                </p>
                {report.description ? (
                  <p className="text-sm leading-7 text-muted">{report.description}</p>
                ) : null}
                <p className="text-xs uppercase tracking-[0.14em] text-muted-soft">
                  {report.status} · {new Date(report.createdAt).toLocaleString("en-US")}
                </p>
              </div>
              <AdminReportStatusForm
                apiBaseUrl={apiBaseUrl}
                currentStatus={report.status}
                reportId={report.id}
              />
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}

function SearchForm({ defaultValue }: { defaultValue: string }) {
  return (
    <form action="/admin/reports" className="rounded-xl border border-hairline bg-canvas p-4">
      <div className="flex flex-wrap gap-3">
        <input
          className="h-11 min-w-[260px] flex-1 rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          defaultValue={defaultValue}
          name="query"
          placeholder="Search report reason or description"
        />
        <button
          className="rounded-md border border-hairline bg-surface-card px-4 py-2 text-sm font-medium text-ink"
          type="submit"
        >
          Search
        </button>
      </div>
    </form>
  );
}
