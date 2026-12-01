import path from "path";
import fs from "fs";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

export interface UploadResult {
  url: string;
  key: string;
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
