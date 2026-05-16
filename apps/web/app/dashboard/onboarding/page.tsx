import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthorOnboardingForm } from "@/components/author-onboarding-form";
import { DashboardShell } from "@/components/dashboard-shell";
import { getAuthorDashboardApiBaseUrl } from "@/lib/author-dashboard-api";

export default async function DashboardOnboardingPage() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  return (
    <DashboardShell
      currentPath="/dashboard/onboarding"
      subtitle="The onboarding flow prepares a reader to become an author, choose a pen name, and define their public identity."
      title="Become an author"
    >
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-xl border border-hairline bg-surface-card p-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Step-by-step
          </p>
          <ol className="mt-5 space-y-4 text-base leading-7 text-body">
            <li>1. Pick a pen name and a public slug.</li>
            <li>2. Write a short author bio readers will see on your profile.</li>
            <li>3. Confirm your preferred country and language settings.</li>
            <li>4. Move into the story dashboard and publish your first serial.</li>
          </ol>
        </div>
        <AuthorOnboardingForm
          apiBaseUrl={getAuthorDashboardApiBaseUrl()}
          initialProfile={
            currentUser.profile.authorProfile
              ? {
                  penName: currentUser.profile.authorProfile.penName,
                  slug: currentUser.profile.authorProfile.slug,
                  bio: currentUser.profile.authorProfile.bio,
                  websiteUrl: currentUser.profile.authorProfile.websiteUrl,
                  countryCode: currentUser.profile.authorProfile.countryCode,
                }
              : null
          }
        />
      </div>
    </DashboardShell>
  );
}
