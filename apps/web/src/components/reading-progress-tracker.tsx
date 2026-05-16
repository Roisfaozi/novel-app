"use client";

import { Button } from "@app/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface ReadingProgressTrackerProps {
  apiBaseUrl: string;
  authenticated: boolean;
  authorSlug: string;
  chapterSlug: string;
  storySlug: string;
}

export function ReadingProgressTracker({
  apiBaseUrl,
  authenticated,
  authorSlug,
  chapterSlug,
  storySlug,
}: ReadingProgressTrackerProps) {
  const router = useRouter();
  const [progressPercent, setProgressPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const lastSentProgressRef = useRef(0);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!authenticated) {
      return;
    }

    const saveProgress = async (nextPercent: number, completed = false) => {
      try {
        const response = await fetch(
          `${apiBaseUrl}/reader/stories/${authorSlug}/${storySlug}/chapters/${chapterSlug}/progress`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "content-type": "application/json",
            },
            body: JSON.stringify({
              completed,
              lastPosition: {
                chapterSlug,
                scrollPercent: nextPercent,
              },
              progressPercent: nextPercent,
            }),
          },
        );

        if (!response.ok) {
          setError(await extractApiError(response, "Unable to save your reading progress."));
          return;
        }

        lastSentProgressRef.current = nextPercent;
      } catch (submissionError) {
        setError(
          submissionError instanceof Error
            ? submissionError.message
            : "Unable to save your reading progress.",
        );
      }
    };

    const scheduleSave = (nextPercent: number) => {
      if (Math.abs(nextPercent - lastSentProgressRef.current) < 10 && nextPercent < 100) {
        return;
      }

      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }

      saveTimerRef.current = window.setTimeout(() => {
        void saveProgress(nextPercent, nextPercent >= 100);
      }, 350);
    };

    const updateProgress = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (scrollHeight <= 0) {
        setProgressPercent(100);
        scheduleSave(100);
        return;
      }

      const nextPercent = Math.max(
        0,
        Math.min(100, Math.round((window.scrollY / scrollHeight) * 100)),
      );

      setProgressPercent(nextPercent);
      scheduleSave(nextPercent);
    };

    void saveProgress(5, false);
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateProgress);

      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [apiBaseUrl, authenticated, authorSlug, chapterSlug, storySlug]);

  if (!authenticated) {
    return (
      <div className="rounded-xl border border-hairline bg-surface-card p-6 text-sm leading-6 text-body">
        <p>
          Sign in to save this chapter, track progress, and resume from the last place you read.
        </p>
        <Button asChild className="mt-4" variant="secondary">
          <Link href="/auth/login">Sign in to track progress</Link>
        </Button>
      </div>
    );
  }

  async function markComplete() {
    setIsCompleting(true);
    setError(null);

    try {
      const response = await fetch(
        `${apiBaseUrl}/reader/stories/${authorSlug}/${storySlug}/chapters/${chapterSlug}/progress`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            completed: true,
            lastPosition: {
              chapterSlug,
              scrollPercent: 100,
            },
            progressPercent: 100,
          }),
        },
      );

      if (!response.ok) {
        setError(await extractApiError(response, "Unable to mark the chapter as complete."));
        return;
      }

      setProgressPercent(100);
      lastSentProgressRef.current = 100;
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to mark the chapter as complete.",
      );
    } finally {
      setIsCompleting(false);
    }
  }

  return (
    <div className="rounded-xl border border-hairline bg-surface-card p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink">Reading progress</p>
          <p className="mt-1 text-sm text-muted">We keep your place synced while you read.</p>
        </div>
        <p className="text-sm font-semibold text-ink">{progressPercent}%</p>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-canvas">
        <div
          className="h-full rounded-full bg-ink transition-[width] duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          disabled={isCompleting || progressPercent >= 100}
          onClick={() => void markComplete()}
        >
          {isCompleting
            ? "Saving..."
            : progressPercent >= 100
              ? "Completed"
              : "Mark chapter complete"}
        </Button>
        <Button asChild variant="secondary">
          <Link href="/continue-reading">Open continue reading</Link>
        </Button>
      </div>
      {error ? <p className="mt-3 text-sm text-error">{error}</p> : null}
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
