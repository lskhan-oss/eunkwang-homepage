import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { POST_CATEGORIES } from "@/lib/categories";
import { generateBlogPostFromKeyword } from "@/lib/ai-post-generator";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const attachedImageSchema = z.object({
  url: z.string().trim().min(1),
  previewBase64: z.string().optional(),
  mimeType: z.string().optional(),
  originalName: z.string().optional(),
});

const requestSchema = z
  .object({
    keyword: z.string().trim().max(150).optional(),
    dailyWorkLog: z.string().trim().max(2000).optional(),
    category: z
      .union([z.literal("자동 선택"), z.enum(POST_CATEGORIES)])
      .optional(),
    region: z.string().trim().max(80).optional(),
    extraNotes: z.string().trim().max(500).optional(),
    targetLength: z.coerce.number().int().min(800).max(5000).optional(),
    subheadingCount: z.coerce.number().int().min(3).max(5).optional(),
    useWebSearch: z.boolean().optional(),
    images: z.array(attachedImageSchema).max(5).optional(),
    bannerMode: z
      .enum(["rotate", "1", "2", "3", "4", "none"])
      .optional()
      .default("rotate"),
  })
  .refine(
    (val) =>
      (val.keyword && val.keyword.length >= 2) ||
      (val.dailyWorkLog && val.dailyWorkLog.length >= 5),
    {
      message:
        "'오늘 했던 일'을 간단히 적거나 핵심 키워드를 2자 이상 입력해 주세요.",
    }
  );

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인이 필요합니다." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "요청 형식이 올바르지 않습니다." },
      { status: 400 }
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요.",
      },
      { status: 400 }
    );
  }

  try {
    let existingPostCount = 0;
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { count } = await supabase
          .from("posts")
          .select("id", { count: "exact", head: true });
        existingPostCount = count ?? 0;
      }
    } catch {
      existingPostCount = 0;
    }

    const { post, model, stats } = await generateBlogPostFromKeyword({
      ...parsed.data,
      existingPostCount,
    });
    return NextResponse.json({ ok: true, post, model, stats });
  } catch (err) {
    console.error("[POST /api/admin/generate-post] failed:", err);
    const message =
      err instanceof Error
        ? err.message
        : "AI 블로그 글 생성 중 오류가 발생했습니다.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
