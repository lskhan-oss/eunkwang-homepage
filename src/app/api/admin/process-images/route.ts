import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  autoEditBlogImage,
  listInboxImages,
  moveInboxFileToDone,
  resolveSafeInboxFilePath,
} from "@/lib/image-auto-editor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const inboxRequestSchema = z.object({
  source: z.literal("inbox"),
  filenames: z.array(z.string().trim().min(1)).max(5).optional(),
  maxCount: z.number().int().min(1).max(5).default(3),
  autoEnhance: z.boolean().default(true),
  addWatermark: z.boolean().default(true),
  watermarkStyle: z.enum(["banner", "badge"]).default("banner"),
  brandName: z.string().trim().max(40).optional(),
  brandPhone: z.string().trim().max(30).optional(),
  brandTagline: z.string().trim().max(60).optional(),
  moveToDone: z.boolean().default(true),
});

export interface ProcessedBlogImage {
  url: string;
  originalName: string;
  role: "thumbnail" | "body";
  width: number;
  height: number;
  sizeKB: number;
  storage: "supabase" | "local";
  previewBase64: string;
  mimeType: "image/webp";
}

async function uploadEditedImage(
  buffer: Buffer,
  index: number
): Promise<{ url: string; storage: "supabase" | "local" }> {
  const year = new Date().getFullYear();
  const fileName = `auto-${Date.now()}-${index}-${Math.random()
    .toString(36)
    .slice(2, 7)}.webp`;
  const storagePath = `${year}/${fileName}`;

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const { error } = await supabase.storage
      .from("blog-images")
      .upload(storagePath, buffer, {
        contentType: "image/webp",
        cacheControl: "3600",
        upsert: false,
      });

    if (!error) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("blog-images").getPublicUrl(storagePath);
      return { url: publicUrl, storage: "supabase" };
    }
    console.warn(
      "[process-images] Supabase Storage upload failed, falling back to local public/uploads:",
      error.message
    );
  }

  // Fallback: save into local public/uploads/blog/<year>/ so local preview always works
  const localDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    "blog",
    String(year)
  );
  await fs.mkdir(localDir, { recursive: true });
  await fs.writeFile(path.join(localDir, fileName), buffer);
  return { url: `/uploads/blog/${year}/${fileName}`, storage: "local" };
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const contentType = request.headers.get("content-type") || "";

  try {
    const inputs: Array<{
      name: string;
      buffer: Buffer;
      fromInboxFilename?: string;
    }> = [];
    let autoEnhance = true;
    let addWatermark = true;
    let watermarkStyle: "banner" | "badge" = "banner";
    let brandName: string | undefined;
    let brandPhone: string | undefined;
    let brandTagline: string | undefined;
    let moveToDone = false;
    let startIndex = 0;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      autoEnhance = formData.get("autoEnhance") !== "false";
      addWatermark = formData.get("addWatermark") !== "false";
      const styleRaw = String(formData.get("watermarkStyle") || "banner");
      watermarkStyle = styleRaw === "badge" ? "badge" : "banner";
      brandName = String(formData.get("brandName") || "").trim() || undefined;
      brandPhone = String(formData.get("brandPhone") || "").trim() || undefined;
      const taglineRaw = formData.get("brandTagline");
      if (taglineRaw !== null) {
        brandTagline = String(taglineRaw).trim();
      }
      const idxRaw = Number(formData.get("startIndex") || "0");
      if (Number.isInteger(idxRaw) && idxRaw >= 0 && idxRaw < 10) {
        startIndex = idxRaw;
      }

      const rawFiles = formData.getAll("files");
      for (const entry of rawFiles.slice(0, 5)) {
        if (!(entry instanceof File)) continue;
        if (!entry.type.startsWith("image/")) continue;
        if (entry.size > 15 * 1024 * 1024) {
          return NextResponse.json(
            {
              ok: false,
              error: `${entry.name}: 파일 크기가 15MB를 초과합니다.`,
            },
            { status: 400 }
          );
        }
        const arrBuf = await entry.arrayBuffer();
        inputs.push({
          name: entry.name || `photo-${inputs.length + 1}.jpg`,
          buffer: Buffer.from(arrBuf),
        });
      }

      if (inputs.length === 0) {
        return NextResponse.json(
          { ok: false, error: "편집할 이미지 파일을 1장 이상 선택해 주세요." },
          { status: 400 }
        );
      }
    } else {
      const body = await request.json();
      const parsed = inboxRequestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: "이미지 처리 요청 형식이 올바르지 않습니다." },
          { status: 400 }
        );
      }

      autoEnhance = parsed.data.autoEnhance;
      addWatermark = parsed.data.addWatermark;
      watermarkStyle = parsed.data.watermarkStyle;
      brandName = parsed.data.brandName;
      brandPhone = parsed.data.brandPhone;
      brandTagline = parsed.data.brandTagline;
      moveToDone = parsed.data.moveToDone;

      let targetNames = parsed.data.filenames;
      if (!targetNames || targetNames.length === 0) {
        const { files } = await listInboxImages();
        targetNames = files
          .slice(0, parsed.data.maxCount)
          .map((f) => f.filename);
      }

      if (targetNames.length === 0) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "이미지 폴더(이미지/블로그자동업로드)에 처리할 사진이 없습니다.",
          },
          { status: 400 }
        );
      }

      for (const fname of targetNames.slice(0, 5)) {
        const safePath = resolveSafeInboxFilePath(fname);
        if (!safePath) continue;
        try {
          const buf = await fs.readFile(safePath);
          inputs.push({
            name: fname,
            buffer: buf,
            fromInboxFilename: fname,
          });
        } catch {
          // Skip missing file
        }
      }

      if (inputs.length === 0) {
        return NextResponse.json(
          { ok: false, error: "선택한 사진을 폴더에서 찾을 수 없습니다." },
          { status: 404 }
        );
      }
    }

    const processed: ProcessedBlogImage[] = [];

    for (let idx = 0; idx < inputs.length; idx++) {
      const item = inputs[idx];
      const realIndex = startIndex + idx;
      const role: "thumbnail" | "body" = realIndex === 0 ? "thumbnail" : "body";
      const edited = await autoEditBlogImage(item.buffer, {
        role,
        autoEnhance,
        addWatermark,
        watermarkStyle,
        brandName,
        brandPhone,
        brandTagline,
      });
      const uploaded = await uploadEditedImage(edited.buffer, realIndex + 1);

      processed.push({
        url: uploaded.url,
        originalName: item.name,
        role,
        width: edited.width,
        height: edited.height,
        sizeKB: edited.sizeKB,
        storage: uploaded.storage,
        previewBase64: edited.previewBase64,
        mimeType: edited.mimeType,
      });

      if (moveToDone && item.fromInboxFilename) {
        await moveInboxFileToDone(item.fromInboxFilename);
      }
    }

    return NextResponse.json({
      ok: true,
      images: processed,
      movedToDone: moveToDone,
    });
  } catch (err) {
    console.error("[POST /api/admin/process-images] failed:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "이미지 자동 편집 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
