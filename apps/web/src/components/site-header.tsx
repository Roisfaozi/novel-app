import { Button } from "@app/ui";

export function SiteHeader() {
  return (
    <header className="border-b border-hairline-soft bg-canvas">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
        <a href="/" className="font-display text-2xl font-semibold tracking-[-0.04em] text-ink">
          NovelHive
        </a>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <a href="/" className="transition-colors hover:text-ink">
            Home
          </a>
          <a href="/search" className="transition-colors hover:text-ink">
            Search
          </a>
          <a href="/genres/fantasy" className="transition-colors hover:text-ink">
            Genres
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost">
            <a href="/auth/login">Sign in</a>
          </Button>
          <Button asChild>
            <a href="/auth/register">Start Reading</a>
          </Button>
        </div>
      </div>
    </header>
  );
}
