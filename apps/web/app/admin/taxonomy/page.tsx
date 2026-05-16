import { AdminGenreForm, AdminTagBlockForm } from "@/components/admin-actions";
import { AdminShell } from "@/components/admin-shell";
import {
  getAdminApiBaseUrl,
  listAdminGenres,
  listAdminTags,
  requireAdminUser,
} from "@/lib/admin-api";

export default async function AdminTaxonomyPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  await requireAdminUser();
  const params = (await searchParams) ?? {};
  const apiBaseUrl = getAdminApiBaseUrl();
  const query = params.query ?? "";
  const [{ genres }, { tags }] = await Promise.all([listAdminGenres(), listAdminTags(query)]);
  const parentOptions = genres.map((genre) => ({ id: genre.id, name: genre.name }));

  return (
    <AdminShell
      currentPath="/admin/taxonomy"
      subtitle="Manage discoverability primitives without hard-coding blocked or inactive taxonomy into domain logic."
      title="Genre and tag management"
    >
      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Create genre
          </p>
          <AdminGenreForm
            apiBaseUrl={apiBaseUrl}
            formId="new-genre"
            parentOptions={parentOptions}
          />
          <div className="space-y-4">
            {genres.map((genre) => (
              <AdminGenreForm
                key={genre.id}
                apiBaseUrl={apiBaseUrl}
                defaultDescription={genre.description ?? ""}
                defaultName={genre.name}
                defaultParentGenreId={genre.parentGenre?.id ?? ""}
                defaultSlug={genre.slug}
                defaultSortOrder={genre.sortOrder}
                defaultStatus={genre.isActive}
                formId={genre.id}
                genreId={genre.id}
                parentOptions={parentOptions.filter((option) => option.id !== genre.id)}
              />
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <form
            action="/admin/taxonomy"
            className="rounded-xl border border-hairline bg-canvas p-4"
          >
            <div className="flex flex-wrap gap-3">
              <input
                className="h-11 min-w-[260px] flex-1 rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
                defaultValue={query}
                name="query"
                placeholder="Search tag name or slug"
              />
              <button
                className="rounded-md border border-hairline bg-surface-card px-4 py-2 text-sm font-medium text-ink"
                type="submit"
              >
                Search
              </button>
            </div>
          </form>
          {tags.map((tag) => (
            <article
              key={tag.id}
              className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
            >
              <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
                <div>
                  <h2 className="text-lg font-semibold text-ink">{tag.name}</h2>
                  <p className="mt-2 text-sm text-body">
                    /tags/{tag.slug} · used {tag.usageCount} times
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Current state: {tag.isBlocked ? "blocked" : "active"}
                  </p>
                </div>
                <AdminTagBlockForm
                  apiBaseUrl={apiBaseUrl}
                  isBlocked={tag.isBlocked}
                  tagId={tag.id}
                />
              </div>
            </article>
          ))}
        </section>
      </div>
    </AdminShell>
  );
}
