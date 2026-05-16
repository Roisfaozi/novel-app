"use client";

import { Button } from "@app/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";

interface ReaderLibraryToggleProps {
  apiBaseUrl: string;
  authorSlug: string;
  authenticated: boolean;
  initiallySaved: boolean;
  storySlug: string;
}

export function ReaderLibraryToggle({
  apiBaseUrl,
  authorSlug,
  authenticated,
  initiallySaved,
  storySlug,
}: ReaderLibraryToggleProps) {
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(initiallySaved);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authenticated) {
    return (
      <Button asChild variant="secondary">
        <Link href="/auth/login">Save to library</Link>
      </Button>
    );
  }

  async function toggleSaved() {
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch(
        `${apiBaseUrl}/reader/stories/${authorSlug}/${storySlug}/library`,
        {
          method: isSaved ? "DELETE" : "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        setError(await extractApiError(response, "Unable to update the library."));
        return;
      }

      setIsSaved((previous) => !previous);
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to update the library.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button disabled={isPending} onClick={() => void toggleSaved()} variant="secondary">
        {isPending ? "Saving..." : isSaved ? "Remove from library" : "Save to library"}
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
