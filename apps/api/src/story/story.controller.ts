import { type CurrentUserContext, getCurrentUserFromHeaders } from "@app/auth";
import {
  authorProfileInputSchema,
  chapterInputSchema,
  chapterPublishInputSchema,
  paginationQuerySchema,
  searchStoriesQuerySchema,
  storyInputSchema,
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
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard } from "@/auth/auth.guard";
import { CurrentUser } from "@/auth/current-user.decorator";
import { Roles } from "@/auth/roles.decorator";
import { RolesGuard } from "@/auth/roles.guard";
// biome-ignore lint/style/useImportType: NestJS DI needs a runtime value for constructor metadata.
import { StoryService } from "@/story/story.service";
import { parseSchema } from "@/story/story.validation";

@Controller()
export class StoryController {
  constructor(private readonly storyService: StoryService) {}

  @Post("author/profile")
  @UseGuards(AuthGuard)
  createAuthorProfile(
    @CurrentUser() currentUser: CurrentUserContext,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storyService.createAuthorProfile(
      currentUser,
      parseSchema(authorProfileInputSchema, body),
    );
  }

  @Patch("author/profile")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  updateAuthorProfile(
    @CurrentUser() currentUser: CurrentUserContext,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storyService.updateAuthorProfile(
      currentUser,
      parseSchema(authorProfileInputSchema, body),
    );
  }

  @Get("author/stories")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  listAuthorStories(@CurrentUser() currentUser: CurrentUserContext): Promise<unknown> {
    return this.storyService.listAuthorStories(currentUser);
  }

  @Post("author/stories")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  createStory(
    @CurrentUser() currentUser: CurrentUserContext,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storyService.createStory(currentUser, parseSchema(storyInputSchema, body));
  }

  @Get("author/stories/:storyId")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  getAuthorStory(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
  ): Promise<unknown> {
    return this.storyService.getAuthorStory(currentUser, storyId);
  }

  @Patch("author/stories/:storyId")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  updateStory(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storyService.updateStory(currentUser, storyId, parseSchema(storyInputSchema, body));
  }

  @Get("author/stories/:storyId/chapters")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  listAuthorChapters(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
  ): Promise<unknown> {
    return this.storyService.listAuthorChapters(currentUser, storyId);
  }

  @Post("author/stories/:storyId/chapters")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  createChapter(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storyService.createChapter(
      currentUser,
      storyId,
      parseSchema(chapterInputSchema, body),
    );
  }

  @Get("author/stories/:storyId/chapters/:chapterId")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  getAuthorChapter(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @Param("chapterId", new ParseUUIDPipe()) chapterId: string,
  ): Promise<unknown> {
    return this.storyService.getAuthorChapter(currentUser, storyId, chapterId);
  }

  @Patch("author/stories/:storyId/chapters/:chapterId")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  updateChapter(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @Param("chapterId", new ParseUUIDPipe()) chapterId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storyService.updateChapter(
      currentUser,
      storyId,
      chapterId,
      parseSchema(chapterInputSchema, body),
    );
  }

  @Post("author/stories/:storyId/chapters/:chapterId/publish")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  publishChapter(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @Param("chapterId", new ParseUUIDPipe()) chapterId: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.storyService.publishChapter(
      currentUser,
      storyId,
      chapterId,
      parseSchema(chapterPublishInputSchema, body ?? {}),
    );
  }

  @Post("author/stories/:storyId/chapters/:chapterId/archive")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  archiveChapter(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @Param("chapterId", new ParseUUIDPipe()) chapterId: string,
  ): Promise<unknown> {
    return this.storyService.archiveChapter(currentUser, storyId, chapterId);
  }

  @Get("authors/:authorSlug")
  getPublicAuthor(@Param("authorSlug") authorSlug: string): Promise<unknown> {
    return this.storyService.getPublicAuthor(authorSlug);
  }

  @Get("stories/:authorSlug/:storySlug")
  getPublicStory(
    @Param("authorSlug") authorSlug: string,
    @Param("storySlug") storySlug: string,
  ): Promise<unknown> {
    return this.storyService.getPublicStory(authorSlug, storySlug);
  }

  @Get("stories/:authorSlug/:storySlug/chapters/:chapterSlug")
  async getPublicChapter(
    @Req() request: Request,
    @Param("authorSlug") authorSlug: string,
    @Param("storySlug") storySlug: string,
    @Param("chapterSlug") chapterSlug: string,
  ): Promise<unknown> {
    const viewer = await getCurrentUserFromHeaders(request.headers);
    return this.storyService.getPublicChapter(authorSlug, storySlug, chapterSlug, viewer);
  }

  @Get("genres")
  listGenres(): Promise<unknown> {
    return this.storyService.listGenres();
  }

  @Get("genres/:genreSlug")
  getGenreFeed(@Param("genreSlug") genreSlug: string, @Query() query: unknown): Promise<unknown> {
    const parsed = parseSchema(paginationQuerySchema, query);
    return this.storyService.getGenreFeed(genreSlug, parsed.limit);
  }

  @Get("tags/:tagSlug")
  getTagFeed(@Param("tagSlug") tagSlug: string, @Query() query: unknown): Promise<unknown> {
    const parsed = parseSchema(paginationQuerySchema, query);
    return this.storyService.getTagFeed(tagSlug, parsed.limit);
  }

  @Get("feed/home")
  getHomeFeed(@Query() query: unknown): Promise<unknown> {
    const parsed = parseSchema(paginationQuerySchema, query);
    return this.storyService.getHomeFeed(parsed.limit);
  }

  @Get("search")
  searchStories(@Query() query: unknown): Promise<unknown> {
    return this.storyService.searchStories(parseSchema(searchStoriesQuerySchema, query));
  }
}
