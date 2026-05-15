import { getCurrentUserFromHeaders } from "@app/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@app/ui";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "../../src/components/logout-button";

export default async function DashboardPage() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (currentUser.profile.status !== "active") {
    return (
      <main className="min-h-screen bg-canvas px-6 py-16">
        <div className="mx-auto flex max-w-[1200px] justify-center">
          <Card className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-0 shadow-sm">
            <CardHeader className="px-8 pt-8">
              <CardTitle className="text-2xl">Account unavailable</CardTitle>
              <CardDescription>
                Your account is currently disabled and cannot access the dashboard.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto max-w-[1200px]">
        <Card className="rounded-xl border border-hairline bg-canvas shadow-sm">
          <CardHeader>
            <CardTitle className="text-3xl">Your account</CardTitle>
            <CardDescription>
              This MVP dashboard confirms auth, role resolution, and session-backed access.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <InfoBlock label="Display name" value={currentUser.profile.displayName} />
              <InfoBlock label="Username" value={`@${currentUser.profile.username}`} />
              <InfoBlock label="Role" value={currentUser.profile.role} />
            </div>

            <div className="rounded-lg bg-surface-card p-5">
              <p className="text-sm text-muted">Session email</p>
              <p className="mt-1 text-base font-medium text-ink">
                {currentUser.session.user.email}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link href="/" className="text-sm text-ink underline-offset-4 hover:underline">
                Back to home
              </Link>
              <LogoutButton />
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface-card p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-base font-medium text-ink">{value}</p>
    </div>
  );
}
