"use client";

import { Button, Input } from "@app/ui";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import type { AuthorProfileDraft } from "@/lib/author-dashboard-api";

interface AuthorOnboardingFormProps {
  apiBaseUrl: string;
  initialProfile: AuthorProfileDraft | null;
}

export function AuthorOnboardingForm({ apiBaseUrl, initialProfile }: AuthorOnboardingFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    try {
      const payload = {
        penName: String(formData.get("penName") ?? ""),
        slug: String(formData.get("slug") ?? ""),
        websiteUrl: String(formData.get("websiteUrl") ?? ""),
        bio: String(formData.get("bio") ?? ""),
        countryCode: String(formData.get("countryCode") ?? ""),
      };

      const response = await fetch(`${apiBaseUrl}/author/profile`, {
        method: initialProfile ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setError(await extractApiError(response));
        return;
      }

      startTransition(() => {
        router.push("/dashboard/stories");
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to save the author profile.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      action={handleSubmit}
      className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
    >
      <Field
        defaultValue={initialProfile?.penName ?? ""}
        fieldId="pen-name"
        label="Pen name"
        name="penName"
        placeholder="Kaia Morrow"
      />
      <Field
        defaultValue={initialProfile?.slug ?? ""}
        fieldId="public-slug"
        label="Public slug"
        name="slug"
        placeholder="kaia-morrow"
      />
      <Field
        defaultValue={initialProfile?.websiteUrl ?? ""}
        fieldId="website-url"
        label="Website"
        name="websiteUrl"
        placeholder="https://author.example"
      />
      <Field
        defaultValue={initialProfile?.countryCode ?? ""}
        fieldId="country-code"
        label="Country code"
        name="countryCode"
        placeholder="ID"
      />
      <div className="space-y-2">
        <label className="block text-sm font-medium text-ink" htmlFor="author-bio">
          Bio
        </label>
        <textarea
          defaultValue={initialProfile?.bio ?? ""}
          id="author-bio"
          name="bio"
          className="min-h-36 w-full rounded-md border border-hairline bg-canvas px-3.5 py-3 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          placeholder="Tell readers about your stories, obsessions, and the worlds you love building."
        />
      </div>
      {error ? <p className="text-sm text-error">{error}</p> : null}
      <Button disabled={isPending} type="submit">
        {isPending ? "Saving..." : initialProfile ? "Update author profile" : "Save author profile"}
      </Button>
    </form>
  );
}

function Field({
  defaultValue,
  fieldId,
  label,
  name,
  placeholder,
}: {
  defaultValue?: string;
  fieldId: string;
  label: string;
  name: string;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={fieldId}>
        {label}
      </label>
      <Input defaultValue={defaultValue} id={fieldId} name={name} placeholder={placeholder} />
    </div>
  );
}

async function extractApiError(response: Response) {
  try {
    const body = (await response.json()) as { message?: string | string[] };

    if (Array.isArray(body.message)) {
      return body.message.join(", ");
    }

    return body.message || "Unable to save the author profile.";
  } catch {
    return "Unable to save the author profile.";
  }
}
