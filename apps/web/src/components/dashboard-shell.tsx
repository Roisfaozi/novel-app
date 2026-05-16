import { cn } from "@app/ui";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";

const dashboardLinks = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/onboarding", label: "Onboarding" },
  { href: "/dashboard/stories", label: "Stories" },
  { href: "/dashboard/analytics", label: "Analytics" },
  { href: "/dashboard/monetization", label: "Monetization" },
];

export function DashboardShell({
  children,
  currentPath,
  title,
  subtitle,
}: {
  children: ReactNode;
  currentPath: string;
  subtitle: string;
  title: string;
}) {
  return (
    <main className="min-h-screen bg-canvas">
      <SiteHeader />
      <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-12 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            Author dashboard
          </p>
          <nav className="space-y-2 rounded-xl border border-hairline bg-surface-card p-3">
            {dashboardLinks.map((link) => {
              const active = currentPath === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "block rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-canvas text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                      : "text-muted hover:text-ink",
                  )}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </aside>
        <section className="space-y-8">
          <div className="space-y-3">
            <h1 className="font-display text-5xl font-semibold tracking-[-0.06em] text-ink">
              {title}
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-muted">{subtitle}</p>
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
