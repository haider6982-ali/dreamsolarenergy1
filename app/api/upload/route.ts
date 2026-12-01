import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/server/services/auth.service";
import {
  uploadImageFile,
  UploadValidationError,
} from "@/lib/server/services/upload.service";
import { getErrorMessage } from "@/lib/server/utils/responses";

export async function POST(req: NextRequest) {
  try {
    const authError = await verifyAdminSession();
    if (authError) {
      return NextResponse.json({ error: authError }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const result = await uploadImageFile(file);

    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof UploadValidationError ? error.status : 500;
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to upload image") },
      { status }
    );
  }
}
