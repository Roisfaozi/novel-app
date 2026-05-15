import type { CurrentUserContext } from "@app/auth";
import { prisma } from "@app/database";
import {
  createMediaStorageService,
  MEDIA_FOLDER_BY_TARGET,
  type MediaStorageService,
  MediaValidationError,
  type StoredMedia,
  type UploadTarget,
  type ValidatedImageUpload,
  validateImageUpload,
} from "@app/media";
import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";

interface UploadedImageFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

@Injectable()
export class MediaService {
  private storage: MediaStorageService | null = null;

  async uploadAuthorAvatar(currentUser: CurrentUserContext, file?: UploadedImageFile) {
    if (!currentUser.profile.authorProfile) {
      throw new ForbiddenException("Author profile is required before uploading an avatar.");
    }

    return this.uploadAndPersist({
      currentUser,
      file,
      target: "avatar",
      onPersist: async (mediaAssetId) => {
        await prisma.userProfile.update({
          where: { userId: currentUser.profile.userId },
          data: { avatarMediaId: mediaAssetId },
        });
      },
    });
  }

  async uploadStoryCover(
    currentUser: CurrentUserContext,
    storyId: string,
    file?: UploadedImageFile,
  ) {
    const authorProfile = currentUser.profile.authorProfile;

    if (!authorProfile) {
      throw new ForbiddenException("Author profile is required before uploading a story cover.");
    }

    const story = await prisma.story.findUnique({
      where: { id: storyId },
      select: {
        id: true,
        authorId: true,
      },
    });

    if (!story) {
      throw new NotFoundException("Story not found.");
    }

    if (story.authorId !== authorProfile.id) {
      throw new ForbiddenException("You can only upload covers for your own stories.");
    }

    return this.uploadAndPersist({
      currentUser,
      file,
      target: "story_cover",
      onPersist: async (mediaAssetId) => {
        await prisma.story.update({
          where: { id: story.id },
          data: { coverMediaId: mediaAssetId },
        });
      },
    });
  }

  private async uploadAndPersist({
    currentUser,
    file,
    target,
    onPersist,
  }: {
    currentUser: CurrentUserContext;
    file?: UploadedImageFile;
    onPersist: (mediaAssetId: string) => Promise<void>;
    target: UploadTarget;
  }) {
    if (!file) {
      throw new BadRequestException("Image file is required.");
    }

    let validated: ValidatedImageUpload;

    try {
      validated = validateImageUpload(
        {
          buffer: file.buffer,
          mimeType: file.mimetype,
        },
        target,
      );
    } catch (error) {
      if (error instanceof MediaValidationError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }

    let storedMedia: StoredMedia;

    try {
      storedMedia = await this.getStorage().uploadImage({
        buffer: file.buffer,
        filename: file.originalname,
        mimeType: file.mimetype,
        folder: MEDIA_FOLDER_BY_TARGET[target],
        userId: currentUser.profile.userId,
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes("credentials")) {
        throw new ServiceUnavailableException("Media storage is not configured.");
      }

      throw new BadGatewayException("Image upload failed.");
    }

    try {
      const mediaAsset = await prisma.mediaAsset.create({
        data: {
          provider: storedMedia.provider,
          publicId: storedMedia.publicId,
          objectKey: storedMedia.objectKey,
          bucket: storedMedia.bucket,
          resourceType: storedMedia.resourceType,
          format: storedMedia.format || validated.format,
          width: storedMedia.width || validated.width,
          height: storedMedia.height || validated.height,
          bytes: BigInt(storedMedia.bytes || validated.bytes),
          url: storedMedia.url,
          secureUrl: storedMedia.secureUrl,
          createdByUserId: currentUser.profile.userId,
        },
      });

      await onPersist(mediaAsset.id);

      return {
        mediaAsset: {
          id: mediaAsset.id,
          provider: mediaAsset.provider,
          publicId: mediaAsset.publicId,
          resourceType: mediaAsset.resourceType,
          format: mediaAsset.format,
          width: mediaAsset.width,
          height: mediaAsset.height,
          bytes: Number(mediaAsset.bytes ?? 0n),
          url: mediaAsset.url,
          secureUrl: mediaAsset.secureUrl,
        },
      };
    } catch (_error) {
      try {
        await this.getStorage().deleteImage(storedMedia.publicId);
      } catch {
        // Best effort cleanup to avoid masking the persistence failure.
      }

      throw new InternalServerErrorException("Failed to persist uploaded media metadata.");
    }
  }

  private getStorage(): MediaStorageService {
    if (this.storage) {
      return this.storage;
    }

    this.storage = createMediaStorageService();
    return this.storage;
  }
}
