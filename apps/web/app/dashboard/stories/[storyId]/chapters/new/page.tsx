import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ChapterEditor } from "@/components/chapter-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { getAuthorDashboardApiBaseUrl, getStoryEditorRecord } from "@/lib/author-dashboard-api";

const NEW_CHAPTER_STARTER =
  "<p>Open with a clear movement. Show the reader what changes in this installment before you widen the scene.</p><p>Then escalate the cost, sharpen the image, and end with a line that pulls them into the next release window.</p>";

export default async function NewChapterPage({ params }: { params: Promise<{ storyId: string }> }) {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (!currentUser.profile.authorProfile) {
    redirect("/dashboard/onboarding");
  }

  const { storyId } = await params;
  const story = await getStoryEditorRecord(storyId);

  if (!story) {
    notFound();
  }

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Draft a new installment with a restricted editor, clean chapter metadata, and release controls that stay close to the prose."
      title={`New chapter for ${story.title}`}
    >
      <ChapterEditor
        apiBaseUrl={getAuthorDashboardApiBaseUrl()}
        initialContent={NEW_CHAPTER_STARTER}
        initialChapterNumber={story.chapters.length + 1}
        initialTitle="Untitled chapter"
        mode="new"
        scheduleHref={`/dashboard/stories/${story.id}/chapters/draft/schedule`}
        statusLabel="Draft"
        storyId={story.id}
      />
    </DashboardShell>
  );
}
