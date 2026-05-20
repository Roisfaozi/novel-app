import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "@app/database";
import { createMediaStorageService } from "@app/media";
import type { CurrentUserContext } from "@app/auth";
import { MediaService } from "../apps/api/src/media/media.service";

function createTestPng(filepath: string, width: number, height: number, color: string) {
  execFileSync("convert", ["-size", `${width}x${height}`, `xc:${color}`, filepath], {
    stdio: "pipe",
  });
}

function sanitizeErrorForLog(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message.replace(/api_key\s+([^\s]+)/gi, "api_key [redacted]"),
    };
  }

  if (error && typeof error === "object") {
    return JSON.parse(
      JSON.stringify(error, (_key, value) => {
        if (typeof value === "string") {
          return value.replace(/api_key\s+([^\s]+)/gi, "api_key [redacted]");
        }

        return value;
      }),
    );
  }

  return error;
}

async function main() {
  const mediaService = new MediaService();
  const storage = createMediaStorageService();
  const runId = randomUUID().slice(0, 8);
  const userId = randomUUID();
  const tempDir = mkdtempSync(join(tmpdir(), "novelhive-cloudinary-"));
  const avatarPath = join(tempDir, "avatar.png");
  const coverPath = join(tempDir, "cover.png");
  const createdPublicIds: string[] = [];
  const createdMediaIds: string[] = [];

  try {
    createTestPng(avatarPath, 256, 256, "#1f6feb");
    createTestPng(coverPath, 800, 1200, "#f59e0b");

    const user = await prisma.user.create({
      data: {
        id: userId,
        name: `Cloudinary Verifier ${runId}`,
        email: `cloudinary-${runId}@example.com`,
        emailVerified: true,
      },
    });

    const userProfile = await prisma.userProfile.create({
      data: {
        userId: user.id,
        displayName: `Cloudinary Verifier ${runId}`,
        username: `cloudinary-${runId}`,
        role: "author",
        status: "active",
        languageCode: "en",
      },
    });

    const authorProfile = await prisma.authorProfile.create({
      data: {
        userId: user.id,
        penName: `Verifier ${runId}`,
        slug: `cloudinary-verifier-${runId}`,
      },
    });

    const story = await prisma.story.create({
      data: {
        authorId: authorProfile.id,
        title: `Cloudinary Story ${runId}`,
        slug: `cloudinary-story-${runId}`,
        description: "Temporary story used for Cloudinary live upload verification.",
        storyStatus: "ongoing",
        publicationStatus: "draft",
        languageCode: "en",
        maturityRating: "general",
      },
    });

    const currentUser: CurrentUserContext = {
      session: {} as never,
      profile: {
        ...userProfile,
        authorProfile,
      },
    };

    const avatarBuffer = readFileSync(avatarPath);
    const coverBuffer = readFileSync(coverPath);

    let avatarResponse;

    try {
      avatarResponse = await mediaService.uploadAuthorAvatar(currentUser, {
        buffer: avatarBuffer,
        mimetype: "image/png",
        originalname: "avatar.png",
        size: avatarBuffer.byteLength,
      });
    } catch (error) {
      console.error("Avatar upload through MediaService failed. Probing raw storage error...");
      try {
        await storage.uploadImage({
          buffer: avatarBuffer,
          mimeType: "image/png",
          filename: "avatar.png",
          folder: "novelhive/debug",
          userId,
        });
      } catch (storageError) {
        console.error(
          "Raw Cloudinary avatar upload error:",
          sanitizeErrorForLog(storageError),
        );
      }
      throw error;
    }

    let coverResponse;

    try {
      coverResponse = await mediaService.uploadStoryCover(currentUser, story.id, {
        buffer: coverBuffer,
        mimetype: "image/png",
        originalname: "cover.png",
        size: coverBuffer.byteLength,
      });
    } catch (error) {
      console.error("Story cover upload through MediaService failed. Probing raw storage error...");
      try {
        await storage.uploadImage({
          buffer: coverBuffer,
          mimeType: "image/png",
          filename: "cover.png",
          folder: "novelhive/debug",
          userId,
        });
      } catch (storageError) {
        console.error(
          "Raw Cloudinary cover upload error:",
          sanitizeErrorForLog(storageError),
        );
      }
      throw error;
    }

    createdPublicIds.push(
      avatarResponse.mediaAsset.publicId,
      coverResponse.mediaAsset.publicId,
    );
    createdMediaIds.push(avatarResponse.mediaAsset.id, coverResponse.mediaAsset.id);

    const persistedProfile = await prisma.userProfile.findUniqueOrThrow({
      where: { userId: user.id },
      select: {
        avatarMediaId: true,
      },
    });

    const persistedStory = await prisma.story.findUniqueOrThrow({
      where: { id: story.id },
      select: {
        coverMediaId: true,
      },
    });

    if (!persistedProfile.avatarMediaId) {
      throw new Error("Avatar upload succeeded but avatarMediaId was not persisted.");
    }

    if (!persistedStory.coverMediaId) {
      throw new Error("Story cover upload succeeded but coverMediaId was not persisted.");
    }

    console.log("Cloudinary live verification passed.");
    console.log(
      JSON.stringify(
        {
          avatar: avatarResponse.mediaAsset,
          cover: coverResponse.mediaAsset,
          authorSlug: authorProfile.slug,
          storyId: story.id,
        },
        null,
        2,
      ),
    );
  } finally {
    try {
      if (createdMediaIds.length > 0) {
        await prisma.story.updateMany({
          where: { coverMediaId: { in: createdMediaIds } },
          data: { coverMediaId: null },
        });

        await prisma.userProfile.updateMany({
          where: { avatarMediaId: { in: createdMediaIds } },
          data: { avatarMediaId: null },
        });
      }

      for (const publicId of createdPublicIds) {
        try {
          await storage.deleteImage(publicId);
        } catch {
          // Best effort cleanup for remote media.
        }
      }

      if (createdMediaIds.length > 0) {
        await prisma.mediaAsset.deleteMany({
          where: { id: { in: createdMediaIds } },
        });
      }

      await prisma.story.deleteMany({
        where: {
          slug: { startsWith: "cloudinary-story-" },
        },
      });

      await prisma.authorProfile.deleteMany({
        where: {
          slug: { startsWith: "cloudinary-verifier-" },
        },
      });

      await prisma.userProfile.deleteMany({
        where: {
          username: { startsWith: "cloudinary-" },
        },
      });

      await prisma.user.deleteMany({
        where: {
          email: { startsWith: "cloudinary-" },
        },
      });
    } finally {
      rmSync(tempDir, { force: true, recursive: true });
      await prisma.$disconnect();
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
