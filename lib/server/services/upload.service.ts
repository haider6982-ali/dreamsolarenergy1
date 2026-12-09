import path from "path";
import fs from "fs";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024;
const VIDEO_BUCKET = "project-videos";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

const ALLOWED_VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
]);
const ALLOWED_VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v"]);

export interface UploadResult {
  url: string;
  key: string;
}

export interface VideoUploadTicket {
  mode: "signed" | "local";
  bucket?: string;
  path?: string;
  token?: string;
  publicUrl?: string;
}

export class UploadValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function uploadImageFile(file: File | null): Promise<UploadResult> {
  if (!file) {
    throw new UploadValidationError("No file provided", 400);
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError("File size exceeds 5MB limit", 400);
  }

  const ext = (path.extname(file.name) || ".jpg").toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new UploadValidationError(
      "Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, AVIF.",
      400
    );
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new UploadValidationError("Invalid image MIME type.", 400);
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const cleanBase = file.name
    .replace(new RegExp(`${ext}$`, "i"), "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-");
  const filename = `${Date.now()}-${cleanBase}${ext}`;

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const storageKey = `uploads/${filename}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(storageKey, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: true,
      });

    if (error) {
      throw new UploadValidationError(error.message, 500);
    }

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(storageKey);

    return {
      url: publicUrlData.publicUrl,
      key: storageKey,
    };
  }

  // Local dev fallback when Supabase env vars are absent
  const uploadDir = path.join(process.cwd(), "public", "images", "products", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const localFilePath = path.join(uploadDir, filename);
  fs.writeFileSync(localFilePath, buffer);

  return {
    url: `/images/products/uploads/${filename}`,
    key: filename,
  };
}

function sanitizeVideoFilename(fileName: string): { ext: string; filename: string } {
  const ext = (path.extname(fileName) || ".mp4").toLowerCase();
  if (!ALLOWED_VIDEO_EXTENSIONS.has(ext)) {
    throw new UploadValidationError(
      "Unsupported video format. Allowed: MP4, WEBM, MOV, M4V.",
      400
    );
  }
  const cleanBase =
    fileName
      .replace(new RegExp(`${ext}$`, "i"), "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "project-video";
  return { ext, filename: `${Date.now()}-${cleanBase}${ext}` };
}

export async function createProjectVideoUploadTicket(input: {
  fileName: string;
  fileSize: number;
  contentType?: string;
}): Promise<VideoUploadTicket> {
  if (!input.fileName) {
    throw new UploadValidationError("Video file name is required.", 400);
  }

  if (input.fileSize > MAX_VIDEO_UPLOAD_BYTES) {
    throw new UploadValidationError(
      "Video exceeds the 50 MB limit. Compress it slightly or paste a Video URL.",
      400
    );
  }

  if (
    input.contentType &&
    !ALLOWED_VIDEO_MIME_TYPES.has(input.contentType.toLowerCase())
  ) {
    throw new UploadValidationError(
      "Invalid video MIME type. Allowed: MP4, WEBM, MOV.",
      400
    );
  }

  const { filename } = sanitizeVideoFilename(input.fileName);

  if (!isSupabaseConfigured()) {
    return { mode: "local" };
  }

  const supabase = createAdminClient();
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some((b) => b.id === VIDEO_BUCKET);
  if (!bucketExists) {
    await supabase.storage.createBucket(VIDEO_BUCKET, {
      public: true,
      fileSizeLimit: MAX_VIDEO_UPLOAD_BYTES,
      allowedMimeTypes: ["video/mp4", "video/webm", "video/quicktime"],
    });
  }

  const storageKey = `projects/${filename}`;
  const { data: signed, error } = await supabase.storage
    .from(VIDEO_BUCKET)
    .createSignedUploadUrl(storageKey);

  if (error || !signed?.token) {
    throw new UploadValidationError(
      error?.message || "Failed to initialize video upload.",
      500
    );
  }

  const { data: pubData } = supabase.storage
    .from(VIDEO_BUCKET)
    .getPublicUrl(storageKey);

  return {
    mode: "signed",
    bucket: VIDEO_BUCKET,
    path: signed.path,
    token: signed.token,
    publicUrl: pubData.publicUrl,
  };
}

export async function saveLocalProjectVideo(file: File | null): Promise<UploadResult> {
  if (!file) {
    throw new UploadValidationError("No video file provided.", 400);
  }

  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    throw new UploadValidationError("Video exceeds the 50 MB limit.", 400);
  }

  if (file.type && !ALLOWED_VIDEO_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new UploadValidationError("Unsupported video MIME type.", 400);
  }

  const { filename } = sanitizeVideoFilename(file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  const videoDir = path.join(process.cwd(), "public", "videos", "projects");
  if (!fs.existsSync(videoDir)) {
    fs.mkdirSync(videoDir, { recursive: true });
  }

  fs.writeFileSync(path.join(videoDir, filename), buffer);

  return {
    url: `/videos/projects/${filename}`,
    key: filename,
  };
}
