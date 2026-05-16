import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ChapterEditor } from "@/components/chapter-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { getAuthorDashboardApiBaseUrl, getChapterEditorRecord } from "@/lib/author-dashboard-api";

export default async function EditChapterPage({
  params,
}: {
  params: Promise<{ storyId: string; chapterId: string }>;
}) {
  const currentUser = await getCurrentUserFromHeaders(await headers());

  if (!currentUser) {
    redirect("/auth/login");
  }

  if (!currentUser.profile.authorProfile) {
    redirect("/dashboard/onboarding");
  }

  const { storyId, chapterId } = await params;
  const result = await getChapterEditorRecord(storyId, chapterId);

  if (!result) {
    notFound();
  }

  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Revise chapter copy, preserve release state, and keep the scheduling controls close to the editor."
      title={`Edit ${result.chapter.title}`}
    >
      <ChapterEditor
        chapterId={result.chapter.id}
        apiBaseUrl={getAuthorDashboardApiBaseUrl()}
        initialAccessTier={result.chapter.accessTier}
        initialChapterNumber={result.chapter.chapterNumber}
        initialContent={
          result.chapter.editorHtml ??
          "<p>Existing prose will hydrate here once the live chapter payload is connected.</p>"
        }
        initialEarlyAccessAt={result.chapter.earlyAccessAtIso}
        initialEditorJson={result.chapter.editorJson}
        initialPublicAt={result.chapter.publicAtIso}
        initialSlug={result.chapter.slug}
        initialSummary={result.chapter.summary}
        initialTitle={result.chapter.title}
        mode="edit"
        scheduleHref={`/dashboard/stories/${result.story.id}/chapters/${result.chapter.id}/schedule`}
        statusLabel={result.chapter.status}
        storyId={result.story.id}
      />
    </DashboardShell>
  );
}
