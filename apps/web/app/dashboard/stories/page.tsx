import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { listDashboardStories } from "@/lib/author-dashboard-api";

export default async function DashboardStoriesPage() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (!currentUser.profile.authorProfile) {
    redirect("/dashboard/onboarding");
  }

  const stories = await listDashboardStories();

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Manage metadata, chapter queues, and release cadence across every active serial."
      title="Your stories"
    >
      <div className="flex justify-end">
        <Link
          href="/dashboard/stories/new"
          className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
        >
          Create story
        </Link>
      </div>
      <div className="space-y-4">
        {stories.map((story) => (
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
              <Link
                href={`/dashboard/stories/${story.id}/edit`}
                className="text-sm font-medium text-ink"
              >
                Edit story
              </Link>
              <Link
                href={`/dashboard/stories/${story.id}/chapters`}
                className="text-sm font-medium text-ink"
              >
                Chapters
              </Link>
              <span className="text-sm text-muted">Updated {story.lastUpdated}</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
