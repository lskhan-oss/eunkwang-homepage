import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createInboxThumbnailBuffer,
  listInboxImages,
  resolveSafeInboxFilePath,
} from "@/lib/image-auto-editor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const previewName = searchParams.get("preview");

  if (previewName) {
    const filePath = resolveSafeInboxFilePath(previewName);
    if (!filePath) {
      return NextResponse.json(
        { ok: false, error: "허용되지 않는 파일명입니다." },
        { status: 400 }
      );
    }

    try {
      await fs.access(filePath);
      const thumbBuffer = await createInboxThumbnailBuffer(filePath);
      return new NextResponse(new Uint8Array(thumbBuffer), {
        status: 200,
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "no-store",
        },
      });
    } catch {
      return NextResponse.json(
        { ok: false, error: "미리보기 이미지를 찾을 수 없습니다." },
        { status: 404 }
      );
    }
  }

  if (process.env.VERCEL === "1") {
    return NextResponse.json({
      ok: true,
      isCloud: true,
      inboxDir: "클라우드(Vercel) 환경 — '직접 사진 올리기'를 사용하세요",
      files: [],
    });
  }

  try {
    const { inboxDir, files } = await listInboxImages();
    return NextResponse.json({
      ok: true,
      inboxDir,
      files: files.map((f) => ({
        ...f,
        previewUrl: `/api/admin/image-inbox?preview=${encodeURIComponent(
          f.filename
        )}&t=${encodeURIComponent(f.modifiedAt)}`,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "이미지 폴더를 불러오지 못했습니다.",
      },
      { status: 500 }
    );
  }
}
