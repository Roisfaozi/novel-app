import type { ReactNode } from "react";

export function PageSection({
  children,
  eyebrow,
  title,
}: {
  children: ReactNode;
  eyebrow?: string;
  title?: string;
}) {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-16 md:py-24">
      {(eyebrow || title) && (
        <div className="mb-10 max-w-3xl space-y-3">
          {eyebrow ? (
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
              {eyebrow}
            </p>
          ) : null}
          {title ? (
            <h2 className="font-display text-4xl font-semibold tracking-[-0.05em] text-ink md:text-5xl">
              {title}
            </h2>
          ) : null}
        </div>
      )}
      {children}
    </section>
  );
}
