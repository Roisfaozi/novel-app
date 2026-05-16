import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { StoryEditorForm } from "@/components/story-editor-form";
import {
  getAuthorDashboardApiBaseUrl,
  getStoryEditorRecord,
  listGenreOptions,
} from "@/lib/author-dashboard-api";

export default async function EditStoryPage({ params }: { params: Promise<{ storyId: string }> }) {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (!currentUser.profile.authorProfile) {
    redirect("/dashboard/onboarding");
  }

  const { storyId } = await params;
  const [story, genres] = await Promise.all([getStoryEditorRecord(storyId), listGenreOptions()]);

  if (!story) {
    notFound();
  }

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Update public metadata, keep the promise of your hook clear, and tune discovery details before publishing."
      title={`Edit ${story.title}`}
    >
      <StoryEditorForm
        apiBaseUrl={getAuthorDashboardApiBaseUrl()}
        genres={genres}
        initialStory={story}
        mode="edit"
      />
    </DashboardShell>
  );
}
