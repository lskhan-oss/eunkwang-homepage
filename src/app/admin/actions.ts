"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { POST_CATEGORIES } from "@/lib/categories";
import { getAdminSession } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const postSchema = z.object({
  title: z.string().trim().min(2, "제목을 2자 이상 입력해 주세요.").max(160),
  slug: z.string().trim().min(1, "URL 슬러그를 입력해 주세요.").max(120),
  category: z.enum(POST_CATEGORIES),
  region: z.string().trim().max(80).default("화성·수도권"),
  tags: z.array(z.string().trim().max(40)).max(12).default([]),
  excerpt: z.string().trim().max(300).default(""),
  content: z.string().trim().min(10, "본문 내용을 10자 이상 입력해 주세요."),
  thumbnail_url: z.string().trim().nullable().optional(),
  thumbnail_alt: z.string().trim().max(160).default(""),
  video_url: z.string().trim().nullable().optional(),
  status: z.enum(["draft", "published"]),
});

function revalidatePublicSite(slug?: string) {
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/blog");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");
  revalidatePath("/admin");
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
  slug?: string;
}

export async function createPostAction(raw: unknown): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user) {
    return { ok: false, error: "관리자 로그인이 필요합니다." };
  }

  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase 연결 설정을 확인해 주세요." };
  }

  const data = parsed.data;
  const cleanSlug = slugify(data.slug || data.title);
  const excerpt =
    data.excerpt ||
    data.content
      .replace(/[#*`>\-\[\]()!|]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);

  const nowIso = new Date().toISOString();

  const { data: inserted, error } = await supabase
    .from("posts")
    .insert({
      title: data.title,
      slug: cleanSlug,
      category: data.category,
      region: data.region || "화성·수도권",
      tags: data.tags,
      excerpt,
      content: data.content,
      thumbnail_url: data.thumbnail_url || null,
      thumbnail_alt: data.thumbnail_alt || data.title,
      video_url: data.video_url || null,
      status: data.status,
      published_at: data.status === "published" ? nowIso : null,
      author_id: session.user.id,
    })
    .select("id, slug")
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "이미 사용 중인 URL 슬러그입니다. 다른 슬러그를 입력해 주세요.",
      };
    }
    return { ok: false, error: `저장 실패: ${error.message}` };
  }

  revalidatePublicSite(inserted.slug);
  return { ok: true, id: inserted.id, slug: inserted.slug };
}

export async function updatePostAction(
  id: string,
  raw: unknown
): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user) {
    return { ok: false, error: "관리자 로그인이 필요합니다." };
  }

  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase 연결 설정을 확인해 주세요." };
  }

  const { data: existing } = await supabase
    .from("posts")
    .select("published_at, slug")
    .eq("id", id)
    .maybeSingle();

  const data = parsed.data;
  const cleanSlug = slugify(data.slug || data.title);
  const excerpt =
    data.excerpt ||
    data.content
      .replace(/[#*`>\-\[\]()!|]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);

  const publishedAt =
    data.status === "published"
      ? existing?.published_at || new Date().toISOString()
      : existing?.published_at || null;

  const { error } = await supabase
    .from("posts")
    .update({
      title: data.title,
      slug: cleanSlug,
      category: data.category,
      region: data.region || "화성·수도권",
      tags: data.tags,
      excerpt,
      content: data.content,
      thumbnail_url: data.thumbnail_url || null,
      thumbnail_alt: data.thumbnail_alt || data.title,
      video_url: data.video_url || null,
      status: data.status,
      published_at: publishedAt,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "이미 사용 중인 URL 슬러그입니다. 다른 슬러그를 입력해 주세요.",
      };
    }
    return { ok: false, error: `수정 실패: ${error.message}` };
  }

  revalidatePublicSite(existing?.slug);
  revalidatePublicSite(cleanSlug);
  return { ok: true, id, slug: cleanSlug };
}

export async function togglePublishAction(
  id: string,
  nextStatus: "draft" | "published"
): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user) {
    return { ok: false, error: "관리자 로그인이 필요합니다." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase 연결 설정을 확인해 주세요." };
  }

  const { data: existing } = await supabase
    .from("posts")
    .select("slug, published_at")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("posts")
    .update({
      status: nextStatus,
      published_at:
        nextStatus === "published"
          ? existing?.published_at || new Date().toISOString()
          : existing?.published_at || null,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, error: `상태 변경 실패: ${error.message}` };
  }

  revalidatePublicSite(existing?.slug);
  return { ok: true, id };
}

export async function deletePostAction(id: string): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user) {
    return { ok: false, error: "관리자 로그인이 필요합니다." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase 연결 설정을 확인해 주세요." };
  }

  const { data: existing } = await supabase
    .from("posts")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) {
    return { ok: false, error: `삭제 실패: ${error.message}` };
  }

  revalidatePublicSite(existing?.slug);
  return { ok: true };
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
