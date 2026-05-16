import type { CurrentUserContext } from "@app/auth";
import {
  adminChapterModerationInputSchema,
  adminGenreInputSchema,
  adminListQuerySchema,
  adminReportResolutionInputSchema,
  adminStoryModerationInputSchema,
  adminTagBlockInputSchema,
  adminUserStatusInputSchema,
} from "@app/contracts";
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
// biome-ignore lint/style/useImportType: NestJS DI needs a runtime value for constructor metadata.
import { AdminService } from "@/admin/admin.service";
import { AuthGuard } from "@/auth/auth.guard";
import { CurrentUser } from "@/auth/current-user.decorator";
import { Roles } from "@/auth/roles.decorator";
import { RolesGuard } from "@/auth/roles.guard";
import { parseSchema } from "@/story/story.validation";

@Controller("admin")
@UseGuards(AuthGuard, RolesGuard)
@Roles("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard")
  getDashboard(): Promise<unknown> {
    return this.adminService.getDashboardSnapshot();
  }

  @Get("users")
  listUsers(@Query() query: unknown): Promise<unknown> {
    return this.adminService.listUsers(parseSchema(adminListQuerySchema, query));
  }

  @Patch("users/:userId")
  updateUserStatus(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("userId") userId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.adminService.updateUserStatus(
      currentUser,
      userId,
      parseSchema(adminUserStatusInputSchema, body),
    );
  }

  @Get("stories")
  listStories(@Query() query: unknown): Promise<unknown> {
    return this.adminService.listStories(parseSchema(adminListQuerySchema, query));
  }

  @Patch("stories/:storyId/publication")
  updateStoryModeration(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.adminService.updateStoryModeration(
      currentUser,
      storyId,
      parseSchema(adminStoryModerationInputSchema, body),
    );
  }

  @Get("chapters")
  listChapters(@Query() query: unknown): Promise<unknown> {
    return this.adminService.listChapters(parseSchema(adminListQuerySchema, query));
  }

  @Patch("chapters/:chapterId/status")
  updateChapterModeration(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("chapterId", new ParseUUIDPipe()) chapterId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.adminService.updateChapterModeration(
      currentUser,
      chapterId,
      parseSchema(adminChapterModerationInputSchema, body),
    );
  }

  @Get("reports")
  listReports(@Query() query: unknown): Promise<unknown> {
    return this.adminService.listReports(parseSchema(adminListQuerySchema, query));
  }

  @Patch("reports/:reportId")
  resolveReport(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("reportId", new ParseUUIDPipe()) reportId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.adminService.resolveReport(
      currentUser,
      reportId,
      parseSchema(adminReportResolutionInputSchema, body),
    );
  }

  @Get("genres")
  listGenres(): Promise<unknown> {
    return this.adminService.listGenres();
  }

  @Post("genres")
  createGenre(
    @CurrentUser() currentUser: CurrentUserContext,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.adminService.createGenre(currentUser, parseSchema(adminGenreInputSchema, body));
  }

  @Patch("genres/:genreId")
  updateGenre(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("genreId", new ParseUUIDPipe()) genreId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.adminService.updateGenre(
      currentUser,
      genreId,
      parseSchema(adminGenreInputSchema, body),
    );
  }

  @Get("tags")
  listTags(@Query() query: unknown): Promise<unknown> {
    return this.adminService.listTags(parseSchema(adminListQuerySchema, query));
  }

  @Patch("tags/:tagId")
  updateTagBlock(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("tagId", new ParseUUIDPipe()) tagId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.adminService.updateTagBlock(
      currentUser,
      tagId,
      parseSchema(adminTagBlockInputSchema, body),
    );
  }

  @Get("audit-logs")
  listAuditLogs(@Query() query: unknown): Promise<unknown> {
    return this.adminService.listAuditLogs(parseSchema(adminListQuerySchema, query));
  }
}
