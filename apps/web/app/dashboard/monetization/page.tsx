import { DashboardShell } from "@/components/dashboard-shell";
import { getMonetizationSnapshot } from "@/lib/author-dashboard-api";
import { monetizationSnapshot } from "@/lib/author-dashboard-content";

export default async function DashboardMonetizationPage() {
  const { config, plan } = await getMonetizationSnapshot();
  const supportedCountriesLabel =
    config.supportedCountries.length > 0 ? config.supportedCountries.join(", ") : "Not configured";

  return (
    <DashboardShell
      currentPath="/dashboard/monetization"
      subtitle="Stripe-ready architecture exists behind the scenes, but real checkout and onboarding stay disabled at launch."
      title="Monetization"
    >
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Current status
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-[-0.05em] text-ink">
            {config.stripeEnabled ? "Monetization enabled" : monetizationSnapshot.status}
          </h2>
          <p className="mt-4 text-base leading-7 text-body">
            {config.stripeEnabled
              ? "Stripe-backed monetization is enabled in this environment."
              : monetizationSnapshot.message}
          </p>
          <div className="mt-6 rounded-lg bg-surface-card p-5 text-sm text-body">
            <p className="font-medium text-ink">Author Pass plan</p>
            <p className="mt-2">
              {plan
                ? `${plan.name} · ${plan.currency} ${(plan.monthlyPriceCents / 100).toFixed(2)} / month`
                : "No author pass plan has been configured yet."}
            </p>
            {plan?.description ? <p className="mt-2 text-muted">{plan.description}</p> : null}
          </div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface-card p-8 text-base leading-7 text-body">
          <p>{monetizationSnapshot.countryNote}</p>
          <div className="mt-6 rounded-lg bg-canvas p-5">
            <p className="text-sm font-medium text-ink">Environment status</p>
            <p className="mt-2 text-sm text-muted">
              Country support: {config.countryCode ?? "not set"} ·{" "}
              {config.countrySupported ? "eligible" : "not yet supported"}
            </p>
            <p className="mt-2 text-sm text-muted">
              Supported launch countries: {supportedCountriesLabel}
            </p>
            <p className="mt-2 text-sm text-muted">Current backend status: {config.status}</p>
          </div>
          <div className="mt-6 rounded-lg bg-canvas p-5">
            <p className="text-sm font-medium text-ink">Why no real checkout yet?</p>
            <p className="mt-2 text-sm text-muted">
              The product keeps author-pass data models and webhook routes ready, but the frontend
              must not activate real Stripe flows while `STRIPE_ENABLED=false`.
            </p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
