import { NextRequest, NextResponse } from "next/server";
import { uploadAssetFile } from "@/lib/r2";
import { getAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const UPLOAD_LIMIT = 20;
const UPLOAD_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".xlsx",
  ".xls",
  ".csv",
  ".dwg",
  ".dxf",
  ".step",
  ".stp",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".zip",
]);

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`upload:${ip}`, UPLOAD_LIMIT, UPLOAD_WINDOW_MS);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Tải tệp quá nhanh. Vui lòng thử lại sau vài phút." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");

    // Protect catalog asset folders so only authenticated admins can upload there
    if (
      folderRaw === "profiles" ||
      folderRaw === "accessories" ||
      folderRaw === "cad"
    ) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json(
          { error: "Cần đăng nhập quản trị để tải tệp lên thư mục catalog." },
          { status: 401 }
        );
      }
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Không tìm thấy tệp tin tải lên." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Tệp tin vượt quá giới hạn tối đa 10MB." },
        { status: 400 }
      );
    }

    const ext = `.${file.name.split(".").pop()?.toLowerCase() || ""}`;
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error:
            "Định dạng tệp không được hỗ trợ. Hỗ trợ: PDF, Excel, CSV, DWG, DXF, STEP, PNG, JPG, ZIP.",
        },
        { status: 400 }
      );
    }

    const folder =
      folderRaw === "profiles" ||
      folderRaw === "accessories" ||
      folderRaw === "cad"
        ? folderRaw
        : "quotes";

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadAssetFile(
      buffer,
      file.name,
      file.type || "application/octet-stream",
      folder
    );

    return NextResponse.json({
      url: uploaded.url,
      storage: uploaded.storage,
      fileName: file.name,
    });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { error: "Không thể tải tệp tin lên hệ thống." },
      { status: 500 }
    );
  }
}
