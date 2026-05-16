export function SiteFooter() {
  return (
    <footer className="mt-24 bg-surface-dark py-16 text-on-dark-soft">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-6 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <p className="font-display text-2xl font-semibold tracking-[-0.04em] text-on-dark">
            NovelHive
          </p>
          <p className="max-w-sm text-sm leading-6">
            A modern reading home for serialized fiction, early-access chapters, and authors with
            long-form worlds to build.
          </p>
        </div>
        <FooterColumn
          title="Explore"
          links={[
            { href: "/", label: "Home feed" },
            { href: "/search", label: "Search" },
            { href: "/genres/fantasy", label: "Genres" },
          ]}
        />
        <FooterColumn
          title="Authors"
          links={[
            { href: "/authors/kaia-morrow", label: "Kaia Morrow" },
            { href: "/authors/julian-vale", label: "Julian Vale" },
            { href: "/auth/register", label: "Become an author" },
          ]}
        />
        <FooterColumn
          title="Account"
          links={[
            { href: "/auth/login", label: "Sign in" },
            { href: "/auth/register", label: "Create account" },
            { href: "/dashboard", label: "Dashboard" },
          ]}
        />
      </div>
    </footer>
  );
}

function FooterColumn({
  links,
  title,
}: {
  links: Array<{ href: string; label: string }>;
  title: string;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-on-dark">{title}</p>
      <div className="space-y-3 text-sm">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="block transition-colors hover:text-on-dark"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
