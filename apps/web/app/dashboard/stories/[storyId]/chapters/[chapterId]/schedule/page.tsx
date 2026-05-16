import { getCurrentUserFromHeaders } from "@app/auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ChapterScheduleForm } from "@/components/chapter-schedule-form";
import { DashboardShell } from "@/components/dashboard-shell";
import { getAuthorDashboardApiBaseUrl, getChapterEditorRecord } from "@/lib/author-dashboard-api";

export default async function ScheduleChapterPage({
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
      subtitle="Choose when subscribers see a chapter first and when the public release should follow."
      title={`Schedule ${result.chapter.title}`}
    >
      <ChapterScheduleForm
        accessTier={result.chapter.accessTier ?? "public"}
        apiBaseUrl={getAuthorDashboardApiBaseUrl()}
        chapterId={result.chapter.id}
        chapterNumber={result.chapter.chapterNumber}
        contentHtml={result.chapter.editorHtml ?? ""}
        editorJson={result.chapter.editorJson}
        initialEarlyAccessAt={result.chapter.earlyAccessAtIso}
        initialPublicAt={result.chapter.publicAtIso}
        slug={result.chapter.slug ?? ""}
        storyId={result.story.id}
        summary={result.chapter.summary ?? ""}
        title={result.chapter.title}
      />
    </DashboardShell>
  );
}
