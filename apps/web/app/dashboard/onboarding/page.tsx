import { DashboardShell } from "@/components/dashboard-shell";

export default function DashboardOnboardingPage() {
  return (
    <DashboardShell
      currentPath="/dashboard/onboarding"
      subtitle="The onboarding flow prepares a reader to become an author, choose a pen name, and define their public identity."
      title="Become an author"
    >
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-xl border border-hairline bg-surface-card p-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Step-by-step
          </p>
          <ol className="mt-5 space-y-4 text-base leading-7 text-body">
            <li>1. Pick a pen name and a public slug.</li>
            <li>2. Write a short author bio readers will see on your profile.</li>
            <li>3. Confirm your preferred country and language settings.</li>
            <li>4. Move into the story dashboard and publish your first serial.</li>
          </ol>
        </div>
        <form className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <Field fieldId="pen-name" label="Pen name" placeholder="Kaia Morrow" />
          <Field fieldId="public-slug" label="Public slug" placeholder="kaia-morrow" />
          <Field fieldId="website-url" label="Website" placeholder="https://author.example" />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-ink" htmlFor="author-bio">
              Bio
            </label>
            <textarea
              id="author-bio"
              className="min-h-36 w-full rounded-md border border-hairline bg-canvas px-3.5 py-3 text-base text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
              placeholder="Tell readers about your stories, obsessions, and the worlds you love building."
            />
          </div>
          <button
            className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-on-primary"
            type="button"
          >
            Save author profile
          </button>
        </form>
      </div>
    </DashboardShell>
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
