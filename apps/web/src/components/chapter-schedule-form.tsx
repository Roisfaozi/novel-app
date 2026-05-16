"use client";

import { Button } from "@app/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ChapterScheduleFormProps {
  accessTier: "author_pass" | "public";
  apiBaseUrl: string;
  chapterId: string;
  chapterNumber: number;
  contentHtml: string;
  editorJson?: unknown;
  initialEarlyAccessAt: string;
  initialPublicAt: string;
  slug: string;
  storyId: string;
  summary: string;
  title: string;
}

export function ChapterScheduleForm({
  accessTier,
  apiBaseUrl,
  chapterId,
  chapterNumber,
  contentHtml,
  editorJson,
  initialEarlyAccessAt,
  initialPublicAt,
  slug,
  storyId,
  summary,
  title,
}: ChapterScheduleFormProps) {
  const router = useRouter();
  const [earlyAccessAt, setEarlyAccessAt] = useState(initialEarlyAccessAt);
  const [publicAt, setPublicAt] = useState(initialPublicAt);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  async function saveSchedule(shouldPublish: boolean) {
    setError(null);

    if (shouldPublish) {
      setIsPublishing(true);
    } else {
      setIsSaving(true);
    }

    try {
      const updateResponse = await fetch(
        `${apiBaseUrl}/author/stories/${storyId}/chapters/${chapterId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            accessTier,
            chapterNumber,
            contentHtml,
            earlyAccessAt: earlyAccessAt || null,
            editorJson: editorJson ?? null,
            publicAt: publicAt || null,
            slug,
            summary,
            title,
          }),
        },
      );

      if (!updateResponse.ok) {
        setError(await extractApiError(updateResponse, "Unable to save the schedule."));
        return;
      }

      if (!shouldPublish) {
        router.push(`/dashboard/stories/${storyId}/chapters/${chapterId}/edit`);
        router.refresh();
        return;
      }

      const publishResponse = await fetch(
        `${apiBaseUrl}/author/stories/${storyId}/chapters/${chapterId}/publish`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({ mode: "schedule" }),
        },
      );

      if (!publishResponse.ok) {
        setError(await extractApiError(publishResponse, "Unable to publish the schedule."));
        return;
      }

      router.push(`/dashboard/stories/${storyId}/chapters`);
      router.refresh();
    } finally {
      setIsSaving(false);
      setIsPublishing(false);
    }
  }

  return (
    <form className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
        <DateField label="Early access at" value={earlyAccessAt} onChange={setEarlyAccessAt} />
        <DateField label="Public at" value={publicAt} onChange={setPublicAt} />
        {error ? <p className="text-sm text-error">{error}</p> : null}
        <div className="flex flex-wrap gap-3">
          <Button
            disabled={isSaving || isPublishing}
            onClick={() => void saveSchedule(false)}
            type="button"
          >
            {isSaving ? "Saving..." : "Save schedule"}
          </Button>
          <Button
            disabled={isSaving || isPublishing}
            onClick={() => void saveSchedule(true)}
            type="button"
            variant="secondary"
          >
            {isPublishing ? "Scheduling..." : "Publish schedule"}
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
        <p>
          Save the timestamps first to keep the release plan on the chapter record, then publish the
          schedule so the backend can promote it at the right time.
        </p>
        <p className="mt-4">
          The API already rejects any plan where <code>public_at</code> is earlier than{" "}
          <code>early_access_at</code>.
        </p>
      </div>
    </form>
  );
}

function DateField({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  const fieldId = label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        className="h-11 w-full rounded-md border border-hairline bg-canvas px-3.5 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        onChange={(event) => onChange(event.target.value)}
        type="datetime-local"
        value={value}
      />
    </div>
  );
}

async function extractApiError(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { message?: string | string[] };

    if (Array.isArray(body.message)) {
      return body.message.join(", ");
    }

    return body.message || fallback;
  } catch {
    return fallback;
  }
}
