import type { CurrentUserContext } from "@app/auth";
import type {
  ChapterAccessResult,
  ChapterInput,
  ChapterPublishInput,
  ChapterStatus,
  ReadingProgressInput,
  SearchStoriesQuery,
  StoryInput,
  UserRole,
} from "@app/contracts";
import { Prisma, prisma } from "@app/database";
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { evaluateChapterAccessRules } from "@/story/chapter-access";
import {
  countWords,
  estimateReadingTimeMinutes,
  normalizeSlug,
  resolveChapterSlug,
  resolveStorySlug,
  sanitizeContentHtml,
  toPlainText,
} from "@/story/story.utils";

type CurrentUserOrNull = CurrentUserContext | null;

@Injectable()
export class StoryService {
  async createAuthorProfile(
    currentUser: CurrentUserContext,
    input: {
      penName: string;
      slug: string;
      bio?: string;
      websiteUrl?: string;
      countryCode?: string;
    },
  ) {
    if (currentUser.profile.authorProfile) {
      throw new BadRequestException("Author profile already exists.");
    }

    const slug = normalizeSlug(input.slug);
    await this.ensureAuthorSlugAvailable(slug);

    const authorProfile = await prisma.$transaction(async (tx) => {
      const created = await tx.authorProfile.create({
        data: {
          userId: currentUser.profile.userId,
          penName: input.penName.trim(),
          slug,
          bio: emptyToNull(input.bio),
          websiteUrl: emptyToNull(input.websiteUrl),
          countryCode: emptyToNull(input.countryCode)?.toUpperCase(),
        },
      });

      await tx.userProfile.update({
        where: { userId: currentUser.profile.userId },
        data: { role: "author" },
      });

      await this.createAuditLog(tx, {
        action: "author_profile.created",
        actorUserId: currentUser.profile.userId,
        entityId: created.id,
        entityType: "author_profile",
        metadata: { slug: created.slug },
      });

      return created;
    });

    return { authorProfile };
  }

  async updateAuthorProfile(
    currentUser: CurrentUserContext,
    input: {
      penName: string;
      slug: string;
      bio?: string;
      websiteUrl?: string;
      countryCode?: string;
    },
  ) {
    const authorProfile = await this.requireAuthorProfile(currentUser.profile.userId);
    const slug = normalizeSlug(input.slug);

    if (slug !== authorProfile.slug) {
      await this.ensureAuthorSlugAvailable(slug, authorProfile.id);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.authorProfile.update({
        where: { id: authorProfile.id },
        data: {
          penName: input.penName.trim(),
          slug,
          bio: emptyToNull(input.bio),
          websiteUrl: emptyToNull(input.websiteUrl),
          countryCode: emptyToNull(input.countryCode)?.toUpperCase(),
        },
      });

      await this.createAuditLog(tx, {
        action: "author_profile.updated",
        actorUserId: currentUser.profile.userId,
        entityId: next.id,
        entityType: "author_profile",
        metadata: { slug: next.slug },
      });

      return next;
    });

    return { authorProfile: updated };
  }

  async listAuthorStories(currentUser: CurrentUserContext) {
    const authorProfile = await this.requireAuthorProfile(currentUser.profile.userId);

    const stories = await prisma.story.findMany({
      where: { authorId: authorProfile.id },
      orderBy: [{ updatedAt: "desc" }],
      include: {
        primaryGenre: true,
        storyGenres: { include: { genre: true } },
        storyTags: { include: { tag: true } },
      },
    });

    return { stories };
  }

  async getAuthorDashboardSnapshot(currentUser: CurrentUserContext) {
    const authorProfile = await this.requireAuthorProfile(currentUser.profile.userId);
    const [storiesResponse, metrics] = await Promise.all([
      this.listAuthorStories(currentUser),
      this.getAuthorMetricTotals(authorProfile.id),
    ]);

    return {
      overview: {
        displayName: currentUser.profile.displayName,
        storiesCount: storiesResponse.stories.length,
        totalViews: metrics.views,
        uniqueReaders: metrics.uniqueReaders,
        follows: metrics.follows,
      },
      stories: storiesResponse.stories,
    };
  }

  async getAuthorAnalyticsSnapshot(currentUser: CurrentUserContext) {
    const authorProfile = await this.requireAuthorProfile(currentUser.profile.userId);
    const metrics = await this.getAuthorMetricTotals(authorProfile.id);

    return { analytics: metrics };
  }

  async createStory(currentUser: CurrentUserContext, input: StoryInput) {
    const authorProfile = await this.requireAuthorProfile(currentUser.profile.userId);
    const slug = resolveStorySlug(input);
    await this.ensureStorySlugAvailable(authorProfile.id, slug);
    await this.validateStoryRelations(input);

    const story = await prisma.$transaction(async (tx) => {
      const created = await tx.story.create({
        data: {
          authorId: authorProfile.id,
          title: input.title.trim(),
          slug,
          subtitle: emptyToNull(input.subtitle),
          description: input.description.trim(),
          languageCode: input.languageCode,
          maturityRating: input.maturityRating,
          storyStatus: input.storyStatus,
          publicationStatus: "draft",
          copyrightNotice: emptyToNull(input.copyrightNotice),
          primaryGenreId: input.primaryGenreId || null,
          coverMediaId: input.coverMediaId || null,
        },
      });

      await this.syncStoryGenres(tx, created.id, input.genreIds, input.primaryGenreId ?? null);
      await this.syncStoryTags(tx, created.id, input.tags);
      await this.createAuditLog(tx, {
        action: "story.created",
        actorUserId: currentUser.profile.userId,
        entityId: created.id,
        entityType: "story",
        metadata: {
          slug: created.slug,
          publicationStatus: created.publicationStatus,
        },
      });

      return created;
    });

    return this.getAuthorStory(currentUser, story.id);
  }

  async getAuthorStory(currentUser: CurrentUserContext, storyId: string) {
    const story = await this.requireOwnedStory(currentUser.profile.userId, storyId);
    return { story };
  }

  async updateStory(currentUser: CurrentUserContext, storyId: string, input: StoryInput) {
    const existing = await this.requireOwnedStory(currentUser.profile.userId, storyId);
    const slug = resolveStorySlug(input);

    if (slug !== existing.slug) {
      await this.ensureStorySlugAvailable(existing.authorId, slug, existing.id);
    }

    await this.validateStoryRelations(input);
    const publicationStatus = this.resolvePublicationStatus(existing, input);

    const story = await prisma.$transaction(async (tx) => {
      const updated = await tx.story.update({
        where: { id: existing.id },
        data: {
          title: input.title.trim(),
          slug,
          subtitle: emptyToNull(input.subtitle),
          description: input.description.trim(),
          languageCode: input.languageCode,
          maturityRating: input.maturityRating,
          storyStatus: input.storyStatus,
          publicationStatus,
          copyrightNotice: emptyToNull(input.copyrightNotice),
          primaryGenreId: input.primaryGenreId || null,
          coverMediaId: input.coverMediaId || null,
        },
      });

      await this.syncStoryGenres(tx, updated.id, input.genreIds, input.primaryGenreId ?? null);
      await this.syncStoryTags(tx, updated.id, input.tags);
      await this.createAuditLog(tx, {
        action: "story.updated",
        actorUserId: currentUser.profile.userId,
        entityId: updated.id,
        entityType: "story",
        metadata: {
          slug: updated.slug,
          publicationStatus: updated.publicationStatus,
        },
      });

      return updated;
    });

    return this.getAuthorStory(currentUser, story.id);
  }

  async listAuthorChapters(currentUser: CurrentUserContext, storyId: string) {
    const story = await this.requireOwnedStory(currentUser.profile.userId, storyId);
    const chapters = await prisma.chapter.findMany({
      where: { storyId: story.id },
      orderBy: [{ chapterNumber: "asc" }],
    });

    return { chapters };
  }

  async getAuthorChapter(currentUser: CurrentUserContext, storyId: string, chapterId: string) {
    const chapter = await this.requireOwnedChapter(currentUser.profile.userId, storyId, chapterId);
    return { chapter };
  }

  async createChapter(currentUser: CurrentUserContext, storyId: string, input: ChapterInput) {
    const story = await this.requireOwnedStory(currentUser.profile.userId, storyId);
    await this.validateChapterSchedule(input);

    const prepared = this.prepareChapterContent(input);
    const slug = resolveChapterSlug(input);
    await this.ensureChapterUniqueness(story.id, input.chapterNumber, slug);
    const nextStatus = deriveDraftChapterStatus(input);

    const chapter = await prisma.$transaction(async (tx) => {
      const created = await tx.chapter.create({
        data: {
          storyId: story.id,
          chapterNumber: input.chapterNumber,
          title: input.title.trim(),
          slug,
          summary: emptyToNull(input.summary),
          accessTier: input.accessTier,
          status: nextStatus,
          editorJson: input.editorJson ?? Prisma.JsonNull,
          contentHtml: prepared.contentHtml,
          contentText: prepared.contentText,
          wordCount: prepared.wordCount,
          readingTimeMinutes: prepared.readingTimeMinutes,
          earlyAccessAt: input.earlyAccessAt ?? null,
          publicAt: input.publicAt ?? null,
        },
      });

      await this.refreshStoryCounters(tx, story.id);
      await this.createAuditLog(tx, {
        action: "chapter.created",
        actorUserId: currentUser.profile.userId,
        entityId: created.id,
        entityType: "chapter",
        metadata: { status: created.status, storyId: story.id },
      });

      return created;
    });

    return { chapter };
  }

  async updateChapter(
    currentUser: CurrentUserContext,
    storyId: string,
    chapterId: string,
    input: ChapterInput,
  ) {
    const existing = await this.requireOwnedChapter(currentUser.profile.userId, storyId, chapterId);
    await this.validateChapterSchedule(input);
    const prepared = this.prepareChapterContent(input);
    const slug = resolveChapterSlug(input);

    if (input.chapterNumber !== existing.chapterNumber || slug !== existing.slug) {
      await this.ensureChapterUniqueness(storyId, input.chapterNumber, slug, existing.id);
    }

    const nextStatus = deriveUpdatedChapterStatus(
      existing.status as ChapterStatus,
      input,
      new Date(),
    );

    const chapter = await prisma.$transaction(async (tx) => {
      const updated = await tx.chapter.update({
        where: { id: existing.id },
        data: {
          chapterNumber: input.chapterNumber,
          title: input.title.trim(),
          slug,
          summary: emptyToNull(input.summary),
          accessTier: input.accessTier,
          status: nextStatus,
          editorJson: input.editorJson ?? Prisma.JsonNull,
          contentHtml: prepared.contentHtml,
          contentText: prepared.contentText,
          wordCount: prepared.wordCount,
          readingTimeMinutes: prepared.readingTimeMinutes,
          earlyAccessAt: input.earlyAccessAt ?? null,
          publicAt: input.publicAt ?? null,
          archivedAt: nextStatus === "archived" ? new Date() : null,
        },
      });

      await this.refreshStoryCounters(tx, storyId);
      await this.createAuditLog(tx, {
        action: "chapter.updated",
        actorUserId: currentUser.profile.userId,
        entityId: updated.id,
        entityType: "chapter",
        metadata: { status: updated.status, storyId },
      });

      return updated;
    });

    return { chapter };
  }

  async publishChapter(
    currentUser: CurrentUserContext,
    storyId: string,
    chapterId: string,
    input: ChapterPublishInput,
  ) {
    const existing = await this.requireOwnedChapter(currentUser.profile.userId, storyId, chapterId);

    if (!existing.contentHtml || !existing.contentText) {
      throw new BadRequestException("Chapter content is required before publishing.");
    }

    const now = new Date();
    const status = input.mode === "schedule" ? "scheduled" : "public";

    if (status === "scheduled" && !existing.publicAt && !existing.earlyAccessAt) {
      throw new BadRequestException(
        "Scheduled chapters require early_access_at or public_at before scheduling.",
      );
    }

    const chapter = await prisma.$transaction(async (tx) => {
      const updated = await tx.chapter.update({
        where: { id: existing.id },
        data: {
          status,
          publishedAt: input.mode === "now" ? now : existing.publishedAt,
          publicAt: input.mode === "now" ? now : existing.publicAt,
          archivedAt: null,
        },
      });

      await this.refreshStoryCounters(tx, storyId);
      await this.createAuditLog(tx, {
        action: "chapter.published",
        actorUserId: currentUser.profile.userId,
        entityId: updated.id,
        entityType: "chapter",
        metadata: { mode: input.mode, status: updated.status, storyId },
      });

      return updated;
    });

    return { chapter };
  }

  async archiveChapter(currentUser: CurrentUserContext, storyId: string, chapterId: string) {
    await this.requireOwnedChapter(currentUser.profile.userId, storyId, chapterId);

    const chapter = await prisma.$transaction(async (tx) => {
      const updated = await tx.chapter.update({
        where: { id: chapterId },
        data: {
          status: "archived",
          archivedAt: new Date(),
        },
      });

      await this.refreshStoryCounters(tx, storyId);
      await this.createAuditLog(tx, {
        action: "chapter.archived",
        actorUserId: currentUser.profile.userId,
        entityId: updated.id,
        entityType: "chapter",
        metadata: { storyId },
      });

      return updated;
    });

    return { chapter };
  }

  async getPublicAuthor(authorSlug: string) {
    const author = await prisma.authorProfile.findUnique({
      where: { slug: authorSlug },
      include: {
        userProfile: {
          select: {
            displayName: true,
            username: true,
            bio: true,
            avatarMedia: true,
          },
        },
        stories: {
          where: {
            publicationStatus: "published",
            deletedAt: null,
          },
          include: {
            primaryGenre: true,
            storyTags: { include: { tag: true } },
          },
          orderBy: [{ lastChapterPublicAt: "desc" }, { createdAt: "desc" }],
        },
      },
    });

    if (!author) {
      throw new NotFoundException("Author not found.");
    }

    return { author };
  }

  async getPublicStory(authorSlug: string, storySlug: string) {
    const story = await prisma.story.findFirst({
      where: {
        slug: storySlug,
        author: { slug: authorSlug },
        publicationStatus: "published",
        deletedAt: null,
      },
      include: {
        author: {
          include: {
            userProfile: {
              select: {
                displayName: true,
                username: true,
                avatarMedia: true,
              },
            },
          },
        },
        coverMedia: true,
        primaryGenre: true,
        storyGenres: { include: { genre: true } },
        storyTags: { include: { tag: true } },
        chapters: {
          where: {
            status: { in: ["public", "early_access"] },
          },
          orderBy: [{ chapterNumber: "asc" }],
          select: {
            id: true,
            chapterNumber: true,
            title: true,
            slug: true,
            status: true,
            summary: true,
            readingTimeMinutes: true,
            wordCount: true,
            earlyAccessAt: true,
            publicAt: true,
          },
        },
      },
    });

    if (!story) {
      throw new NotFoundException("Story not found.");
    }

    return { story };
  }

  async getPublicChapter(
    authorSlug: string,
    storySlug: string,
    chapterSlug: string,
    viewer: CurrentUserOrNull,
  ) {
    const chapter = await prisma.chapter.findFirst({
      where: {
        slug: chapterSlug,
        story: {
          slug: storySlug,
          author: { slug: authorSlug },
          publicationStatus: "published",
          deletedAt: null,
        },
      },
      include: {
        story: {
          include: {
            author: {
              include: {
                userProfile: {
                  select: {
                    userId: true,
                    displayName: true,
                    username: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new NotFoundException("Chapter not found.");
    }

    const access = await this.evaluateChapterAccess({
      chapter,
      viewerUserId: viewer?.profile.userId,
      viewerRole: (viewer?.profile.role as UserRole | undefined) ?? null,
      now: new Date(),
    });

    if (!access.allowed && chapter.status !== "early_access") {
      throw new NotFoundException("Chapter not found.");
    }

    return {
      chapter: {
        id: chapter.id,
        title: chapter.title,
        slug: chapter.slug,
        chapterNumber: chapter.chapterNumber,
        summary: chapter.summary,
        status: chapter.status,
        accessTier: chapter.accessTier,
        wordCount: chapter.wordCount,
        readingTimeMinutes: chapter.readingTimeMinutes,
        earlyAccessAt: chapter.earlyAccessAt,
        publicAt: chapter.publicAt,
        publishedAt: chapter.publishedAt,
        story: {
          id: chapter.story.id,
          title: chapter.story.title,
          slug: chapter.story.slug,
          author: {
            slug: chapter.story.author.slug,
            penName: chapter.story.author.penName,
          },
        },
        contentHtml: access.allowed ? chapter.contentHtml : null,
        contentText: access.allowed ? chapter.contentText : null,
      },
      access,
    };
  }

  async listGenres() {
    const genres = await prisma.genre.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return { genres };
  }

  async getGenreFeed(genreSlug: string, limit: number) {
    const genre = await prisma.genre.findUnique({
      where: { slug: genreSlug },
      include: {
        _count: {
          select: {
            stories: {
              where: {
                publicationStatus: "published",
                deletedAt: null,
              },
            },
          },
        },
        stories: {
          where: {
            publicationStatus: "published",
            deletedAt: null,
          },
          include: {
            author: true,
            primaryGenre: true,
            feedScore: true,
            storyTags: { include: { tag: true } },
          },
          orderBy: [{ feedScore: { finalScore: "desc" } }, { lastChapterPublicAt: "desc" }],
          take: limit,
        },
      },
    });

    if (!genre?.isActive) {
      throw new NotFoundException("Genre not found.");
    }

    return { genre, meta: { totalStories: genre._count.stories } };
  }

  async getTagFeed(tagSlug: string, limit: number) {
    const tag = await prisma.tag.findUnique({
      where: { slug: tagSlug },
      include: {
        _count: {
          select: {
            storyTags: {
              where: {
                story: {
                  publicationStatus: "published",
                  deletedAt: null,
                },
              },
            },
          },
        },
        storyTags: {
          where: {
            story: {
              publicationStatus: "published",
              deletedAt: null,
            },
          },
          take: limit,
          include: {
            story: {
              include: {
                author: true,
                primaryGenre: true,
                feedScore: true,
                storyTags: { include: { tag: true } },
              },
            },
          },
          orderBy: [
            {
              story: {
                feedScore: {
                  finalScore: "desc",
                },
              },
            },
          ],
        },
      },
    });

    if (!tag || tag.isBlocked) {
      throw new NotFoundException("Tag not found.");
    }

    return { tag, meta: { totalStories: tag._count.storyTags } };
  }

  async getHomeFeed(limit: number) {
    const stories = await prisma.story.findMany({
      where: {
        publicationStatus: "published",
        deletedAt: null,
      },
      include: {
        author: true,
        primaryGenre: true,
        storyTags: { include: { tag: true } },
        feedScore: true,
      },
      orderBy: [{ feedScore: { finalScore: "desc" } }, { lastChapterPublicAt: "desc" }],
      take: limit,
    });

    return { stories };
  }

  async searchStories(query: SearchStoriesQuery) {
    // Calculate date range
    const updatedSinceDate = query.updatedWithinDays
      ? new Date(Date.now() - query.updatedWithinDays * 24 * 60 * 60 * 1000)
      : undefined;

    // Determine sort order
    const orderByMap = {
      relevance: [{ feedScore: { finalScore: "desc" } }, { lastChapterPublicAt: "desc" }],
      trending: [{ feedScore: { engagementScore: "desc" } }, { feedScore: { finalScore: "desc" } }],
      newest_update: [{ lastChapterPublicAt: "desc" }],
      most_read: [{ feedScore: { engagementScore: "desc" } }],
      completed: [{ storyStatus: "asc" }, { feedScore: { finalScore: "desc" } }],
      updated: [{ feedScore: { finalScore: "desc" } }, { lastChapterPublicAt: "desc" }],
    } as const;

    const sortKey = (query.sort as keyof typeof orderByMap) || "trending";
    const orderBy = orderByMap[sortKey] ?? orderByMap.trending;
    const typedOrderBy = orderBy as Prisma.Enumerable<Prisma.StoryOrderByWithRelationInput>;

    // Build where clause
    const where: Prisma.StoryWhereInput = {
      publicationStatus: "published",
      deletedAt: null,
      ...(query.language && { languageCode: query.language }),
      ...(query.storyStatus && { storyStatus: query.storyStatus }),
      ...(query.maturityRating && { maturityRating: query.maturityRating }),
      ...(query.minChapterCount && {
        publicChapters: { gte: query.minChapterCount },
      }),
      ...(updatedSinceDate && { updatedAt: { gte: updatedSinceDate } }),
      ...(query.genre && { primaryGenre: { slug: query.genre } }),
      ...(query.tag && {
        storyTags: {
          some: {
            tag: { slug: query.tag },
          },
        },
      }),
    };

    // Add containment search if query provided (basic text search)
    if (query.query) {
      where.AND = [
        {
          OR: [
            { title: { contains: query.query, mode: "insensitive" } },
            { description: { contains: query.query, mode: "insensitive" } },
          ],
        },
      ];
    }

    // Pagination
    const skip = query.page ? (query.page - 1) * query.limit : 0;
    const page = query.page || 1;

    const [totalCount, stories] = await prisma.$transaction([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        include: {
          author: true,
          primaryGenre: true,
          storyTags: { include: { tag: true } },
          feedScore: true,
        },
        orderBy: typedOrderBy,
        skip,
        take: query.limit,
      }),
    ]);

    return {
      stories,
      meta: {
        total: totalCount,
        page,
        limit: query.limit,
        totalPages: Math.ceil(totalCount / query.limit),
      },
    };
  }

  async listReaderLibrary(currentUser: CurrentUserContext) {
    const items = await prisma.libraryItem.findMany({
      where: { userId: currentUser.profile.userId },
      orderBy: [{ updatedAt: "desc" }],
      include: {
        story: {
          include: {
            author: true,
            primaryGenre: true,
          },
        },
      },
    });

    const storyIds = items.map((item) => item.storyId);
    const progressEntries =
      storyIds.length > 0
        ? await prisma.readingProgress.findMany({
            where: {
              userId: currentUser.profile.userId,
              storyId: { in: storyIds },
            },
            orderBy: [{ lastReadAt: "desc" }],
            include: {
              chapter: {
                select: {
                  chapterNumber: true,
                  slug: true,
                  title: true,
                },
              },
            },
          })
        : [];

    const latestProgressByStory = new Map<string, (typeof progressEntries)[number]>();

    for (const entry of progressEntries) {
      if (!latestProgressByStory.has(entry.storyId)) {
        latestProgressByStory.set(entry.storyId, entry);
      }
    }

    return {
      items: items.map((item) => {
        const latestProgress = latestProgressByStory.get(item.storyId);

        return {
          status: item.status,
          story: {
            id: item.story.id,
            title: item.story.title,
            slug: item.story.slug,
            description: item.story.description,
            storyStatus: item.story.storyStatus,
            publicChapters: item.story.publicChapters,
            totalChapters: item.story.totalChapters,
            author: {
              penName: item.story.author.penName,
              slug: item.story.author.slug,
            },
            primaryGenre: item.story.primaryGenre,
          },
          latestProgress: latestProgress
            ? {
                chapterNumber: latestProgress.chapter.chapterNumber,
                chapterSlug: latestProgress.chapter.slug,
                chapterTitle: latestProgress.chapter.title,
                completed: latestProgress.completed,
                lastReadAt: latestProgress.lastReadAt,
                progressPercent: Number(latestProgress.progressPercent),
              }
            : null,
        };
      }),
    };
  }

  async listContinueReading(currentUser: CurrentUserContext) {
    const entries = await prisma.readingProgress.findMany({
      where: { userId: currentUser.profile.userId },
      orderBy: [{ lastReadAt: "desc" }],
      include: {
        story: {
          include: {
            author: true,
            primaryGenre: true,
          },
        },
        chapter: {
          select: {
            chapterNumber: true,
            slug: true,
            title: true,
          },
        },
      },
    });

    const latestPerStory = new Map<string, (typeof entries)[number]>();

    for (const entry of entries) {
      if (!latestPerStory.has(entry.storyId)) {
        latestPerStory.set(entry.storyId, entry);
      }
    }

    return {
      items: Array.from(latestPerStory.values()).map((entry) => ({
        story: {
          id: entry.story.id,
          title: entry.story.title,
          slug: entry.story.slug,
          description: entry.story.description,
          storyStatus: entry.story.storyStatus,
          author: {
            penName: entry.story.author.penName,
            slug: entry.story.author.slug,
          },
          primaryGenre: entry.story.primaryGenre,
        },
        chapter: {
          chapterNumber: entry.chapter.chapterNumber,
          slug: entry.chapter.slug,
          title: entry.chapter.title,
        },
        completed: entry.completed,
        lastReadAt: entry.lastReadAt,
        progressPercent: Number(entry.progressPercent),
      })),
    };
  }

  async getReaderStoryState(
    currentUser: CurrentUserContext,
    authorSlug: string,
    storySlug: string,
  ) {
    const story = await this.requirePublishedStoryBySlug(authorSlug, storySlug);

    const [libraryItem, storyFollow, authorFollow, latestProgress] = await Promise.all([
      prisma.libraryItem.findUnique({
        where: {
          userId_storyId: {
            userId: currentUser.profile.userId,
            storyId: story.id,
          },
        },
      }),
      prisma.storyFollow.findUnique({
        where: {
          userId_storyId: {
            userId: currentUser.profile.userId,
            storyId: story.id,
          },
        },
      }),
      prisma.authorFollow.findUnique({
        where: {
          userId_authorId: {
            userId: currentUser.profile.userId,
            authorId: story.authorId,
          },
        },
      }),
      prisma.readingProgress.findFirst({
        where: {
          userId: currentUser.profile.userId,
          storyId: story.id,
        },
        orderBy: [{ lastReadAt: "desc" }],
        include: {
          chapter: {
            select: {
              chapterNumber: true,
              slug: true,
              title: true,
            },
          },
        },
      }),
    ]);

    return {
      state: {
        authorFollowed: Boolean(authorFollow),
        inLibrary: Boolean(libraryItem),
        latestProgress: latestProgress
          ? {
              chapterNumber: latestProgress.chapter.chapterNumber,
              chapterSlug: latestProgress.chapter.slug,
              chapterTitle: latestProgress.chapter.title,
              completed: latestProgress.completed,
              lastReadAt: latestProgress.lastReadAt,
              progressPercent: Number(latestProgress.progressPercent),
            }
          : null,
        storyFollowed: Boolean(storyFollow),
      },
    };
  }

  async addStoryToLibrary(currentUser: CurrentUserContext, authorSlug: string, storySlug: string) {
    const story = await this.requirePublishedStoryBySlug(authorSlug, storySlug);
    const metricDate = toMetricDate(new Date());

    await prisma.$transaction(async (tx) => {
      const existing = await tx.libraryItem.findUnique({
        where: {
          userId_storyId: {
            userId: currentUser.profile.userId,
            storyId: story.id,
          },
        },
      });

      if (existing) {
        await tx.libraryItem.update({
          where: {
            userId_storyId: {
              userId: currentUser.profile.userId,
              storyId: story.id,
            },
          },
          data: {
            status: existing.status === "dropped" ? "saved" : existing.status,
          },
        });
        return;
      }

      await tx.libraryItem.create({
        data: {
          userId: currentUser.profile.userId,
          storyId: story.id,
          status: "saved",
        },
      });

      await tx.storyMetricDaily.upsert({
        where: {
          storyId_metricDate: {
            storyId: story.id,
            metricDate,
          },
        },
        create: {
          storyId: story.id,
          metricDate,
          libraryAdds: 1,
        },
        update: {
          libraryAdds: {
            increment: 1,
          },
        },
      });
    });

    return this.getReaderStoryState(currentUser, authorSlug, storySlug);
  }

  async removeStoryFromLibrary(
    currentUser: CurrentUserContext,
    authorSlug: string,
    storySlug: string,
  ) {
    const story = await this.requirePublishedStoryBySlug(authorSlug, storySlug);

    await prisma.libraryItem.deleteMany({
      where: {
        userId: currentUser.profile.userId,
        storyId: story.id,
      },
    });

    return this.getReaderStoryState(currentUser, authorSlug, storySlug);
  }

  async followStory(currentUser: CurrentUserContext, authorSlug: string, storySlug: string) {
    const story = await this.requirePublishedStoryBySlug(authorSlug, storySlug);
    const metricDate = toMetricDate(new Date());

    await prisma.$transaction(async (tx) => {
      const existing = await tx.storyFollow.findUnique({
        where: {
          userId_storyId: {
            userId: currentUser.profile.userId,
            storyId: story.id,
          },
        },
      });

      if (existing) {
        return;
      }

      await tx.storyFollow.create({
        data: {
          userId: currentUser.profile.userId,
          storyId: story.id,
        },
      });

      await tx.storyMetricDaily.upsert({
        where: {
          storyId_metricDate: {
            storyId: story.id,
            metricDate,
          },
        },
        create: {
          storyId: story.id,
          metricDate,
          follows: 1,
        },
        update: {
          follows: {
            increment: 1,
          },
        },
      });
    });

    return this.getReaderStoryState(currentUser, authorSlug, storySlug);
  }

  async unfollowStory(currentUser: CurrentUserContext, authorSlug: string, storySlug: string) {
    const story = await this.requirePublishedStoryBySlug(authorSlug, storySlug);

    await prisma.storyFollow.deleteMany({
      where: {
        userId: currentUser.profile.userId,
        storyId: story.id,
      },
    });

    return this.getReaderStoryState(currentUser, authorSlug, storySlug);
  }

  async getReaderAuthorState(currentUser: CurrentUserContext, authorSlug: string) {
    const author = await this.requirePublicAuthorBySlug(authorSlug);
    const follow = await prisma.authorFollow.findUnique({
      where: {
        userId_authorId: {
          userId: currentUser.profile.userId,
          authorId: author.id,
        },
      },
    });

    return {
      state: {
        authorFollowed: Boolean(follow),
      },
    };
  }

  async followAuthor(currentUser: CurrentUserContext, authorSlug: string) {
    const author = await this.requirePublicAuthorBySlug(authorSlug);

    await prisma.authorFollow.upsert({
      where: {
        userId_authorId: {
          userId: currentUser.profile.userId,
          authorId: author.id,
        },
      },
      update: {},
      create: {
        userId: currentUser.profile.userId,
        authorId: author.id,
      },
    });

    return this.getReaderAuthorState(currentUser, authorSlug);
  }

  async unfollowAuthor(currentUser: CurrentUserContext, authorSlug: string) {
    const author = await this.requirePublicAuthorBySlug(authorSlug);

    await prisma.authorFollow.deleteMany({
      where: {
        userId: currentUser.profile.userId,
        authorId: author.id,
      },
    });

    return this.getReaderAuthorState(currentUser, authorSlug);
  }

  async updateReadingProgress(
    currentUser: CurrentUserContext,
    authorSlug: string,
    storySlug: string,
    chapterSlug: string,
    input: ReadingProgressInput,
  ) {
    const chapter = await this.requireReadableChapterBySlug(
      authorSlug,
      storySlug,
      chapterSlug,
      currentUser,
    );
    const now = new Date();
    const metricDate = toMetricDate(now);
    const progressPercent = Number(input.progressPercent.toFixed(2));
    const completed = input.completed || progressPercent >= 100;
    const lastPosition = toJsonInput(input.lastPosition);

    const progress = await prisma.$transaction(async (tx) => {
      const existing = await tx.readingProgress.findUnique({
        where: {
          userId_chapterId: {
            userId: currentUser.profile.userId,
            chapterId: chapter.id,
          },
        },
      });

      const isUniqueViewToday = !existing || !isSameMetricDate(existing.lastReadAt, now);
      const completedNow = completed && !existing?.completed;

      const nextProgress = await tx.readingProgress.upsert({
        where: {
          userId_chapterId: {
            userId: currentUser.profile.userId,
            chapterId: chapter.id,
          },
        },
        update: {
          completed,
          lastPosition,
          lastReadAt: now,
          progressPercent,
        },
        create: {
          chapterId: chapter.id,
          completed,
          lastPosition,
          lastReadAt: now,
          progressPercent,
          storyId: chapter.story.id,
          userId: currentUser.profile.userId,
        },
      });

      await tx.libraryItem.upsert({
        where: {
          userId_storyId: {
            userId: currentUser.profile.userId,
            storyId: chapter.story.id,
          },
        },
        update: {
          status: completed ? "completed" : "reading",
        },
        create: {
          userId: currentUser.profile.userId,
          storyId: chapter.story.id,
          status: completed ? "completed" : "reading",
        },
      });

      if (isUniqueViewToday) {
        await tx.chapterMetricDaily.upsert({
          where: {
            chapterId_metricDate: {
              chapterId: chapter.id,
              metricDate,
            },
          },
          create: {
            chapterId: chapter.id,
            metricDate,
            avgProgressPercent: progressPercent,
            uniqueReaders: 1,
            views: 1,
          },
          update: {
            uniqueReaders: {
              increment: 1,
            },
            views: {
              increment: 1,
            },
          },
        });

        await tx.storyMetricDaily.upsert({
          where: {
            storyId_metricDate: {
              storyId: chapter.story.id,
              metricDate,
            },
          },
          create: {
            storyId: chapter.story.id,
            metricDate,
            uniqueReaders: 1,
            views: 1,
          },
          update: {
            uniqueReaders: {
              increment: 1,
            },
            views: {
              increment: 1,
            },
          },
        });
      }

      if (completedNow) {
        await tx.chapterMetricDaily.upsert({
          where: {
            chapterId_metricDate: {
              chapterId: chapter.id,
              metricDate,
            },
          },
          create: {
            chapterId: chapter.id,
            metricDate,
            avgProgressPercent: progressPercent,
            completions: 1,
          },
          update: {
            completions: {
              increment: 1,
            },
          },
        });

        await tx.storyMetricDaily.upsert({
          where: {
            storyId_metricDate: {
              storyId: chapter.story.id,
              metricDate,
            },
          },
          create: {
            chapterCompletions: 1,
            metricDate,
            storyId: chapter.story.id,
          },
          update: {
            chapterCompletions: {
              increment: 1,
            },
          },
        });
      }

      return nextProgress;
    });

    return {
      progress: {
        chapterId: progress.chapterId,
        completed: progress.completed,
        lastReadAt: progress.lastReadAt,
        progressPercent: Number(progress.progressPercent),
        storyId: progress.storyId,
      },
    };
  }

  async evaluateChapterAccess(input: {
    chapter: {
      status: string;
      earlyAccessAt: Date | null;
      story: {
        authorId: string;
        author: {
          userProfile: {
            userId: string;
          };
        };
      };
    };
    now: Date;
    viewerRole: UserRole | null;
    viewerUserId?: string;
  }): Promise<ChapterAccessResult> {
    const { chapter } = input;
    const canCheckSubscriptions =
      Boolean(input.viewerUserId) &&
      input.viewerRole !== "admin" &&
      input.viewerRole !== "moderator" &&
      chapter.story.author.userProfile.userId !== input.viewerUserId &&
      chapter.status === "early_access" &&
      Boolean(chapter.earlyAccessAt && chapter.earlyAccessAt <= input.now);

    const hasAccess = canCheckSubscriptions
      ? await this.hasActiveAuthorAccess(
          input.viewerUserId as string,
          chapter.story.authorId,
          input.now,
        )
      : false;

    return evaluateChapterAccessRules({
      authorUserId: chapter.story.author.userProfile.userId,
      chapterStatus: chapter.status,
      earlyAccessAt: chapter.earlyAccessAt,
      now: input.now,
      viewerHasActiveAuthorAccess: hasAccess,
      viewerRole: input.viewerRole,
      viewerUserId: input.viewerUserId,
    });
  }

  private async requirePublicAuthorBySlug(authorSlug: string) {
    const author = await prisma.authorProfile.findUnique({
      where: { slug: authorSlug },
      select: {
        id: true,
        slug: true,
        userId: true,
      },
    });

    if (!author) {
      throw new NotFoundException("Author not found.");
    }

    return author;
  }

  private async requirePublishedStoryBySlug(authorSlug: string, storySlug: string) {
    const story = await prisma.story.findFirst({
      where: {
        slug: storySlug,
        author: { slug: authorSlug },
        publicationStatus: "published",
        deletedAt: null,
      },
      include: {
        author: {
          include: {
            userProfile: {
              select: {
                userId: true,
              },
            },
          },
        },
      },
    });

    if (!story) {
      throw new NotFoundException("Story not found.");
    }

    return story;
  }

  private async requireReadableChapterBySlug(
    authorSlug: string,
    storySlug: string,
    chapterSlug: string,
    currentUser: CurrentUserContext,
  ) {
    const chapter = await prisma.chapter.findFirst({
      where: {
        slug: chapterSlug,
        story: {
          slug: storySlug,
          author: { slug: authorSlug },
          publicationStatus: "published",
          deletedAt: null,
        },
      },
      include: {
        story: {
          include: {
            author: {
              include: {
                userProfile: {
                  select: {
                    userId: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new NotFoundException("Chapter not found.");
    }

    const access = await this.evaluateChapterAccess({
      chapter,
      now: new Date(),
      viewerRole: currentUser.profile.role as UserRole,
      viewerUserId: currentUser.profile.userId,
    });

    if (!access.allowed) {
      throw new ForbiddenException("This chapter is not available to this reader.");
    }

    return chapter;
  }

  private async requireAuthorProfile(userId: string) {
    const authorProfile = await prisma.authorProfile.findUnique({
      where: { userId },
    });

    if (!authorProfile) {
      throw new ForbiddenException("Author profile is required.");
    }

    return authorProfile;
  }

  private async requireOwnedStory(userId: string, storyId: string) {
    const authorProfile = await this.requireAuthorProfile(userId);
    const story = await prisma.story.findFirst({
      where: {
        id: storyId,
        authorId: authorProfile.id,
      },
      include: {
        primaryGenre: true,
        storyGenres: { include: { genre: true } },
        storyTags: { include: { tag: true } },
      },
    });

    if (!story) {
      throw new NotFoundException("Story not found.");
    }

    return story;
  }

  private async requireOwnedChapter(userId: string, storyId: string, chapterId: string) {
    await this.requireOwnedStory(userId, storyId);
    const chapter = await prisma.chapter.findFirst({
      where: {
        id: chapterId,
        storyId,
      },
    });

    if (!chapter) {
      throw new NotFoundException("Chapter not found.");
    }

    return chapter;
  }

  private prepareChapterContent(input: ChapterInput) {
    const contentHtml = sanitizeContentHtml(input.contentHtml);
    const contentText = toPlainText(contentHtml);
    const wordCount = countWords(contentText);
    const readingTimeMinutes = estimateReadingTimeMinutes(wordCount);

    return {
      contentHtml: contentHtml || null,
      contentText: contentText || null,
      wordCount,
      readingTimeMinutes,
    };
  }

  private async validateStoryRelations(input: StoryInput) {
    if (input.primaryGenreId) {
      const primaryGenre = await prisma.genre.findUnique({
        where: { id: input.primaryGenreId },
        select: { id: true, isActive: true },
      });

      if (!primaryGenre?.isActive) {
        throw new BadRequestException("Primary genre is invalid.");
      }
    }

    if (input.genreIds.length > 0) {
      const genres = await prisma.genre.findMany({
        where: { id: { in: input.genreIds }, isActive: true },
        select: { id: true },
      });

      if (genres.length !== new Set(input.genreIds).size) {
        throw new BadRequestException("One or more genres are invalid.");
      }
    }

    if (input.tags.length > 0) {
      const blockedTags = await prisma.tag.findMany({
        where: {
          slug: {
            in: input.tags.map((tag) => normalizeSlug(tag)),
          },
          isBlocked: true,
        },
        select: { slug: true },
      });

      if (blockedTags.length > 0) {
        throw new BadRequestException("Blocked tags cannot be assigned.");
      }
    }
  }

  private resolvePublicationStatus(
    existing: {
      publicationStatus: string;
      publicChapters: number;
    },
    input: StoryInput,
  ) {
    if (input.publicationStatus !== "published") {
      return input.publicationStatus;
    }

    const hasRequiredMetadata = Boolean(
      input.title.trim() &&
        input.description.trim() &&
        input.primaryGenreId &&
        (input.genreIds.length > 0 || input.primaryGenreId),
    );

    if (!hasRequiredMetadata) {
      throw new BadRequestException(
        "Stories need title, description, and genre metadata before publishing.",
      );
    }

    if (existing.publicChapters === 0) {
      throw new BadRequestException("Stories need at least one public chapter before publishing.");
    }

    return "published";
  }

  private async ensureAuthorSlugAvailable(slug: string, excludeId?: string) {
    const existing = await prisma.authorProfile.findFirst({
      where: {
        slug,
        id: excludeId ? { not: excludeId } : undefined,
      },
      select: { id: true },
    });

    if (existing) {
      throw new BadRequestException("Author slug is already in use.");
    }
  }

  private async ensureStorySlugAvailable(authorId: string, slug: string, excludeId?: string) {
    const existing = await prisma.story.findFirst({
      where: {
        authorId,
        slug,
        id: excludeId ? { not: excludeId } : undefined,
      },
      select: { id: true },
    });

    if (existing) {
      throw new BadRequestException("Story slug is already in use for this author.");
    }
  }

  private async ensureChapterUniqueness(
    storyId: string,
    chapterNumber: number,
    slug: string,
    excludeId?: string,
  ) {
    const conflicts = await prisma.chapter.findFirst({
      where: {
        storyId,
        id: excludeId ? { not: excludeId } : undefined,
        OR: [{ chapterNumber }, { slug }],
      },
      select: { id: true, chapterNumber: true, slug: true },
    });

    if (!conflicts) {
      return;
    }

    if (conflicts.chapterNumber === chapterNumber) {
      throw new BadRequestException("Chapter number already exists for this story.");
    }

    throw new BadRequestException("Chapter slug already exists for this story.");
  }

  private async validateChapterSchedule(input: ChapterInput) {
    if (input.earlyAccessAt && input.publicAt && input.publicAt < input.earlyAccessAt) {
      throw new BadRequestException("public_at must be equal to or later than early_access_at.");
    }
  }

  private async hasActiveAuthorAccess(readerUserId: string, authorId: string, now: Date) {
    const [subscription, grant] = await Promise.all([
      prisma.authorSubscription.findFirst({
        where: {
          readerUserId,
          authorId,
          status: { in: ["trialing", "active", "past_due"] },
          OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gte: now } }],
        },
        select: { id: true },
      }),
      prisma.authorSubscriberGrant.findFirst({
        where: {
          readerUserId,
          authorId,
          active: true,
          OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
        },
        select: { id: true },
      }),
    ]);

    return Boolean(subscription || grant);
  }

  private async syncStoryGenres(
    tx: Prisma.TransactionClient,
    storyId: string,
    genreIds: string[],
    primaryGenreId: string | null,
  ) {
    const uniqueGenreIds = Array.from(
      new Set(primaryGenreId ? [primaryGenreId, ...genreIds] : genreIds),
    );

    await tx.storyGenre.deleteMany({ where: { storyId } });

    if (uniqueGenreIds.length === 0) {
      return;
    }

    await tx.storyGenre.createMany({
      data: uniqueGenreIds.map((genreId) => ({
        storyId,
        genreId,
        isPrimary: genreId === primaryGenreId,
      })),
    });
  }

  private async syncStoryTags(tx: Prisma.TransactionClient, storyId: string, tags: string[]) {
    const normalizedTags = Array.from(
      new Set(tags.map((tag) => normalizeSlug(tag)).filter(Boolean)),
    );

    await tx.storyTag.deleteMany({ where: { storyId } });

    if (normalizedTags.length === 0) {
      return;
    }

    const tagRecords = await Promise.all(
      normalizedTags.map((slug) =>
        tx.tag.upsert({
          where: { slug },
          update: {
            usageCount: {
              increment: 1,
            },
          },
          create: {
            slug,
            name: slug.replace(/-/g, " "),
            usageCount: 1,
          },
        }),
      ),
    );

    await tx.storyTag.createMany({
      data: tagRecords.map((tag) => ({
        storyId,
        tagId: tag.id,
      })),
    });
  }

  private async refreshStoryCounters(tx: Prisma.TransactionClient, storyId: string) {
    const chapters = await tx.chapter.findMany({
      where: { storyId },
      select: {
        status: true,
        wordCount: true,
        publicAt: true,
        earlyAccessAt: true,
      },
    });

    const publicChapters = chapters.filter((chapter) => chapter.status === "public");
    const visibleChapters = chapters.filter((chapter) =>
      ["public", "early_access"].includes(chapter.status),
    );

    await tx.story.update({
      where: { id: storyId },
      data: {
        totalChapters: chapters.length,
        publicChapters: publicChapters.length,
        totalWords: chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0),
        lastChapterPublicAt:
          publicChapters
            .map((chapter) => chapter.publicAt)
            .filter((value): value is Date => Boolean(value))
            .sort((a, b) => b.getTime() - a.getTime())[0] ?? null,
        lastChapterAnyVisibleAt:
          visibleChapters
            .map((chapter) => chapter.publicAt ?? chapter.earlyAccessAt)
            .filter((value): value is Date => Boolean(value))
            .sort((a, b) => b.getTime() - a.getTime())[0] ?? null,
      },
    });
  }

  private async createAuditLog(
    tx: Prisma.TransactionClient,
    input: {
      action: string;
      actorUserId?: string;
      entityId?: string;
      entityType?: string;
      metadata?: Prisma.InputJsonValue;
    },
  ) {
    await tx.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityId: input.entityId ?? null,
        entityType: input.entityType ?? null,
        metadata: input.metadata ?? Prisma.JsonNull,
      },
    });
  }

  // Feed Score Calculation Job
  async calculateFeedScores() {
    const stories = await prisma.story.findMany({
      where: { publicationStatus: "published", deletedAt: null },
      include: {
        metricDaily: true,
        author: true,
      },
    });

    const now = new Date();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    for (const story of stories) {
      // Calculate Recency Score (0-1): based on last chapter published
      const lastChapterAge = story.lastChapterPublicAt
        ? (now.getTime() - story.lastChapterPublicAt.getTime()) / (30 * 24 * 60 * 60 * 1000)
        : 999;
      const recencyScore = Math.max(0, Math.min(1, 1 - lastChapterAge / 30));

      // Calculate Engagement Score (0-1): based on recent daily metrics
      const recentMetrics = story.metricDaily.filter(
        (m) => new Date(m.metricDate) >= thirtyDaysAgo,
      );
      const totalViews = recentMetrics.reduce((sum, m) => sum + m.views, 0);
      const totalLibraryAdds = recentMetrics.reduce((sum, m) => sum + m.libraryAdds, 0);
      const totalFollows = recentMetrics.reduce((sum, m) => sum + m.follows, 0);
      const totalCompletions = recentMetrics.reduce((sum, m) => sum + m.chapterCompletions, 0);

      // Normalized engagement
      const maxViews = 10000; // Normalize to 10k views as baseline
      const engagementScore = Math.min(
        1,
        (totalViews + totalLibraryAdds * 10 + totalFollows * 50) / maxViews,
      );

      // Calculate Completion Score (0-1): percentage of chapters read to completion
      const completionRatio = story.totalChapters > 0 ? totalCompletions / story.totalChapters : 0;
      const completionScore = Math.min(1, completionRatio);

      // Calculate Subscriber Conversion Score (0-1): based on monetization conversions
      const conversionMetrics = recentMetrics.reduce((sum, m) => sum + m.authorPassConversions, 0);
      const subscriberConversionScore = Math.min(1, conversionMetrics / 100);

      // Calculate Author Consistency Score (0-1): based on update frequency
      const updateFrequency = recentMetrics.length > 0 ? recentMetrics.length / 30 : 0;
      const authorConsistencyScore = Math.min(1, updateFrequency);

      // Genre Match Base Score (0-1): simplified genre boost
      const genreMatchBaseScore = 0.5; // Will be personalized in advanced features

      // Calculate Final Score (0-100): weighted combination
      const finalScore = Math.min(
        100,
        recencyScore * 15 +
          engagementScore * 30 +
          completionScore * 15 +
          subscriberConversionScore * 10 +
          authorConsistencyScore * 15 +
          genreMatchBaseScore * 15,
      );

      // Upsert or create feed score
      await prisma.storyFeedScore.upsert({
        where: { storyId: story.id },
        update: {
          recencyScore: new Prisma.Decimal(recencyScore),
          engagementScore: new Prisma.Decimal(engagementScore),
          completionScore: new Prisma.Decimal(completionScore),
          subscriberConversionScore: new Prisma.Decimal(subscriberConversionScore),
          authorConsistencyScore: new Prisma.Decimal(authorConsistencyScore),
          genreMatchBaseScore: new Prisma.Decimal(genreMatchBaseScore),
          finalScore: new Prisma.Decimal(finalScore),
          calculatedAt: now,
        },
        create: {
          storyId: story.id,
          recencyScore: new Prisma.Decimal(recencyScore),
          engagementScore: new Prisma.Decimal(engagementScore),
          completionScore: new Prisma.Decimal(completionScore),
          subscriberConversionScore: new Prisma.Decimal(subscriberConversionScore),
          authorConsistencyScore: new Prisma.Decimal(authorConsistencyScore),
          genreMatchBaseScore: new Prisma.Decimal(genreMatchBaseScore),
          finalScore: new Prisma.Decimal(finalScore),
          calculatedAt: now,
        },
      });
    }

    return { calculated: stories.length };
  }

  private async getAuthorMetricTotals(authorId: string) {
    const metrics = await prisma.storyMetricDaily.aggregate({
      where: {
        story: {
          authorId,
        },
      },
      _sum: {
        chapterCompletions: true,
        follows: true,
        libraryAdds: true,
        uniqueReaders: true,
        views: true,
      },
    });

    return {
      chapterCompletions: metrics._sum.chapterCompletions ?? 0,
      follows: metrics._sum.follows ?? 0,
      libraryAdds: metrics._sum.libraryAdds ?? 0,
      uniqueReaders: metrics._sum.uniqueReaders ?? 0,
      views: metrics._sum.views ?? 0,
    };
  }
}

function emptyToNull(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function deriveDraftChapterStatus(input: ChapterInput): ChapterStatus {
  return input.earlyAccessAt || input.publicAt ? "scheduled" : "draft";
}

function deriveUpdatedChapterStatus(
  currentStatus: ChapterStatus,
  input: ChapterInput,
  now: Date,
): ChapterStatus {
  if (currentStatus === "blocked") {
    return "blocked";
  }

  if (currentStatus === "archived") {
    return currentStatus;
  }

  if (currentStatus === "public") {
    return "public";
  }

  if (currentStatus === "early_access") {
    if (input.publicAt && input.publicAt <= now) {
      return "public";
    }

    return "early_access";
  }

  return input.earlyAccessAt || input.publicAt ? "scheduled" : "draft";
}

function toMetricDate(input: Date) {
  return new Date(Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()));
}

function isSameMetricDate(left: Date, right: Date) {
  return (
    left.getUTCFullYear() === right.getUTCFullYear() &&
    left.getUTCMonth() === right.getUTCMonth() &&
    left.getUTCDate() === right.getUTCDate()
  );
}

function toJsonInput(value: ReadingProgressInput["lastPosition"]) {
  if (!value) {
    return Prisma.JsonNull;
  }

  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
