// ─── Media Storage Service Interface ───────────────────────────────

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

// Placeholder — will be implemented in Phase 3
export const MEDIA_PLACEHOLDER = true;
