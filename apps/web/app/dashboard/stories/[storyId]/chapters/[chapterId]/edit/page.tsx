import { notFound } from "next/navigation";
import { ChapterEditor } from "@/components/chapter-editor";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardChapter } from "@/lib/author-dashboard-content";

export default async function EditChapterPage({
  params,
}: {
  params: Promise<{ storyId: string; chapterId: string }>;
}) {
  const { storyId, chapterId } = await params;
  const result = getDashboardChapter(storyId, chapterId);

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
        initialContent={
          result.chapter.editorHtml ??
          "<p>Existing prose will hydrate here once the live chapter payload is connected.</p>"
        }
        initialTitle={result.chapter.title}
        mode="edit"
        scheduleHref={`/dashboard/stories/${result.story.id}/chapters/${result.chapter.id}/schedule`}
        statusLabel={result.chapter.status}
        storyId={result.story.id}
      />
    </DashboardShell>
  );
}
