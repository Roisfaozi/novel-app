import { getEnvSafe } from "@app/config";
import { v2 as cloudinary } from "cloudinary";
import { imageSize } from "image-size";

export interface UploadImageInput {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder?: string;
  userId?: string;
}

export interface ImageTransformOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: "webp" | "avif" | "jpg" | "png";
}

export interface StoredMedia {
  provider: string;
  publicId: string;
  objectKey?: string;
  bucket?: string;
  resourceType: string;
  format: string;
  width?: number;
  height?: number;
  bytes?: number;
  url: string;
  secureUrl: string;
}

export interface MediaStorageService {
  uploadImage(input: UploadImageInput): Promise<StoredMedia>;
  deleteImage(mediaId: string): Promise<void>;
  getPublicUrl(mediaId: string, options?: ImageTransformOptions): string;
}

export type UploadTarget = "avatar" | "story_cover";

export interface ValidatedImageUpload {
  bytes: number;
  format: string;
  height: number;
  mimeType: string;
  width: number;
}

export class MediaValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaValidationError";
  }
}

const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const UPLOAD_CONSTRAINTS: Record<
  UploadTarget,
  {
    maxBytes: number;
    maxHeight: number;
    maxWidth: number;
    minHeight: number;
    minWidth: number;
  }
> = {
  avatar: {
    minWidth: 128,
    minHeight: 128,
    maxWidth: 2048,
    maxHeight: 2048,
    maxBytes: 5 * 1024 * 1024,
  },
  story_cover: {
    minWidth: 400,
    minHeight: 600,
    maxWidth: 3000,
    maxHeight: 4500,
    maxBytes: 10 * 1024 * 1024,
  },
};

function ensureImageMimeType(mimeType: string): void {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    throw new MediaValidationError(
      `Unsupported image type "${mimeType}". Allowed types: ${ALLOWED_IMAGE_MIME_TYPES.join(", ")}`,
    );
  }
}

export function validateImageUpload(
  input: Pick<UploadImageInput, "buffer" | "mimeType">,
  target: UploadTarget,
): ValidatedImageUpload {
  ensureImageMimeType(input.mimeType);

  const constraints = UPLOAD_CONSTRAINTS[target];
  const bytes = input.buffer.byteLength;

  if (bytes === 0) {
    throw new MediaValidationError("Uploaded image is empty.");
  }

  if (bytes > constraints.maxBytes) {
    throw new MediaValidationError(
      `Uploaded image exceeds the ${Math.floor(constraints.maxBytes / (1024 * 1024))}MB limit.`,
    );
  }

  const dimensions = imageSize(input.buffer);

  if (!dimensions.width || !dimensions.height || !dimensions.type) {
    throw new MediaValidationError("Unable to read image dimensions.");
  }

  if (dimensions.width < constraints.minWidth || dimensions.height < constraints.minHeight) {
    throw new MediaValidationError(
      `Image dimensions are too small. Minimum is ${constraints.minWidth}x${constraints.minHeight}px.`,
    );
  }

  if (dimensions.width > constraints.maxWidth || dimensions.height > constraints.maxHeight) {
    throw new MediaValidationError(
      `Image dimensions are too large. Maximum is ${constraints.maxWidth}x${constraints.maxHeight}px.`,
    );
  }

  return {
    bytes,
    format: dimensions.type,
    height: dimensions.height,
    mimeType: input.mimeType,
    width: dimensions.width,
  };
}

function createPublicId(filename: string, userId?: string): string {
  const normalizedName = filename
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  const safeName = normalizedName || "upload";
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  if (userId) {
    return `${userId}-${safeName}-${suffix}`.slice(0, 120);
  }

  return `${safeName}-${suffix}`.slice(0, 120);
}

export class CloudinaryMediaStorageService implements MediaStorageService {
  constructor() {
    const env = getEnvSafe();

    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary credentials are not configured.");
    }

    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }

  async uploadImage(input: UploadImageInput): Promise<StoredMedia> {
    return new Promise<StoredMedia>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: input.folder,
          public_id: createPublicId(input.filename, input.userId),
          resource_type: "image",
          overwrite: false,
          invalidate: true,
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }

          if (!result) {
            reject(new Error("Cloudinary upload did not return a result."));
            return;
          }

          resolve({
            provider: "cloudinary",
            publicId: result.public_id,
            resourceType: result.resource_type,
            format: result.format,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
            url: result.url,
            secureUrl: result.secure_url,
          });
        },
      );

      stream.end(input.buffer);
    });
  }

  async deleteImage(mediaId: string): Promise<void> {
    await cloudinary.uploader.destroy(mediaId, {
      invalidate: true,
      resource_type: "image",
    });
  }

  getPublicUrl(mediaId: string, options?: ImageTransformOptions): string {
    return cloudinary.url(mediaId, {
      secure: true,
      transformation: [
        {
          width: options?.width,
          height: options?.height,
          crop: options?.width || options?.height ? "limit" : undefined,
          quality: options?.quality,
          fetch_format: options?.format,
        },
      ],
    });
  }
}

export class S3CompatibleMediaStorageService implements MediaStorageService {
  async uploadImage(_input: UploadImageInput): Promise<StoredMedia> {
    throw new Error("S3-compatible media storage is not implemented yet.");
  }

  async deleteImage(_mediaId: string): Promise<void> {
    throw new Error("S3-compatible media storage is not implemented yet.");
  }

  getPublicUrl(_mediaId: string, _options?: ImageTransformOptions): string {
    throw new Error("S3-compatible media storage is not implemented yet.");
  }
}

export function createMediaStorageService(): MediaStorageService {
  const env = getEnvSafe();

  if ((env.MEDIA_PROVIDER || "cloudinary") === "s3") {
    return new S3CompatibleMediaStorageService();
  }

  return new CloudinaryMediaStorageService();
}

export const MEDIA_FOLDER_BY_TARGET: Record<UploadTarget, string> = {
  avatar: "novelhive/avatars",
  story_cover: "novelhive/story-covers",
};
