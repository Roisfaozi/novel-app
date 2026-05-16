"use client";

import {
  CHAPTER_STATUSES,
  PUBLICATION_STATUSES,
  USER_STATUSES,
  type UserStatus,
} from "@app/contracts";
import { Button } from "@app/ui";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";

export function AdminUserStatusForm({
  apiBaseUrl,
  currentStatus,
  userId,
}: {
  apiBaseUrl: string;
  currentStatus: UserStatus | string;
  userId: string;
}) {
  return (
    <InlineMutationForm
      apiBaseUrl={apiBaseUrl}
      buttonLabel="Save status"
      endpoint={`/admin/users/${userId}`}
      payloadKey="status"
      selectOptions={USER_STATUSES}
      value={currentStatus}
    />
  );
}

export function AdminStoryPublicationForm({
  apiBaseUrl,
  currentStatus,
  storyId,
}: {
  apiBaseUrl: string;
  currentStatus: string;
  storyId: string;
}) {
  return (
    <InlineMutationForm
      apiBaseUrl={apiBaseUrl}
      buttonLabel="Save story"
      endpoint={`/admin/stories/${storyId}/publication`}
      payloadKey="publicationStatus"
      selectOptions={PUBLICATION_STATUSES}
      value={currentStatus}
    />
  );
}

export function AdminChapterStatusForm({
  apiBaseUrl,
  chapterId,
  currentStatus,
}: {
  apiBaseUrl: string;
  chapterId: string;
  currentStatus: string;
}) {
  return (
    <InlineMutationForm
      apiBaseUrl={apiBaseUrl}
      buttonLabel="Save chapter"
      endpoint={`/admin/chapters/${chapterId}/status`}
      payloadKey="status"
      selectOptions={CHAPTER_STATUSES}
      value={currentStatus}
    />
  );
}

export function AdminReportStatusForm({
  apiBaseUrl,
  currentStatus,
  reportId,
}: {
  apiBaseUrl: string;
  currentStatus: string;
  reportId: string;
}) {
  return (
    <InlineMutationForm
      apiBaseUrl={apiBaseUrl}
      buttonLabel="Resolve"
      endpoint={`/admin/reports/${reportId}`}
      payloadKey="status"
      selectOptions={["open", "resolved", "dismissed"]}
      value={currentStatus}
    />
  );
}

export function AdminTagBlockForm({
  apiBaseUrl,
  isBlocked,
  tagId,
}: {
  apiBaseUrl: string;
  isBlocked: boolean;
  tagId: string;
}) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/admin/tags/${tagId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          isBlocked: !isBlocked,
          reason: isBlocked ? "admin_unblock" : "admin_block",
        }),
      });

      if (!response.ok) {
        setError(await extractApiError(response));
        return;
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (mutationError) {
      setError(mutationError instanceof Error ? mutationError.message : "Unable to update tag.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button disabled={isPending} onClick={() => void handleToggle()} variant="secondary">
        {isPending ? "Saving..." : isBlocked ? "Unblock tag" : "Block tag"}
      </Button>
      {error ? <p className="text-xs text-error">{error}</p> : null}
    </div>
  );
}

export function AdminGenreForm({
  apiBaseUrl,
  defaultDescription = "",
  defaultName = "",
  defaultParentGenreId = "",
  defaultSlug = "",
  defaultSortOrder = 0,
  defaultStatus = true,
  formId,
  genreId,
  parentOptions,
}: {
  apiBaseUrl: string;
  defaultDescription?: string;
  defaultName?: string;
  defaultParentGenreId?: string;
  defaultSlug?: string;
  defaultSortOrder?: number;
  defaultStatus?: boolean;
  formId: string;
  genreId?: string;
  parentOptions: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    try {
      const payload = {
        name: String(formData.get("name") ?? ""),
        slug: String(formData.get("slug") ?? ""),
        description: String(formData.get("description") ?? ""),
        parentGenreId: String(formData.get("parentGenreId") ?? "") || null,
        sortOrder: Number(formData.get("sortOrder") ?? 0),
        isActive: formData.get("isActive") === "on",
      };

      const response = await fetch(
        `${apiBaseUrl}${genreId ? `/admin/genres/${genreId}` : "/admin/genres"}`,
        {
          method: genreId ? "PATCH" : "POST",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        setError(await extractApiError(response));
        return;
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (mutationError) {
      setError(
        mutationError instanceof Error ? mutationError.message : "Unable to save the genre.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      action={handleSubmit}
      className="space-y-3 rounded-xl border border-hairline bg-canvas p-4"
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Field defaultValue={defaultName} label="Name" name={`name-${formId}`} submitName="name" />
        <Field defaultValue={defaultSlug} label="Slug" name={`slug-${formId}`} submitName="slug" />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-ink" htmlFor={`description-${formId}`}>
          Description
        </label>
        <textarea
          className="min-h-24 w-full rounded-md border border-hairline bg-canvas px-3.5 py-3 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          defaultValue={defaultDescription}
          id={`description-${formId}`}
          name="description"
        />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-ink" htmlFor={`parent-${formId}`}>
            Parent genre
          </label>
          <select
            className="h-11 w-full rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
            defaultValue={defaultParentGenreId}
            id={`parent-${formId}`}
            name="parentGenreId"
          >
            <option value="">No parent</option>
            {parentOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
        <Field
          defaultValue={String(defaultSortOrder)}
          label="Sort order"
          name={`sort-${formId}`}
          submitName="sortOrder"
        />
        <label className="flex items-center gap-3 rounded-md border border-hairline bg-surface-card px-4 py-3 text-sm text-body">
          <input defaultChecked={defaultStatus} name="isActive" type="checkbox" />
          Active genre
        </label>
      </div>
      {error ? <p className="text-xs text-error">{error}</p> : null}
      <Button disabled={isPending} type="submit">
        {isPending ? "Saving..." : genreId ? "Update genre" : "Create genre"}
      </Button>
    </form>
  );
}

function Field({
  defaultValue,
  label,
  name,
  submitName,
}: {
  defaultValue: string;
  label: string;
  name: string;
  submitName?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={name}>
        {label}
      </label>
      <input
        className="h-11 w-full rounded-md border border-hairline bg-canvas px-3.5 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        defaultValue={defaultValue}
        id={name}
        name={submitName ?? label.toLowerCase()}
      />
    </div>
  );
}

function InlineMutationForm({
  apiBaseUrl,
  buttonLabel,
  endpoint,
  payloadKey,
  selectOptions,
  value,
}: {
  apiBaseUrl: string;
  buttonLabel: string;
  endpoint: string;
  payloadKey: string;
  selectOptions: readonly string[];
  value: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    try {
      const nextValue = String(formData.get(payloadKey) ?? value);
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          [payloadKey]: nextValue,
          reason: "admin_console_update",
        }),
      });

      if (!response.ok) {
        setError(await extractApiError(response));
        return;
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (mutationError) {
      setError(
        mutationError instanceof Error ? mutationError.message : "Unable to save moderation state.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <select
          className="h-10 min-w-44 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          defaultValue={value}
          name={payloadKey}
        >
          {selectOptions.map((option) => (
            <option key={option} value={option}>
              {option.replace(/_/g, " ")}
            </option>
          ))}
        </select>
        <Button disabled={isPending} type="submit" variant="secondary">
          {isPending ? "Saving..." : buttonLabel}
        </Button>
      </div>
      {error ? <p className="text-xs text-error">{error}</p> : null}
    </form>
  );
}

async function extractApiError(response: Response) {
  try {
    const body = (await response.json()) as { message?: string | string[] };

    if (Array.isArray(body.message)) {
      return body.message.join(", ");
    }

    return body.message || "Unable to complete the admin action.";
  } catch {
    return "Unable to complete the admin action.";
  }
}
