import { getCurrentUserFromHeaders } from "@app/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@app/ui";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { LogoutButton } from "@/components/logout-button";
import { getDashboardOverviewSnapshot } from "@/lib/author-dashboard-api";

export default async function DashboardPage() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (currentUser.profile.status !== "active") {
    redirect("/auth/login");
  }

  if (currentUser.profile.role === "reader") {
    redirect("/dashboard/onboarding");
  }

  const { overview, stories } = await getDashboardOverviewSnapshot();

  return (
    <DashboardShell
      currentPath="/dashboard"
      subtitle="A compact author overview with publishing cadence, top stories, analytics, and the current monetization state."
      title="Author overview"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Display name"
          value={overview.displayName || currentUser.profile.displayName}
        />
        <StatCard label="Stories" value={String(overview.storiesCount)} />
        <StatCard label="Views" value={formatMetric(overview.totalViews)} />
        <StatCard label="Readers" value={formatMetric(overview.uniqueReaders)} />
        <StatCard label="Follows" value={formatMetric(overview.follows)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-xl border border-hairline bg-canvas shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <CardHeader>
            <CardTitle className="text-2xl">Story health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stories.map((story) => (
              <div
                key={story.id}
                className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface-card p-5 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="text-lg font-semibold text-ink">{story.title}</p>
                  <p className="text-sm text-muted">
                    {story.chapterCount} chapters · {story.status} · Updated {story.lastUpdated}
                  </p>
                </div>
                <a
                  href={`/dashboard/stories/${story.id}/chapters`}
                  className="text-sm font-medium text-ink"
                >
                  Manage chapters
                </a>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-hairline bg-canvas shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <CardHeader>
            <CardTitle className="text-2xl">Account session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <InfoRow label="Email" value={currentUser.session.user.email} />
            <InfoRow label="Role" value={currentUser.profile.role} />
            <InfoRow label="Username" value={`@${currentUser.profile.username}`} />
            <LogoutButton />
          </CardContent>
        </Card>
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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="rounded-xl border border-hairline bg-canvas shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
      <CardContent className="p-6">
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface-card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-base font-medium text-ink">{value}</p>
    </div>
  );
}
