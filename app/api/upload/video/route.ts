import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/server/services/auth.service";
import {
  createProjectVideoUploadTicket,
  saveLocalProjectVideo,
  UploadValidationError,
} from "@/lib/server/services/upload.service";
import { getErrorMessage } from "@/lib/server/utils/responses";

/**
 * Issues a signed Supabase Storage upload ticket so large project videos
 * upload directly from the browser without hitting API payload caps.
 */
export async function POST(req: NextRequest) {
  try {
    const authError = await verifyAdminSession();
    if (authError) {
      return NextResponse.json({ error: authError }, { status: 401 });
    }

    const body = await req.json();
    const ticket = await createProjectVideoUploadTicket({
      fileName: String(body?.fileName || ""),
      fileSize: Number(body?.fileSize || 0),
      contentType: body?.contentType ? String(body.contentType) : undefined,
    });

    return NextResponse.json(ticket);
  } catch (error) {
    const status = error instanceof UploadValidationError ? error.status : 500;
    console.error("Video ticket error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to prepare video upload") },
      { status }
    );
  }
}

/**
 * Local-dev fallback endpoint when Supabase environment variables are absent.
 */
export async function PUT(req: NextRequest) {
  try {
    const authError = await verifyAdminSession();
    if (authError) {
      return NextResponse.json({ error: authError }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const result = await saveLocalProjectVideo(file);

    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof UploadValidationError ? error.status : 500;
    console.error("Local video upload error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to save video") },
      { status }
    );
  }
}
