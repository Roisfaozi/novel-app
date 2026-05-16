import "reflect-metadata";
import assert from "node:assert/strict";
import test from "node:test";
import type { CurrentUserContext } from "@app/auth";
import type { UserRole } from "@app/contracts";
import type { ExecutionContext } from "@nestjs/common";
import { BadRequestException, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AdminController } from "../src/admin/admin.controller.ts";
import type { AuthenticatedRequest } from "../src/auth/request-context.ts";
import { RolesGuard } from "../src/auth/roles.guard.ts";
import { MonetizationController } from "../src/monetization/monetization.controller.ts";
import { StoryController } from "../src/story/story.controller.ts";

test("StoryController.createStory rejects invalid payloads before calling the service", () => {
  const storyService = createStoryServiceMock();
  const controller = new StoryController(storyService as never);

  assert.throws(
    () =>
      controller.createStory(buildCurrentUser("author"), {
        title: "A",
        description: "too short",
      }),
    (error: unknown) => {
      assert.ok(error instanceof BadRequestException);
      assert.equal(storyService.createStoryCalls.length, 0);
      return true;
    },
  );
});

test("StoryController.createStory normalizes valid payloads before handing them to the service", async () => {
  const storyService = createStoryServiceMock();
  const controller = new StoryController(storyService as never);
  const response = await controller.createStory(buildCurrentUser("author"), {
    title: "City of Falling Stars",
    description: "A long-form serial about memory, debt, and weather control.",
  });

  assert.deepEqual(response, {
    story: {
      id: "story-1",
      title: "City of Falling Stars",
      publicationStatus: "draft",
    },
  });
  assert.equal(storyService.createStoryCalls.length, 1);
  assert.deepEqual(storyService.createStoryCalls[0]?.input, {
    title: "City of Falling Stars",
    description: "A long-form serial about memory, debt, and weather control.",
    languageCode: "en",
    maturityRating: "general",
    storyStatus: "draft",
    publicationStatus: "draft",
    genreIds: [],
    tags: [],
  });
});

test("AdminController.getDashboard delegates to the admin service", async () => {
  const adminService = {
    dashboardCalls: 0,
    async getDashboardSnapshot() {
      this.dashboardCalls += 1;

      return {
        summary: {
          totalUsers: 12,
          disabledUsers: 1,
          totalStories: 8,
          hiddenStories: 2,
          blockedChapters: 1,
          openReports: 3,
        },
      };
    },
  };

  const controller = new AdminController(adminService as never);
  const response = await controller.getDashboard();

  assert.deepEqual(response, {
    summary: {
      totalUsers: 12,
      disabledUsers: 1,
      totalStories: 8,
      hiddenStories: 2,
      blockedChapters: 1,
      openReports: 3,
    },
  });
  assert.equal(adminService.dashboardCalls, 1);
});

test("MonetizationController.createAdminGrant rejects invalid bodies before the service runs", () => {
  const monetizationService = {
    createAdminGrantCalls: 0,
    async createAdminGrant() {
      this.createAdminGrantCalls += 1;
      return { grant: { id: "grant-1" } };
    },
  };

  const controller = new MonetizationController(monetizationService as never);

  assert.throws(
    () =>
      controller.createAdminGrant(buildCurrentUser("admin"), {
        readerUserId: "",
        authorSlug: "a",
      }),
    (error: unknown) => {
      assert.ok(error instanceof BadRequestException);
      assert.equal(monetizationService.createAdminGrantCalls, 0);
      return true;
    },
  );
});

test("RolesGuard denies author access to admin controller routes", () => {
  const guard = new RolesGuard(new Reflector());
  const context = createExecutionContext({
    controllerClass: AdminController,
    currentUser: buildCurrentUser("author"),
    handler: AdminController.prototype.getDashboard,
  });

  assert.throws(() => guard.canActivate(context), ForbiddenException);
});

test("RolesGuard allows admins to access admin controller routes", () => {
  const guard = new RolesGuard(new Reflector());
  const context = createExecutionContext({
    controllerClass: AdminController,
    currentUser: buildCurrentUser("admin"),
    handler: AdminController.prototype.getDashboard,
  });

  assert.equal(guard.canActivate(context), true);
});

function createStoryServiceMock() {
  return {
    createStoryCalls: [] as Array<{ currentUser: CurrentUserContext; input: unknown }>,
    async createStory(currentUser: CurrentUserContext, input: unknown) {
      this.createStoryCalls.push({ currentUser, input });

      return {
        story: {
          id: "story-1",
          title: (input as { title: string }).title,
          publicationStatus: "draft",
        },
      };
    },
  };
}

function buildCurrentUser(role: string): CurrentUserContext {
  return {
    session: {
      session: {
        id: "session-1",
      },
      user: {
        id: "user-1",
        email: "agent@example.com",
        emailVerified: true,
        name: "Codex Agent",
      },
    },
    profile: {
      userId: "user-1",
      username: "codex-agent",
      displayName: "Codex Agent",
      status: "active",
      role: role as UserRole,
      authorProfile:
        role === "author" || role === "admin"
          ? {
              id: "author-1",
              penName: "Codex Agent",
              slug: "codex-agent",
            }
          : null,
    },
  } as CurrentUserContext;
}

function createExecutionContext(input: {
  controllerClass: new (...args: never[]) => unknown;
  currentUser: CurrentUserContext;
  handler: (...args: never[]) => unknown;
}): ExecutionContext {
  const request = {
    currentUser: input.currentUser,
  } satisfies Partial<AuthenticatedRequest>;

  return {
    getClass: () => input.controllerClass,
    getHandler: () => input.handler,
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => undefined,
      getNext: () => undefined,
    }),
    getArgByIndex: () => undefined,
    getArgs: () => [request],
    getType: () => "http",
    switchToRpc: () => ({
      getContext: () => undefined,
      getData: () => undefined,
    }),
    switchToWs: () => ({
      getClient: () => undefined,
      getData: () => undefined,
      getPattern: () => undefined,
    }),
  } as ExecutionContext;
}
