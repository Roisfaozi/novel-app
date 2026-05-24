import type { Metadata } from "next";
import Link from "next/link";
import { getGenres } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Browse Web Novel Genres - NovelHive",
  description:
    "Explore active web novel genres on NovelHive and jump into public stories by category.",
  alternates: {
    canonical: "/genres",
  },
};

export default async function GenresIndexPage() {
  let genres: Awaited<ReturnType<typeof getGenres>> = [];
  try {
    genres = await getGenres();
  } catch (error) {
    console.error("Failed to load genres", error);
  }

  return (
    <div className="container py-12 md:py-24 max-w-4xl mx-auto">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">Browse Genres</h1>
        <p className="text-lg text-muted-foreground">Explore our collection of stories by genre.</p>

        {genres.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 mt-8 rounded-lg bg-surface-variant border border-outline">
            <h2 className="text-xl font-semibold mb-2">No genres found</h2>
            <p className="text-muted-foreground text-center">
              We couldn't find any genres at the moment. Please check back later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-8">
            {genres.map((genre) => (
              <Link
                key={genre.id}
                href={`/genres/${genre.slug}`}
                className="group flex flex-col p-6 rounded-xl border border-outline bg-surface-variant transition-colors hover:bg-surface-variant/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <h3 className="text-lg font-semibold group-hover:underline">{genre.name}</h3>
                <span className="text-sm text-muted-foreground mt-2">
                  Explore {genre.name} stories
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
