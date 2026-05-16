export interface DashboardStorySummary {
  chapterCount: number;
  id: string;
  lastUpdated: string;
  status: string;
  title: string;
}

export interface DashboardChapterSummary {
  accessTier?: "author_pass" | "public";
  chapterNumber: number;
  editorHtml?: string;
  editorJson?: unknown;
  earlyAccessAt?: string;
  id: string;
  slug?: string;
  publicAt?: string;
  status: string;
  summary?: string;
  title: string;
  wordCount: number;
}

export interface DashboardStoryDetail extends DashboardStorySummary {
  chapters: DashboardChapterSummary[];
  copyrightNotice?: string;
  description: string;
  genreLabel: string;
  genreIds?: string[];
  languageCode?: string;
  maturityRating?: string;
  primaryGenreId?: string | null;
  publicationStatus?: string;
  slug?: string;
  synopsis: string;
  subtitle?: string;
  tags?: string[];
}

export const dashboardStories: DashboardStoryDetail[] = [
  {
    id: "city-beneath-glass",
    title: "The City Beneath Glass",
    status: "Ongoing",
    chapterCount: 12,
    lastUpdated: "2 days ago",
    genreLabel: "Fantasy",
    languageCode: "en",
    maturityRating: "teen",
    publicationStatus: "draft",
    slug: "the-city-beneath-glass",
    synopsis: "A river-ruled city heir tries to keep a vanishing capital alive.",
    subtitle: "A drowned capital bargain",
    description:
      "Liora inherits a dusk-only city and must turn a haunted civic pact into something survivable before dawn takes everything.",
    tags: ["river pact", "heir fantasy", "city magic"],
    chapters: [
      {
        accessTier: "public",
        id: "gate-at-dusk",
        chapterNumber: 1,
        editorHtml:
          "<p>Liora reached the river gate while the glass towers still held the last blue of evening. Every bell in the drowned quarter was silent, which meant the city had started listening.</p><p>When the ferryman offered no greeting, she understood the summons had come from deeper than the council chamber. The tide had chosen a witness, and for tonight it had chosen her.</p>",
        earlyAccessAt: "",
        slug: "the-gate-at-dusk",
        status: "Public",
        summary: "Liora receives the city's first warning at the river gate.",
        title: "The Gate at Dusk",
        wordCount: 1780,
        publicAt: "Now",
      },
      {
        accessTier: "public",
        id: "river-keeps-score",
        chapterNumber: 2,
        editorHtml:
          "<p>The river remembered every promise the city had broken. It moved beneath the bridges with the patience of an auditor, touching each pillar as if taking attendance.</p><p>Liora read the ledger marks carved into wet stone and realized her family had been lying about how long the water had been collecting names.</p>",
        earlyAccessAt: "",
        slug: "the-river-keeps-score",
        status: "Public",
        summary: "The city ledger reveals how long the river has been collecting debts.",
        title: "The River Keeps Score",
        wordCount: 2240,
        publicAt: "Now",
      },
      {
        accessTier: "author_pass",
        id: "bargain-under-water",
        chapterNumber: 3,
        editorHtml:
          '<p>Below the market basin, the drowned chapel still held its candles. They burned inside glass lungs fixed to the altar, bright as a bargain nobody had managed to outlive.</p><p>"Ask carefully," the river-wife told her. "The city survives by technicalities now." Liora stepped forward anyway.</p>',
        earlyAccessAt: "In 2 days",
        slug: "a-bargain-under-water",
        status: "Early access",
        summary: "Liora meets the river-wife in a chapel beneath the market basin.",
        title: "A Bargain Under Water",
        wordCount: 2485,
        publicAt: "In 4 days",
      },
    ],
  },
  {
    id: "midnight-platform-waltz",
    title: "Midnight Platform Waltz",
    status: "Completed",
    chapterCount: 18,
    lastUpdated: "1 week ago",
    genreLabel: "Mystery",
    languageCode: "en",
    maturityRating: "general",
    publicationStatus: "published",
    slug: "midnight-platform-waltz",
    synopsis: "A violinist follows a bloodstained ticket into a railway inheritance war.",
    subtitle: "A railway inheritance mystery",
    description:
      "Ezra chases a vanished heiress through rain-soaked stations and elegant conspiracies, one compartment at a time.",
    tags: ["train mystery", "inheritance war"],
    chapters: [
      {
        accessTier: "public",
        id: "the-ticket",
        chapterNumber: 1,
        editorHtml:
          "<p>The ticket appeared in Ezra's violin case after the encore, tucked beneath the velvet with the intimacy of a planted confession.</p><p>It was punched for Platform Nine, midnight departure, no destination listed. On the back, someone had written his name in the hand his mother used only when she wanted forgiveness.</p>",
        earlyAccessAt: "",
        slug: "the-ticket",
        status: "Public",
        summary: "Ezra discovers the ticket that starts the railway inheritance hunt.",
        title: "The Ticket",
        wordCount: 1690,
        publicAt: "Now",
      },
      {
        accessTier: "public",
        id: "platform-nine",
        chapterNumber: 2,
        editorHtml:
          "<p>The station clock stuttered between eleven fifty-nine and midnight like it had forgotten which side of the hour was safer.</p><p>Ezra followed the porter through a corridor reserved for heirs, widows, and men who had already lied once too often.</p>",
        earlyAccessAt: "",
        slug: "platform-nine",
        status: "Public",
        summary: "A hidden corridor pulls Ezra into the inheritance line of fire.",
        title: "Platform Nine",
        wordCount: 2100,
        publicAt: "Now",
      },
    ],
  },
];

export const dashboardAnalytics = {
  totalViews: "18.4k",
  uniqueReaders: "6.2k",
  libraryAdds: "1.1k",
  follows: "842",
  chapterCompletions: "4.7k",
};

export const monetizationSnapshot = {
  status: "Disabled at launch",
  message:
    "Author Pass is prepared in the architecture but checkout stays disabled while STRIPE_ENABLED=false.",
  countryNote:
    "Payout onboarding will only appear in supported countries once monetization is explicitly enabled.",
};

export function getDashboardStory(storyId: string) {
  return dashboardStories.find((story) => story.id === storyId) || null;
}

export function getDashboardChapter(storyId: string, chapterId: string) {
  const story = getDashboardStory(storyId);

  if (!story) {
    return null;
  }

  const chapter = story.chapters.find((entry) => entry.id === chapterId) || null;

  return chapter ? { story, chapter } : null;
}
