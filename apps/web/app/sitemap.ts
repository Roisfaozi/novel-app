import type { MetadataRoute } from "next";
import {
  getAuthorBySlug,
  getFeaturedGenres,
  getFeaturedTags,
  getHomeStories,
} from "@/lib/public-content";
import { absoluteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const stories = getHomeStories();
  const genres = getFeaturedGenres();
  const tags = getFeaturedTags();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/search") },
  ];

  const authorEntries = stories
    .map((story) => getAuthorBySlug(story.authorSlug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    .map((author) => ({ url: absoluteUrl(`/authors/${author.slug}`) }));

  const storyEntries = stories.flatMap((story) => [
    { url: absoluteUrl(`/stories/${story.authorSlug}/${story.slug}`) },
    ...story.chapters.map((chapter) => ({
      url: absoluteUrl(`/stories/${story.authorSlug}/${story.slug}/chapters/${chapter.slug}`),
    })),
  ]);

  const genreEntries = genres.map((genre) => ({ url: absoluteUrl(`/genres/${genre.slug}`) }));
  const tagEntries = tags.map((tag) => ({ url: absoluteUrl(`/tags/${tag.slug}`) }));

  return [...staticEntries, ...authorEntries, ...storyEntries, ...genreEntries, ...tagEntries];
}
