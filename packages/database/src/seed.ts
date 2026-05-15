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
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
