import { AdminShell } from "@/components/admin-shell";
import { listAdminAuditLogs, requireAdminUser } from "@/lib/admin-api";

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  await requireAdminUser();
  const params = (await searchParams) ?? {};
  const query = params.query ?? "";
  const { logs } = await listAdminAuditLogs(query);

  return (
    <AdminShell
      currentPath="/admin/audit"
      subtitle="Review who changed what, when, and against which domain entity."
      title="Audit log"
    >
      <form action="/admin/audit" className="rounded-xl border border-hairline bg-canvas p-4">
        <div className="flex flex-wrap gap-3">
          <input
            className="h-11 min-w-[260px] flex-1 rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
            defaultValue={query}
            name="query"
            placeholder="Search audit action or entity"
          />
          <button
            className="rounded-md border border-hairline bg-surface-card px-4 py-2 text-sm font-medium text-ink"
            type="submit"
          >
            Search
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {logs.map((log) => (
          <article
            key={log.id}
            className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink">{log.action}</h2>
              <p className="text-xs uppercase tracking-[0.14em] text-muted-soft">
                {new Date(log.createdAt).toLocaleString("en-US")}
              </p>
            </div>
            <p className="mt-2 text-sm text-body">
              Actor: {log.actor?.displayName ?? "System"} · Entity: {log.entityType ?? "n/a"} ·{" "}
              {log.entityId ?? "n/a"}
            </p>
            {log.metadata ? (
              <pre className="mt-4 overflow-x-auto rounded-lg bg-surface-card p-4 text-xs text-body">
                {JSON.stringify(log.metadata, null, 2)}
              </pre>
            ) : null}
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
