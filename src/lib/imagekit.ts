import "server-only";

import { z } from "zod";

export const ALLOWED_UPLOAD_FOLDERS = [
  "profile",
  "skills",
  "careers",
  "projects",
  "cv",
] as const;

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const DOCUMENT_MIME_TYPES = new Set(["application/pdf"]);
const VIDEO_MIME_TYPES = new Set(["video/webm", "video/mp4"]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB

const imageKitResponseSchema = z.object({
  fileId: z.string(),
  name: z.string(),
  url: z.string().url(),
  thumbnailUrl: z.string().url().optional(),
  filePath: z.string(),
  size: z.number(),
  fileType: z.string(),
});

export type ImageKitUploadResult = z.infer<typeof imageKitResponseSchema>;

export class ImageKitUploadError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ImageKitUploadError";
    this.statusCode = statusCode;
  }
}

export function isImageKitConfigured(): boolean {
  return Boolean(process.env.IMAGEKIT_PRIVATE_KEY?.trim());
}

function validateFile(file: File): void {
  if (file.size <= 0) {
    throw new ImageKitUploadError("Uploaded file is empty.", 400);
  }

  if (IMAGE_MIME_TYPES.has(file.type)) {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new ImageKitUploadError("Images must be 5 MB or smaller.", 413);
    }
    return;
  }

  if (DOCUMENT_MIME_TYPES.has(file.type)) {
    if (file.size > MAX_DOCUMENT_BYTES) {
      throw new ImageKitUploadError("PDF documents must be 10 MB or smaller.", 413);
    }
    return;
  }

  if (VIDEO_MIME_TYPES.has(file.type)) {
    if (file.size > MAX_VIDEO_BYTES) {
      throw new ImageKitUploadError("Videos must be 25 MB or smaller.", 413);
    }
    return;
  }

  throw new ImageKitUploadError(
    `Unsupported file type "${file.type || "unknown"}". Allowed: JPG, PNG, WebP, AVIF, PDF, WebM, MP4.`,
    400
  );
}

function sanitizeFileName(rawName: string): string {
  const cleaned = rawName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return cleaned || `upload-${Date.now()}`;
}

export async function uploadToImageKit({
  file,
  folder,
}: {
  file: File;
  folder: UploadFolder;
}): Promise<ImageKitUploadResult> {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  if (!privateKey) {
    throw new ImageKitUploadError(
      "ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY in .env.",
      500
    );
  }

  validateFile(file);

  const safeName = sanitizeFileName(file.name);
  const buffer = await file.arrayBuffer();
  const payload = new FormData();
  payload.append("file", new Blob([buffer], { type: file.type }), safeName);
  payload.append("fileName", safeName);
  payload.append("useUniqueFileName", "true");
  payload.append("folder", `/jo-s-portfolio/${folder}`);

  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

  let response: Response;
  try {
    response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      headers: {
        Authorization: authHeader,
      },
      body: payload,
    });
  } catch {
    throw new ImageKitUploadError("Failed to reach ImageKit upload API.", 502);
  }

  if (!response.ok) {
    let detail = "ImageKit rejected the upload.";
    try {
      const errorJson: unknown = await response.json();
      if (
        errorJson &&
        typeof errorJson === "object" &&
        "message" in errorJson &&
        typeof errorJson.message === "string"
      ) {
        detail = errorJson.message;
      }
    } catch {
      // keep generic error detail
    }
    throw new ImageKitUploadError(detail, 502);
  }

  const rawJson: unknown = await response.json();
  const parsed = imageKitResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new ImageKitUploadError(
      "Received unexpected response format from ImageKit.",
      502
    );
  }

  return parsed.data;
}
