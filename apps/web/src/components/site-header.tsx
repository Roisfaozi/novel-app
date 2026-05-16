import { getCurrentUserFromHeaders } from "@app/auth";
import { Button } from "@app/ui";
import { headers } from "next/headers";
import Link from "next/link";

export async function SiteHeader() {
  const currentUser = await getCurrentUserFromHeaders(await headers());
  const isAuthor = currentUser?.profile.role === "author";
  const isAdmin = currentUser?.profile.role === "admin";

  return (
    <header className="border-b border-hairline-soft bg-canvas">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="font-display text-2xl font-semibold tracking-[-0.04em] text-ink">
          NovelHive
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <Link href="/" className="transition-colors hover:text-ink">
            Home
          </Link>
          <Link href="/search" className="transition-colors hover:text-ink">
            Search
          </Link>
          <Link href="/genres/fantasy" className="transition-colors hover:text-ink">
            Genres
          </Link>
          {currentUser ? (
            <>
              <Link href="/library" className="transition-colors hover:text-ink">
                Library
              </Link>
              <Link href="/continue-reading" className="transition-colors hover:text-ink">
                Continue Reading
              </Link>
              {isAdmin ? (
                <Link href="/admin" className="transition-colors hover:text-ink">
                  Admin
                </Link>
              ) : null}
              <Link
                href={isAuthor ? "/dashboard" : "/dashboard/onboarding"}
                className="transition-colors hover:text-ink"
              >
                {isAuthor ? "Dashboard" : "Become an author"}
              </Link>
            </>
          ) : null}
        </nav>
        <div className="flex items-center gap-3">
          {currentUser ? (
            <Button asChild variant="secondary">
              <Link href={isAdmin ? "/admin" : isAuthor ? "/dashboard" : "/library"}>
                {isAdmin ? "Admin" : isAuthor ? "Dashboard" : "My Library"}
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/auth/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/register">Start Reading</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
