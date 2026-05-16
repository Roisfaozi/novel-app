export interface PublicChapter {
  chapterNumber: number;
  estimatedReadingTime: string;
  excerpt?: string;
  paragraphs?: string[];
  isLocked: boolean;
  isPublic: boolean;
  publishedLabel: string;
  slug: string;
  summary: string;
  title: string;
}

export interface PublicStory {
  authorName: string;
  authorSlug: string;
  chapterCount: number;
  chapters: PublicChapter[];
  coverAccent: string;
  description: string;
  genreLabel: string;
  genreSlug: string;
  hook: string;
  maturityLabel: string;
  slug: string;
  statusLabel: string;
  synopsis: string[];
  tags: { label: string; slug: string }[];
  title: string;
  updatedLabel: string;
}

export interface PublicAuthor {
  bio: string;
  name: string;
  slug: string;
  tagline: string;
}

const AUTHORS: PublicAuthor[] = [
  {
    slug: "kaia-morrow",
    name: "Kaia Morrow",
    tagline: "Writes lush fantasy with sharp political stakes.",
    bio: "Kaia Morrow writes serial fantasy about impossible bargains, ambitious queens, and cities that keep secrets after sundown.",
  },
  {
    slug: "julian-vale",
    name: "Julian Vale",
    tagline: "Specializes in romantic suspense and dangerous promises.",
    bio: "Julian Vale blends slow-burn chemistry with conspiracies, vanished heirs, and late-night train platforms soaked in rain.",
  },
];

const STORIES: PublicStory[] = [
  {
    authorSlug: "kaia-morrow",
    authorName: "Kaia Morrow",
    chapterCount: 12,
    coverAccent: "from-[#f8f9fa] via-[#f5f5f5] to-[#e5e7eb]",
    description:
      "When a mapmaker inherits a city that vanishes at dawn, she must bargain with the river spirit keeping its walls alive.",
    genreLabel: "Fantasy",
    genreSlug: "fantasy",
    hook: "A city disappears every sunrise. One heir refuses to let it go.",
    maturityLabel: "Teen",
    slug: "the-city-beneath-glass",
    statusLabel: "Ongoing",
    synopsis: [
      "Liora Mott expected debt, not a crown. Her estranged aunt leaves behind a canal city that only exists from dusk until first light.",
      "To keep the city alive, Liora must relearn the pact that once tied its marble bridges to a hungry river god.",
      "Every chapter pushes her deeper into a bargain where civic duty, devotion, and betrayal share the same lantern-lit streets.",
    ],
    tags: [
      { label: "river magic", slug: "river-magic" },
      { label: "found legacy", slug: "found-legacy" },
      { label: "slow burn", slug: "slow-burn" },
    ],
    title: "The City Beneath Glass",
    updatedLabel: "2 days ago",
    chapters: [
      {
        chapterNumber: 1,
        estimatedReadingTime: "8 min read",
        paragraphs: [
          "Liora arrived after dusk, carrying a paper map that insisted the station ended in weeds. Instead, she found a gate of mirrored iron and a porter who greeted her as if she had only stepped out for tea.",
          "Below the gate, lanterns moved across dark water. The city rose in silver layers, reflected twice: once in the canal, and once in the fear she had no intention of admitting.",
          "At the mayoral house, a sealed ledger waited with her name stitched into its spine. The first page contained a single sentence: You inherit the city until sunrise proves otherwise.",
        ],
        isLocked: false,
        isPublic: true,
        publishedLabel: "Public now",
        slug: "the-gate-at-dusk",
        summary: "Liora crosses into the impossible city she has inherited.",
        title: "The Gate at Dusk",
      },
      {
        chapterNumber: 2,
        estimatedReadingTime: "11 min read",
        paragraphs: [
          "The council chamber smelled of wet limestone and expensive panic. Eight councilors waited in perfect posture, as though discipline alone could prevent the morning from taking their streets away.",
          "They explained the rules in fragments: no bridge could remain unmapped, no citizen could sleep beyond first light, and no bargain spoken over running water could be withdrawn without blood.",
          "Liora listened, then asked the only useful question. “What happens if I walk away?”",
          "No one answered. Down the corridor, somewhere beyond the shuttered windows, the river laughed.",
        ],
        isLocked: false,
        isPublic: true,
        publishedLabel: "Public now",
        slug: "the-river-keeps-score",
        summary: "The city council reveals the first cost of staying.",
        title: "The River Keeps Score",
      },
      {
        chapterNumber: 3,
        estimatedReadingTime: "10 min read",
        excerpt:
          "The locked third chapter reveals the river god's first direct offer and the memory Liora must surrender to keep the southern district from collapsing.",
        isLocked: true,
        isPublic: false,
        publishedLabel: "Early access",
        slug: "a-bargain-under-water",
        summary: "An early-access chapter where the river god finally names its price.",
        title: "A Bargain Under Water",
      },
    ],
  },
  {
    authorSlug: "julian-vale",
    authorName: "Julian Vale",
    chapterCount: 18,
    coverAccent: "from-[#ffffff] via-[#f5f5f5] to-[#f3f4f6]",
    description:
      "A disgraced violinist uncovers a railway conspiracy while searching for the woman who mailed him a ticket soaked in perfume and blood.",
    genreLabel: "Mystery",
    genreSlug: "mystery",
    hook: "One train ticket. One missing heiress. Too many men with polished shoes.",
    maturityLabel: "General",
    slug: "midnight-platform-waltz",
    statusLabel: "Completed",
    synopsis: [
      "Ezra Vale has sworn off orchestras, headlines, and wealthy patrons. Then a perfumed envelope arrives with a railway ticket and a plea for help.",
      "At every station he uncovers another layer of sabotage, inheritance games, and a woman determined to disappear before her family can sell her future.",
      "The serial moves with elegant, rain-slick momentum from station hotels to midnight conservatories and finally to a platform where every promise comes due.",
    ],
    tags: [
      { label: "romantic suspense", slug: "romantic-suspense" },
      { label: "missing heiress", slug: "missing-heiress" },
      { label: "railway noir", slug: "railway-noir" },
    ],
    title: "Midnight Platform Waltz",
    updatedLabel: "1 week ago",
    chapters: [
      {
        chapterNumber: 1,
        estimatedReadingTime: "7 min read",
        paragraphs: [
          "The train ticket arrived folded inside black stationery, smelling faintly of rose oil and iron. Ezra held it by the corners as if touch alone might explain the brown-red stain near the edge.",
          "There was no signature. Only a departure time, a platform number, and six words inked with disciplined urgency: If you remember me, come alone.",
          "He had spent three years avoiding every room where memory might recognize him first. The station was the one place he should not have gone.",
        ],
        isLocked: false,
        isPublic: true,
        publishedLabel: "Public now",
        slug: "the-ticket",
        summary: "Ezra receives the ticket that draws him back into danger.",
        title: "The Ticket",
      },
      {
        chapterNumber: 2,
        estimatedReadingTime: "9 min read",
        paragraphs: [
          "Platform Nine glittered with rain and expensive shoes. Ezra saw the bodyguard before he saw the woman who had written to him, and he recognized the family's crest before the train announced its delay.",
          "What began as a reunion became a pursuit through a sleeping carriage where every compartment seemed already searched. By dawn he had a stolen ledger, a split lip, and one certainty: someone was selling a future that did not belong to them.",
        ],
        isLocked: false,
        isPublic: true,
        publishedLabel: "Public now",
        slug: "platform-nine",
        summary: "A missed reunion turns into a pursuit through the night train.",
        title: "Platform Nine",
      },
    ],
  },
];

export function getHomeStories(): PublicStory[] {
  return STORIES;
}

export function getFeaturedGenres() {
  const unique = new Map<string, { label: string; slug: string; count: number }>();

  for (const story of STORIES) {
    const current = unique.get(story.genreSlug);
    unique.set(story.genreSlug, {
      label: story.genreLabel,
      slug: story.genreSlug,
      count: (current?.count || 0) + 1,
    });
  }

  return Array.from(unique.values());
}

export function getFeaturedTags() {
  const tagMap = new Map<string, { label: string; slug: string; count: number }>();

  for (const story of STORIES) {
    for (const tag of story.tags) {
      const current = tagMap.get(tag.slug);
      tagMap.set(tag.slug, {
        ...tag,
        count: (current?.count || 0) + 1,
      });
    }
  }

  return Array.from(tagMap.values());
}

export function getAuthorBySlug(authorSlug: string) {
  return AUTHORS.find((author) => author.slug === authorSlug) || null;
}

export function getStoriesByAuthor(authorSlug: string) {
  return STORIES.filter((story) => story.authorSlug === authorSlug);
}

export function getStoryBySlug(authorSlug: string, storySlug: string) {
  return (
    STORIES.find((story) => story.authorSlug === authorSlug && story.slug === storySlug) || null
  );
}

export function getChapterBySlug(authorSlug: string, storySlug: string, chapterSlug: string) {
  const story = getStoryBySlug(authorSlug, storySlug);

  if (!story) {
    return null;
  }

  const chapter = story.chapters.find((entry) => entry.slug === chapterSlug) || null;

  if (!chapter) {
    return null;
  }

  return { story, chapter };
}

export function getGenreBySlug(genreSlug: string) {
  const stories = STORIES.filter((story) => story.genreSlug === genreSlug);

  if (stories.length === 0) {
    return null;
  }

  return {
    slug: genreSlug,
    label: stories[0]?.genreLabel || genreSlug,
    stories,
  };
}

export function getTagBySlug(tagSlug: string) {
  const stories = STORIES.filter((story) => story.tags.some((tag) => tag.slug === tagSlug));

  if (stories.length === 0) {
    return null;
  }

  const tag = stories.flatMap((story) => story.tags).find((entry) => entry.slug === tagSlug);

  return tag
    ? {
        ...tag,
        stories,
      }
    : null;
}

export function searchStories(query: string | undefined) {
  const normalizedQuery = query?.trim().toLowerCase();

  if (!normalizedQuery) {
    return STORIES;
  }

  return STORIES.filter((story) => {
    const haystack = [
      story.title,
      story.authorName,
      story.description,
      story.genreLabel,
      ...story.tags.map((tag) => tag.label),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
