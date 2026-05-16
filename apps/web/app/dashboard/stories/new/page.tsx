import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { StoryEditorForm } from "@/components/story-editor-form";
import { getAuthorDashboardApiBaseUrl, listGenreOptions } from "@/lib/author-dashboard-api";

export default async function NewStoryPage() {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (!currentUser.profile.authorProfile) {
    redirect("/dashboard/onboarding");
  }

  const genres = await listGenreOptions();

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Set the title, genre, tone, and shelf metadata that shape how readers discover a new serial."
      title="Create a new story"
    >
      <StoryEditorForm apiBaseUrl={getAuthorDashboardApiBaseUrl()} genres={genres} mode="create" />
    </DashboardShell>
  );
}
