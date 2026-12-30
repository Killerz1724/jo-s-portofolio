import { requireAdminAction, UnauthorizedError } from "@/lib/auth";
import {
  ALLOWED_UPLOAD_FOLDERS,
  ImageKitUploadError,
  uploadToImageKit,
  type UploadFolder,
} from "@/lib/imagekit";
import { NextRequest, NextResponse } from "next/server";

function isAllowedFolder(value: string): value is UploadFolder {
  return (ALLOWED_UPLOAD_FOLDERS as readonly string[]).includes(value);
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminAction();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
    throw error;
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Missing file field in upload request." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawFolder = formData.get("folder");
  const folderValue = typeof rawFolder === "string" && rawFolder.trim()
    ? rawFolder.trim()
    : "projects";

  if (!isAllowedFolder(folderValue)) {
    return NextResponse.json(
      {
        error: `Invalid folder. Allowed folders: ${ALLOWED_UPLOAD_FOLDERS.join(", ")}.`,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = await uploadToImageKit({ file, folder: folderValue });
    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof ImageKitUploadError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { error: "Unexpected error while uploading media." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
