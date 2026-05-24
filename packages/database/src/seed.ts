import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
}

const SEED_GENRES = [
  { name: "Fantasy", sortOrder: 1 },
  { name: "Romance", sortOrder: 2 },
  { name: "Science Fiction", sortOrder: 3 },
  { name: "Mystery", sortOrder: 4 },
  { name: "Thriller", sortOrder: 5 },
  { name: "Horror", sortOrder: 6 },
  { name: "Action", sortOrder: 7 },
  { name: "Adventure", sortOrder: 8 },
  { name: "Drama", sortOrder: 9 },
  { name: "Comedy", sortOrder: 10 },
  { name: "Historical", sortOrder: 11 },
  { name: "Young Adult", sortOrder: 12 },
  { name: "LitRPG", sortOrder: 13 },
  { name: "Progression Fantasy", sortOrder: 14 },
  { name: "Urban Fantasy", sortOrder: 15 },
  { name: "Paranormal", sortOrder: 16 },
  { name: "Slice of Life", sortOrder: 17 },
];

const SEED_TAGS = [
  "Magic Academy",
  "River Magic",
  "System",
  "Reincarnation",
  "Overpowered Protagonist",
];

async function main() {
  console.log("🌱 Seeding database...");

  // Upsert genres (idempotent)
  for (const genre of SEED_GENRES) {
    await prisma.genre.upsert({
      where: { slug: slugify(genre.name) },
      update: { sortOrder: genre.sortOrder },
      create: {
        name: genre.name,
        slug: slugify(genre.name),
        sortOrder: genre.sortOrder,
      },
    });
  }

  console.log(`✅ Seeded ${SEED_GENRES.length} genres`);

  // Upsert tags
  for (const tag of SEED_TAGS) {
    await prisma.tag.upsert({
      where: { slug: slugify(tag) },
      update: {},
      create: {
        name: tag,
        slug: slugify(tag),
      },
    });
  }
  console.log(`✅ Seeded ${SEED_TAGS.length} tags`);

  // Create an author if not exists
  const authorEmail = "author@novelhive.test";
  let user = await prisma.user.findUnique({ where: { email: authorEmail } });

  if (!user) {
    const userId = crypto.randomUUID();
    user = await prisma.user.create({
      data: {
        id: userId,
        name: "Test Author",
        email: authorEmail,
        emailVerified: true,
        profile: {
          create: {
            displayName: "Test Author",
            username: "testauthor",
            role: "author",
            authorProfile: {
              create: {
                penName: "Test Author",
                slug: "test-author",
                bio: "I write test stories.",
              },
            },
          },
        },
      },
    });
    console.log("✅ Seeded test author user");
  }

  const authorProfile = await prisma.authorProfile.findUnique({
    where: { userId: user.id },
  });

  if (!authorProfile) throw new Error("Author profile not found");

  const primaryGenre = await prisma.genre.findUnique({ where: { slug: "fantasy" } });
  const riverMagicTag = await prisma.tag.findUnique({ where: { slug: "river-magic" } });

  if (!primaryGenre || !riverMagicTag) throw new Error("Required genres/tags not found");

  // Create a story
  const storySlug = "the-river-of-time";
  const existingStory = await prisma.story.findFirst({ where: { slug: storySlug } });

  if (!existingStory) {
    const story = await prisma.story.create({
      data: {
        title: "The River of Time",
        slug: storySlug,
        description: "A fantasy story about river magic and time travel.",
        authorId: authorProfile.id,
        primaryGenreId: primaryGenre.id,
        storyStatus: "ongoing",
        publicationStatus: "published",
        totalChapters: 3,
        publicChapters: 3,
        lastChapterPublicAt: new Date(),
        storyTags: {
          create: [{ tagId: riverMagicTag.id }],
        },
        feedScore: {
          create: {
            finalScore: 100,
          },
        },
      },
    });

    // Create chapters
    for (let i = 1; i <= 3; i++) {
      await prisma.chapter.create({
        data: {
          storyId: story.id,
          chapterNumber: i,
          title: `Chapter ${i}: The Beginning of the River`,
          slug: `chapter-${i}`,
          status: "public",
          accessTier: "public",
          contentHtml: `<p>This is the content of chapter ${i}. It is full of magic and wonder.</p>`,
          contentText: `This is the content of chapter ${i}. It is full of magic and wonder.`,
          wordCount: 15,
          readingTimeMinutes: 1,
          publicAt: new Date(),
          publishedAt: new Date(),
        },
      });
    }
    console.log("✅ Seeded story 'The River of Time' with 3 chapters");
  } else {
    console.log("✅ Story 'The River of Time' already exists");
  }

  console.log("🌱 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
