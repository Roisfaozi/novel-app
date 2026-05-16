import { AdminChapterStatusForm, AdminStoryPublicationForm } from "@/components/admin-actions";
import { AdminShell } from "@/components/admin-shell";
import {
  getAdminApiBaseUrl,
  listAdminChapters,
  listAdminStories,
  requireAdminUser,
} from "@/lib/admin-api";

export default async function AdminModerationPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  await requireAdminUser();
  const params = (await searchParams) ?? {};
  const apiBaseUrl = getAdminApiBaseUrl();
  const query = params.query ?? "";
  const [{ stories }, { chapters }] = await Promise.all([
    listAdminStories(query),
    listAdminChapters(query),
  ]);

  return (
    <AdminShell
      currentPath="/admin/moderation"
      subtitle="Hide or block story distribution, then moderate chapter visibility without leaking protected content."
      title="Content moderation"
    >
      <SearchForm defaultValue={query} />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">Stories</p>
          {stories.map((story) => (
            <article
              key={story.id}
              className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
            >
              <h2 className="text-lg font-semibold text-ink">{story.title}</h2>
              <p className="mt-2 text-sm text-body">
                {story.author.penName} · {story.storyStatus} · {story.publicationStatus}
              </p>
              <p className="mt-1 text-sm text-muted">
                Genre: {story.primaryGenre?.name ?? "Unassigned"} · /stories/{story.author.slug}/
                {story.slug}
              </p>
              <div className="mt-4">
                <AdminStoryPublicationForm
                  apiBaseUrl={apiBaseUrl}
                  currentStatus={story.publicationStatus}
                  storyId={story.id}
                />
              </div>
            </article>
          ))}
        </section>

        <section className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Chapters
          </p>
          {chapters.map((chapter) => (
            <article
              key={chapter.id}
              className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
            >
              <h2 className="text-lg font-semibold text-ink">
                Chapter {chapter.chapterNumber}: {chapter.title}
              </h2>
              <p className="mt-2 text-sm text-body">
                {chapter.story.author.penName} · {chapter.story.title} · {chapter.status}
              </p>
              <div className="mt-4">
                <AdminChapterStatusForm
                  apiBaseUrl={apiBaseUrl}
                  chapterId={chapter.id}
                  currentStatus={chapter.status}
                />
              </div>
            </article>
          ))}
        </section>
      </div>
    </AdminShell>
  );
}

function SearchForm({ defaultValue }: { defaultValue: string }) {
  return (
    <form action="/admin/moderation" className="rounded-xl border border-hairline bg-canvas p-4">
      <div className="flex flex-wrap gap-3">
        <input
          className="h-11 min-w-[260px] flex-1 rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          defaultValue={defaultValue}
          name="query"
          placeholder="Search story title, chapter title, or author"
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
