export interface DashboardStorySummary {
  chapterCount: number;
  id: string;
  lastUpdated: string;
  status: string;
  title: string;
}

export interface DashboardChapterSummary {
  chapterNumber: number;
  id: string;
  publicAt?: string;
  status: string;
  title: string;
  wordCount: number;
}

export interface DashboardStoryDetail extends DashboardStorySummary {
  chapters: DashboardChapterSummary[];
  description: string;
  genreLabel: string;
  synopsis: string;
}

export const dashboardStories: DashboardStoryDetail[] = [
  {
    id: "city-beneath-glass",
    title: "The City Beneath Glass",
    status: "Ongoing",
    chapterCount: 12,
    lastUpdated: "2 days ago",
    genreLabel: "Fantasy",
    synopsis: "A river-ruled city heir tries to keep a vanishing capital alive.",
    description:
      "Liora inherits a dusk-only city and must turn a haunted civic pact into something survivable before dawn takes everything.",
    chapters: [
      {
        id: "gate-at-dusk",
        chapterNumber: 1,
        status: "Public",
        title: "The Gate at Dusk",
        wordCount: 1780,
        publicAt: "Now",
      },
      {
        id: "river-keeps-score",
        chapterNumber: 2,
        status: "Public",
        title: "The River Keeps Score",
        wordCount: 2240,
        publicAt: "Now",
      },
      {
        id: "bargain-under-water",
        chapterNumber: 3,
        status: "Early access",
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
    synopsis: "A violinist follows a bloodstained ticket into a railway inheritance war.",
    description:
      "Ezra chases a vanished heiress through rain-soaked stations and elegant conspiracies, one compartment at a time.",
    chapters: [
      {
        id: "the-ticket",
        chapterNumber: 1,
        status: "Public",
        title: "The Ticket",
        wordCount: 1690,
        publicAt: "Now",
      },
      {
        id: "platform-nine",
        chapterNumber: 2,
        status: "Public",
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
