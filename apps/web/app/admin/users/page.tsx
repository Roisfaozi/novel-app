import { AdminUserStatusForm } from "@/components/admin-actions";
import { AdminShell } from "@/components/admin-shell";
import { getAdminApiBaseUrl, listAdminUsers, requireAdminUser } from "@/lib/admin-api";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  await requireAdminUser();
  const params = (await searchParams) ?? {};
  const apiBaseUrl = getAdminApiBaseUrl();
  const query = params.query ?? "";
  const { users } = await listAdminUsers(query);

  return (
    <AdminShell
      currentPath="/admin/users"
      subtitle="Disable accounts, review roles, and keep account-state decisions on the server."
      title="User management"
    >
      <SearchForm action="/admin/users" defaultValue={query} />
      <div className="space-y-4">
        {users.map((user) => (
          <article
            key={user.userId}
            className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
          >
            <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-ink">
                  {user.displayName} <span className="text-muted">@{user.username}</span>
                </h2>
                <p className="text-sm text-body">
                  {user.user.email} · role {user.role} · status {user.status}
                </p>
                {user.authorProfile ? (
                  <p className="text-sm text-muted">
                    Author profile: {user.authorProfile.penName} · /authors/
                    {user.authorProfile.slug}
                  </p>
                ) : null}
              </div>
              <AdminUserStatusForm
                apiBaseUrl={apiBaseUrl}
                currentStatus={user.status}
                userId={user.userId}
              />
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}

function SearchForm({ action, defaultValue }: { action: string; defaultValue: string }) {
  return (
    <form action={action} className="rounded-xl border border-hairline bg-canvas p-4">
      <div className="flex flex-wrap gap-3">
        <input
          className="h-11 min-w-[260px] flex-1 rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          defaultValue={defaultValue}
          name="query"
          placeholder="Search display name, username, or email"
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
