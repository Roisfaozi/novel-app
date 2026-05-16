"use client";

import { Button } from "@app/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";

interface ReaderFollowToggleProps {
  apiBaseUrl: string;
  authorSlug: string;
  authenticated: boolean;
  initiallyFollowed: boolean;
  kind: "author" | "story";
  storySlug?: string;
}

export function ReaderFollowToggle({
  apiBaseUrl,
  authorSlug,
  authenticated,
  initiallyFollowed,
  kind,
  storySlug,
}: ReaderFollowToggleProps) {
  const router = useRouter();
  const [isFollowed, setIsFollowed] = useState(initiallyFollowed);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authenticated) {
    return (
      <Button asChild variant="secondary">
        <Link href="/auth/login">{kind === "author" ? "Follow author" : "Follow story"}</Link>
      </Button>
    );
  }

  async function toggleFollow() {
    setIsPending(true);
    setError(null);

    try {
      const resource =
        kind === "author"
          ? `${apiBaseUrl}/reader/authors/${authorSlug}/follow`
          : `${apiBaseUrl}/reader/stories/${authorSlug}/${storySlug}/follow`;
      const response = await fetch(resource, {
        method: isFollowed ? "DELETE" : "POST",
        credentials: "include",
      });

      if (!response.ok) {
        setError(await extractApiError(response, "Unable to update the follow state."));
        return;
      }

      setIsFollowed((previous) => !previous);
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to update the follow state.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button disabled={isPending} onClick={() => void toggleFollow()} variant="secondary">
        {isPending
          ? "Saving..."
          : isFollowed
            ? kind === "author"
              ? "Following author"
              : "Following story"
            : kind === "author"
              ? "Follow author"
              : "Follow story"}
      </Button>
      {error ? <p className="text-sm text-error">{error}</p> : null}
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
