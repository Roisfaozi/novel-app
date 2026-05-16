import { DashboardShell } from "@/components/dashboard-shell";

export default function NewStoryPage() {
  return (
    <DashboardShell
      currentPath="/dashboard/stories"
      subtitle="Set the title, genre, tone, and shelf metadata that shape how readers discover a new serial."
      title="Create a new story"
    >
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <StoryForm />
        <PreviewPanel />
      </div>
    </DashboardShell>
  );
}

function StoryForm() {
  return (
    <form className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
      <Field fieldId="story-title" label="Title" placeholder="The City Beneath Glass" />
      <Field fieldId="story-slug" label="Slug" placeholder="the-city-beneath-glass" />
      <Field fieldId="primary-genre" label="Primary genre" placeholder="Fantasy" />
      <Field fieldId="maturity-rating" label="Maturity rating" placeholder="Teen" />
      <div className="space-y-2">
        <label className="block text-sm font-medium text-ink" htmlFor="story-description">
          Description
        </label>
        <textarea
          id="story-description"
          className="min-h-40 w-full rounded-md border border-hairline bg-canvas px-3.5 py-3 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        />
      </div>
      <button
        className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
        type="button"
      >
        Save draft
      </button>
    </form>
  );
}

function PreviewPanel() {
  return (
    <div className="rounded-xl border border-hairline bg-surface-card p-8">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">Preview</p>
      <div className="mt-6 rounded-xl border border-white/80 bg-canvas p-8">
        <p className="text-sm text-muted">Story card preview</p>
        <h2 className="mt-4 font-display text-4xl font-semibold tracking-[-0.05em] text-ink">
          Your title will appear here
        </h2>
        <p className="mt-4 text-base leading-7 text-body">
          Use a strong premise, a visible genre signal, and a one-sentence hook readers can repeat.
        </p>
      </div>
    </div>
  );
}

function Field({
  fieldId,
  label,
  placeholder,
}: {
  fieldId: string;
  label: string;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        className="h-11 w-full rounded-md border border-hairline bg-canvas px-3.5 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        placeholder={placeholder}
      />
    </div>
  );
}
