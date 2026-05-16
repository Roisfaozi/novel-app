import type { CurrentUserContext } from "@app/auth";
import type {
  AdminChapterModerationInput,
  AdminGenreInput,
  AdminListQuery,
  AdminReportResolutionInput,
  AdminStoryModerationInput,
  AdminTagBlockInput,
  AdminUserStatusInput,
} from "@app/contracts";
import { Prisma, prisma } from "@app/database";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { normalizeSlug } from "@/story/story.utils";

@Injectable()
export class AdminService {
  async getDashboardSnapshot() {
    const [totalUsers, disabledUsers, totalStories, hiddenStories, blockedChapters, openReports] =
      await Promise.all([
        prisma.userProfile.count(),
        prisma.userProfile.count({ where: { status: "disabled" } }),
        prisma.story.count({ where: { deletedAt: null } }),
        prisma.story.count({
          where: {
            deletedAt: null,
            publicationStatus: { in: ["hidden", "blocked"] },
          },
        }),
        prisma.chapter.count({ where: { status: "blocked" } }),
        prisma.contentReport.count({ where: { status: "open" } }),
      ]);

    const [recentReports, recentActions] = await Promise.all([
      prisma.contentReport.findMany({
        take: 5,
        orderBy: [{ createdAt: "desc" }],
        include: {
          reporter: {
            select: {
              displayName: true,
              username: true,
            },
          },
        },
      }),
      prisma.moderationAction.findMany({
        take: 5,
        orderBy: [{ createdAt: "desc" }],
        include: {
          moderator: {
            select: {
              displayName: true,
              username: true,
            },
          },
        },
      }),
    ]);

    return {
      summary: {
        totalUsers,
        disabledUsers,
        totalStories,
        hiddenStories,
        blockedChapters,
        openReports,
      },
      recentReports,
      recentActions,
    };
  }

  async listUsers(query: AdminListQuery) {
    const search = query.query?.trim();
    const users = await prisma.userProfile.findMany({
      take: query.limit,
      where: search
        ? {
            OR: [
              { displayName: { contains: search, mode: "insensitive" } },
              { username: { contains: search, mode: "insensitive" } },
              { user: { email: { contains: search, mode: "insensitive" } } },
            ],
          }
        : undefined,
      orderBy: [{ updatedAt: "desc" }],
      include: {
        user: {
          select: {
            email: true,
          },
        },
        authorProfile: {
          select: {
            id: true,
            penName: true,
            slug: true,
          },
        },
      },
    });

    return { users };
  }

  async updateUserStatus(
    currentUser: CurrentUserContext,
    userId: string,
    input: AdminUserStatusInput,
  ) {
    const user = await prisma.userProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            email: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException("User profile not found.");
    }

    if (currentUser.profile.userId === userId && input.status !== "active") {
      throw new BadRequestException("Admins cannot disable or delete their own account.");
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.userProfile.update({
        where: { userId },
        data: { status: input.status },
        include: {
          user: {
            select: {
              email: true,
            },
          },
          authorProfile: {
            select: {
              id: true,
              penName: true,
              slug: true,
            },
          },
        },
      });

      await this.createModerationAction(tx, {
        moderatorUserId: currentUser.profile.userId,
        targetType: "user",
        targetId: userId,
        action: `user.status.${input.status}`,
        reason: emptyToNull(input.reason),
      });

      await this.createAuditLog(tx, {
        actorUserId: currentUser.profile.userId,
        action: "admin.user.status_updated",
        entityType: "user_profile",
        entityId: userId,
        metadata: {
          status: input.status,
          reason: emptyToNull(input.reason),
        },
      });

      return next;
    });

    return { user: updated };
  }

  async listStories(query: AdminListQuery) {
    const search = query.query?.trim();
    const stories = await prisma.story.findMany({
      take: query.limit,
      where: {
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { slug: { contains: search, mode: "insensitive" } },
                { author: { penName: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      orderBy: [{ updatedAt: "desc" }],
      include: {
        author: {
          select: {
            penName: true,
            slug: true,
          },
        },
        primaryGenre: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });

    return { stories };
  }

  async updateStoryModeration(
    currentUser: CurrentUserContext,
    storyId: string,
    input: AdminStoryModerationInput,
  ) {
    const story = await prisma.story.findUnique({
      where: { id: storyId },
      include: {
        author: {
          select: {
            penName: true,
            slug: true,
          },
        },
      },
    });

    if (!story) {
      throw new NotFoundException("Story not found.");
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.story.update({
        where: { id: storyId },
        data: {
          publicationStatus: input.publicationStatus,
          deletedAt: input.publicationStatus === "deleted" ? new Date() : null,
        },
        include: {
          author: {
            select: {
              penName: true,
              slug: true,
            },
          },
          primaryGenre: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      });

      await this.createModerationAction(tx, {
        moderatorUserId: currentUser.profile.userId,
        targetType: "story",
        targetId: storyId,
        action: `story.publication.${input.publicationStatus}`,
        reason: emptyToNull(input.reason),
      });

      await this.createAuditLog(tx, {
        actorUserId: currentUser.profile.userId,
        action: "admin.story.moderated",
        entityType: "story",
        entityId: storyId,
        metadata: {
          publicationStatus: input.publicationStatus,
          reason: emptyToNull(input.reason),
        },
      });

      return next;
    });

    return { story: updated };
  }

  async listChapters(query: AdminListQuery) {
    const search = query.query?.trim();
    const chapters = await prisma.chapter.findMany({
      take: query.limit,
      where: search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { slug: { contains: search, mode: "insensitive" } },
              { story: { title: { contains: search, mode: "insensitive" } } },
              { story: { author: { penName: { contains: search, mode: "insensitive" } } } },
            ],
          }
        : undefined,
      orderBy: [{ updatedAt: "desc" }],
      include: {
        story: {
          select: {
            id: true,
            title: true,
            slug: true,
            author: {
              select: {
                penName: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    return { chapters };
  }

  async updateChapterModeration(
    currentUser: CurrentUserContext,
    chapterId: string,
    input: AdminChapterModerationInput,
  ) {
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        story: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    if (!chapter) {
      throw new NotFoundException("Chapter not found.");
    }

    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.chapter.update({
        where: { id: chapterId },
        data: {
          status: input.status,
          archivedAt: input.status === "archived" ? now : null,
          earlyAccessAt:
            input.status === "early_access"
              ? (chapter.earlyAccessAt ?? now)
              : chapter.earlyAccessAt,
          publicAt: input.status === "public" ? (chapter.publicAt ?? now) : chapter.publicAt,
          publishedAt:
            input.status === "public" ? (chapter.publishedAt ?? now) : chapter.publishedAt,
        },
        include: {
          story: {
            select: {
              id: true,
              title: true,
              slug: true,
              author: {
                select: {
                  penName: true,
                  slug: true,
                },
              },
            },
          },
        },
      });

      await this.refreshStoryCounters(tx, chapter.storyId);

      await this.createModerationAction(tx, {
        moderatorUserId: currentUser.profile.userId,
        targetType: "chapter",
        targetId: chapterId,
        action: `chapter.status.${input.status}`,
        reason: emptyToNull(input.reason),
      });

      await this.createAuditLog(tx, {
        actorUserId: currentUser.profile.userId,
        action: "admin.chapter.moderated",
        entityType: "chapter",
        entityId: chapterId,
        metadata: {
          status: input.status,
          reason: emptyToNull(input.reason),
        },
      });

      return next;
    });

    return { chapter: updated };
  }

  async listReports(query: AdminListQuery) {
    const search = query.query?.trim();
    const reports = await prisma.contentReport.findMany({
      take: query.limit,
      where: search
        ? {
            OR: [
              { reason: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
              { targetType: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: {
        reporter: {
          select: {
            displayName: true,
            username: true,
          },
        },
      },
    });

    return { reports };
  }

  async resolveReport(
    currentUser: CurrentUserContext,
    reportId: string,
    input: AdminReportResolutionInput,
  ) {
    const report = await prisma.contentReport.findUnique({ where: { id: reportId } });

    if (!report) {
      throw new NotFoundException("Report not found.");
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.contentReport.update({
        where: { id: reportId },
        data: {
          status: input.status,
          resolvedAt: input.status === "open" ? null : new Date(),
        },
        include: {
          reporter: {
            select: {
              displayName: true,
              username: true,
            },
          },
        },
      });

      await this.createModerationAction(tx, {
        moderatorUserId: currentUser.profile.userId,
        targetType: "content_report",
        targetId: reportId,
        action: `report.status.${input.status}`,
        reason: emptyToNull(input.reason),
      });

      await this.createAuditLog(tx, {
        actorUserId: currentUser.profile.userId,
        action: "admin.report.updated",
        entityType: "content_report",
        entityId: reportId,
        metadata: {
          status: input.status,
          reason: emptyToNull(input.reason),
        },
      });

      return next;
    });

    return { report: updated };
  }

  async listGenres() {
    const genres = await prisma.genre.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        parentGenre: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    return { genres };
  }

  async createGenre(currentUser: CurrentUserContext, input: AdminGenreInput) {
    const slug = resolveAdminSlug(input.name, input.slug);
    await this.ensureGenreSlugAvailable(slug);

    const genre = await prisma.$transaction(async (tx) => {
      const created = await tx.genre.create({
        data: {
          name: input.name.trim(),
          slug,
          description: emptyToNull(input.description),
          parentGenreId: input.parentGenreId ?? null,
          sortOrder: input.sortOrder,
          isActive: input.isActive,
        },
        include: {
          parentGenre: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      await this.createAuditLog(tx, {
        actorUserId: currentUser.profile.userId,
        action: "admin.genre.created",
        entityType: "genre",
        entityId: created.id,
        metadata: { slug: created.slug },
      });

      return created;
    });

    return { genre };
  }

  async updateGenre(currentUser: CurrentUserContext, genreId: string, input: AdminGenreInput) {
    const existing = await prisma.genre.findUnique({ where: { id: genreId } });

    if (!existing) {
      throw new NotFoundException("Genre not found.");
    }

    const slug = resolveAdminSlug(input.name, input.slug);
    await this.ensureGenreSlugAvailable(slug, genreId);

    const genre = await prisma.$transaction(async (tx) => {
      const next = await tx.genre.update({
        where: { id: genreId },
        data: {
          name: input.name.trim(),
          slug,
          description: emptyToNull(input.description),
          parentGenreId: input.parentGenreId ?? null,
          sortOrder: input.sortOrder,
          isActive: input.isActive,
        },
        include: {
          parentGenre: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      await this.createAuditLog(tx, {
        actorUserId: currentUser.profile.userId,
        action: "admin.genre.updated",
        entityType: "genre",
        entityId: genreId,
        metadata: {
          slug: next.slug,
          isActive: next.isActive,
        },
      });

      return next;
    });

    return { genre };
  }

  async listTags(query: AdminListQuery) {
    const search = query.query?.trim();
    const tags = await prisma.tag.findMany({
      take: query.limit,
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { slug: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: [{ usageCount: "desc" }, { name: "asc" }],
    });

    return { tags };
  }

  async updateTagBlock(currentUser: CurrentUserContext, tagId: string, input: AdminTagBlockInput) {
    const existing = await prisma.tag.findUnique({ where: { id: tagId } });

    if (!existing) {
      throw new NotFoundException("Tag not found.");
    }

    const tag = await prisma.$transaction(async (tx) => {
      const next = await tx.tag.update({
        where: { id: tagId },
        data: { isBlocked: input.isBlocked },
      });

      await this.createModerationAction(tx, {
        moderatorUserId: currentUser.profile.userId,
        targetType: "tag",
        targetId: tagId,
        action: input.isBlocked ? "tag.blocked" : "tag.unblocked",
        reason: emptyToNull(input.reason),
      });

      await this.createAuditLog(tx, {
        actorUserId: currentUser.profile.userId,
        action: "admin.tag.updated",
        entityType: "tag",
        entityId: tagId,
        metadata: {
          isBlocked: input.isBlocked,
          reason: emptyToNull(input.reason),
        },
      });

      return next;
    });

    return { tag };
  }

  async listAuditLogs(query: AdminListQuery) {
    const search = query.query?.trim();
    const logs = await prisma.auditLog.findMany({
      take: query.limit,
      where: search
        ? {
            OR: [
              { action: { contains: search, mode: "insensitive" } },
              { entityType: { contains: search, mode: "insensitive" } },
              { entityId: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: [{ createdAt: "desc" }],
      include: {
        actor: {
          select: {
            displayName: true,
            username: true,
            role: true,
          },
        },
      },
    });

    return { logs };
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

  private async ensureGenreSlugAvailable(slug: string, ignoreGenreId?: string) {
    const existing = await prisma.genre.findUnique({ where: { slug } });

    if (existing && existing.id !== ignoreGenreId) {
      throw new BadRequestException("Genre slug is already in use.");
    }
  }

  private async createModerationAction(
    tx: Prisma.TransactionClient,
    input: {
      moderatorUserId: string;
      targetType: string;
      targetId: string;
      action: string;
      reason?: string | null;
    },
  ) {
    await tx.moderationAction.create({
      data: {
        moderatorUserId: input.moderatorUserId,
        targetType: input.targetType,
        targetId: input.targetId,
        action: input.action,
        reason: input.reason ?? null,
      },
    });
  }

  private async createAuditLog(
    tx: Prisma.TransactionClient,
    input: {
      actorUserId?: string;
      action: string;
      entityType?: string;
      entityId?: string;
      metadata?: Prisma.InputJsonValue;
    },
  ) {
    await tx.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        metadata: input.metadata ?? Prisma.JsonNull,
      },
    });
  }
}

function emptyToNull(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function resolveAdminSlug(name: string, slug?: string | null) {
  return normalizeSlug(slug?.trim() || name.trim());
}
