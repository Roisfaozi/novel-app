"use client";

import { MATURITY_RATINGS, STORY_STATUSES } from "@app/contracts";
import { Button, Input } from "@app/ui";
import { useRouter } from "next/navigation";
import { startTransition, useMemo, useState } from "react";
import type { GenreOption, StoryEditorRecord } from "@/lib/author-dashboard-api";

interface StoryEditorFormProps {
  apiBaseUrl: string;
  genres: GenreOption[];
  initialStory?: StoryEditorRecord | null;
  mode: "create" | "edit";
}

export function StoryEditorForm({ apiBaseUrl, genres, initialStory, mode }: StoryEditorFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [titlePreview, setTitlePreview] = useState(initialStory?.title ?? "");
  const [descriptionPreview, setDescriptionPreview] = useState(initialStory?.description ?? "");

  const primaryGenreId = initialStory?.primaryGenreId ?? "";
  const tagString = useMemo(() => initialStory?.tags?.join(", ") ?? "", [initialStory?.tags]);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    try {
      const nextPrimaryGenreId = String(formData.get("primaryGenreId") ?? "");
      const payload = {
        title: String(formData.get("title") ?? ""),
        slug: String(formData.get("slug") ?? ""),
        subtitle: String(formData.get("subtitle") ?? ""),
        description: String(formData.get("description") ?? ""),
        languageCode: String(formData.get("languageCode") ?? "") || "en",
        maturityRating: String(formData.get("maturityRating") ?? "") || "general",
        storyStatus: String(formData.get("storyStatus") ?? "") || "draft",
        publicationStatus: initialStory?.publicationStatus ?? "draft",
        copyrightNotice: String(formData.get("copyrightNotice") ?? ""),
        primaryGenreId: nextPrimaryGenreId || null,
        genreIds: nextPrimaryGenreId ? [nextPrimaryGenreId] : [],
        tags: parseTags(String(formData.get("tags") ?? "")),
        coverMediaId: null,
      };

      const endpoint =
        mode === "create"
          ? `${apiBaseUrl}/author/stories`
          : `${apiBaseUrl}/author/stories/${initialStory?.id}`;
      const response = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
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

      const body = (await response.json()) as { story?: { id?: string } };
      const nextStoryId = body.story?.id ?? initialStory?.id;

      startTransition(() => {
        router.push(
          nextStoryId ? `/dashboard/stories/${nextStoryId}/chapters` : "/dashboard/stories",
        );
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Unable to save the story.",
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
        defaultValue={initialStory?.title ?? ""}
        fieldId="story-title"
        label="Title"
        name="title"
        onValueChange={setTitlePreview}
        placeholder="The City Beneath Glass"
      />
      <Field
        defaultValue={initialStory?.slug ?? ""}
        fieldId="story-slug"
        label="Slug"
        name="slug"
        placeholder="the-city-beneath-glass"
      />
      <Field
        defaultValue={initialStory?.subtitle ?? ""}
        fieldId="story-subtitle"
        label="Subtitle"
        name="subtitle"
        placeholder="A drowned capital bargain"
      />

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          defaultValue={primaryGenreId}
          fieldId="primary-genre"
          label="Primary genre"
          name="primaryGenreId"
          options={genres.map((genre) => ({ label: genre.name, value: genre.id }))}
          placeholder="Select a genre"
        />
        <Field
          defaultValue={initialStory?.languageCode ?? "en"}
          fieldId="story-language"
          label="Language"
          name="languageCode"
          placeholder="en"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          defaultValue={initialStory?.maturityRating ?? "general"}
          fieldId="maturity-rating"
          label="Maturity rating"
          name="maturityRating"
          options={MATURITY_RATINGS.map((value) => ({
            label: value.charAt(0).toUpperCase() + value.slice(1),
            value,
          }))}
        />
        <SelectField
          defaultValue={initialStory?.status.toLowerCase() ?? "draft"}
          fieldId="story-status"
          label="Story status"
          name="storyStatus"
          options={STORY_STATUSES.map((value) => ({
            label: value.charAt(0).toUpperCase() + value.slice(1),
            value,
          }))}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-ink" htmlFor="story-description">
          Description
        </label>
        <textarea
          defaultValue={initialStory?.description ?? ""}
          id="story-description"
          name="description"
          className="min-h-40 w-full rounded-md border border-hairline bg-canvas px-3.5 py-3 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          onChange={(event) => setDescriptionPreview(event.target.value)}
        />
      </div>

      <Field
        defaultValue={tagString}
        fieldId="story-tags"
        label="Tags"
        name="tags"
        placeholder="river pact, heir fantasy, city magic"
      />
      <Field
        defaultValue={initialStory?.copyrightNotice ?? ""}
        fieldId="copyright-notice"
        label="Copyright notice"
        name="copyrightNotice"
        placeholder="© 2026 by Pen Name"
      />

      {error ? <p className="text-sm text-error">{error}</p> : null}

      <div className="rounded-xl border border-hairline bg-surface-card p-6">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">Preview</p>
        <div className="mt-4 rounded-xl border border-white/80 bg-canvas p-6">
          <p className="text-sm text-muted">Story card preview</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.05em] text-ink">
            {titlePreview.trim() || "Your title will appear here"}
          </h2>
          <p className="mt-4 text-base leading-7 text-body">
            {descriptionPreview.trim() ||
              "Use a strong premise, a visible genre signal, and a one-sentence hook readers can repeat."}
          </p>
        </div>
      </div>

      <Button disabled={isPending} type="submit">
        {isPending ? "Saving..." : mode === "create" ? "Save draft" : "Save changes"}
      </Button>
    </form>
  );
}

function Field({
  defaultValue,
  fieldId,
  label,
  name,
  onValueChange,
  placeholder,
}: {
  defaultValue?: string;
  fieldId: string;
  label: string;
  name: string;
  onValueChange?: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={fieldId}>
        {label}
      </label>
      <Input
        defaultValue={defaultValue}
        id={fieldId}
        name={name}
        onChange={onValueChange ? (event) => onValueChange(event.target.value) : undefined}
        placeholder={placeholder}
      />
    </div>
  );
}

function SelectField({
  defaultValue,
  fieldId,
  label,
  name,
  options,
  placeholder,
}: {
  defaultValue?: string;
  fieldId: string;
  label: string;
  name: string;
  options: Array<{ label: string; value: string }>;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={fieldId}>
        {label}
      </label>
      <select
        className="h-11 w-full rounded-md border border-hairline bg-canvas px-3.5 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        defaultValue={defaultValue}
        id={fieldId}
        name={name}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function parseTags(input: string) {
  return input
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 10);
}

async function extractApiError(response: Response) {
  try {
    const body = (await response.json()) as { message?: string | string[] };

    if (Array.isArray(body.message)) {
      return body.message.join(", ");
    }

    return body.message || "Unable to save the story.";
  } catch {
    return "Unable to save the story.";
  }
}
