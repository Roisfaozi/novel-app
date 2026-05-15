import { BookOpen, Pen, Search } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-canvas">
      {/* Hero */}
      <section className="mx-auto max-w-[1200px] px-6 py-24">
        <div className="flex flex-col items-center text-center">
          <h1
            className="text-5xl font-semibold tracking-tight text-ink md:text-7xl"
            style={{ letterSpacing: "-2px" }}
          >
            Your next great story
            <br />
            starts here
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            Discover captivating web novels from talented authors. Read, save, and track your
            favorite stories — all in one place.
          </p>
          <div className="mt-8 flex gap-4">
            <a
              href="/auth/register"
              className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-active"
            >
              Get Started Free
            </a>
            <a
              href="/search"
              className="inline-flex h-10 items-center rounded-md border border-hairline bg-canvas px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
            >
              Browse Stories
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-surface-soft py-24">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2
            className="text-center text-3xl font-semibold tracking-tight text-ink"
            style={{ letterSpacing: "-1px" }}
          >
            Everything you need to enjoy web fiction
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <FeatureCard
              icon={<BookOpen className="h-6 w-6" />}
              title="Discover Stories"
              description="Browse by genre, search by tag, or explore curated feeds. Find your next favorite novel effortlessly."
            />
            <FeatureCard
              icon={<Search className="h-6 w-6" />}
              title="Track Progress"
              description="Save stories to your library, track reading progress, and pick up right where you left off."
            />
            <FeatureCard
              icon={<Pen className="h-6 w-6" />}
              title="Publish Your Work"
              description="Become an author. Write chapters with our rich editor, schedule releases, and build your audience."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface-dark py-16">
        <div className="mx-auto max-w-[1200px] px-6 text-center">
          <p className="text-sm text-on-dark-soft">
            © {new Date().getFullYear()} NovelHive. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg bg-surface-card p-8">
      <div className="mb-4 text-ink">{icon}</div>
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-body">{description}</p>
    </div>
  );
}
