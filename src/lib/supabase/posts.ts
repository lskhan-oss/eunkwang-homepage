import { createClient as createPublicClient } from "@supabase/supabase-js";
import { getSupabaseEnv, isSupabaseConfigured } from "./config";
import { createServerSupabaseClient } from "./server";
import { SAMPLE_POSTS } from "../sample-posts";
import type { Post } from "../types";

export interface PostQueryOptions {
  category?: string;
  query?: string;
  limit?: number;
  page?: number;
}

export interface PaginatedPosts {
  posts: Post[];
  total: number;
  page: number;
  totalPages: number;
  isSampleData: boolean;
}

function getAnonClient() {
  if (!isSupabaseConfigured()) return null;
  const { url, anonKey } = getSupabaseEnv();
  return createPublicClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function filterSamplePosts(options: PostQueryOptions = {}): PaginatedPosts {
  const { category, query, limit = 9, page = 1 } = options;
  let list = SAMPLE_POSTS.filter((p) => p.status === "published");

  if (category && category !== "전체") {
    list = list.filter((p) => p.category === category);
  }
  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;

  return {
    posts: list.slice(start, start + limit),
    total,
    page: safePage,
    totalPages,
    isSampleData: true,
  };
}

export async function getPublishedPosts(
  options: PostQueryOptions = {}
): Promise<PaginatedPosts> {
  const supabase = getAnonClient();
  if (!supabase) {
    return filterSamplePosts(options);
  }

  const { category, query, limit = 9, page = 1 } = options;
  const safePage = Math.max(1, page);
  const from = (safePage - 1) * limit;
  const to = from + limit - 1;

  let req = supabase
    .from("posts")
    .select("*", { count: "exact" })
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (category && category !== "전체") {
    req = req.eq("category", category);
  }
  if (query && query.trim()) {
    const safeQ = query.trim().replace(/[%_,]/g, " ");
    req = req.or(
      `title.ilike.%${safeQ}%,excerpt.ilike.%${safeQ}%,region.ilike.%${safeQ}%,content.ilike.%${safeQ}%`
    );
  }

  const { data, count, error } = await req.range(from, to);

  if (error || !data) {
    console.error("[getPublishedPosts] Supabase error:", error?.message);
    return filterSamplePosts(options);
  }

  const total = count ?? data.length;
  return {
    posts: data as Post[],
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    isSampleData: false,
  };
}

export async function getAllPublishedPostsForSeo(): Promise<Post[]> {
  const supabase = getAnonClient();
  if (!supabase) {
    return SAMPLE_POSTS.filter((p) => p.status === "published");
  }

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error || !data) {
    return SAMPLE_POSTS.filter((p) => p.status === "published");
  }

  return data as Post[];
}

export async function getPublishedPostBySlug(slug: string): Promise<{
  post: Post | null;
  isSampleData: boolean;
}> {
  const decodedSlug = decodeURIComponent(slug);
  const supabase = getAnonClient();

  if (!supabase) {
    const found = SAMPLE_POSTS.find(
      (p) => p.slug === decodedSlug && p.status === "published"
    );
    return { post: found ?? null, isSampleData: true };
  }

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", decodedSlug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("[getPublishedPostBySlug] Supabase error:", error.message);
    return { post: null, isSampleData: false };
  }

  return { post: (data as Post) ?? null, isSampleData: false };
}

export async function getRelatedPosts(
  currentSlug: string,
  category: string,
  limit = 3
): Promise<Post[]> {
  const supabase = getAnonClient();

  if (!supabase) {
    const sameCat = SAMPLE_POSTS.filter(
      (p) =>
        p.status === "published" &&
        p.slug !== currentSlug &&
        p.category === category
    );
    const others = SAMPLE_POSTS.filter(
      (p) =>
        p.status === "published" &&
        p.slug !== currentSlug &&
        p.category !== category
    );
    return [...sameCat, ...others].slice(0, limit);
  }

  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .neq("slug", currentSlug)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit * 2);

  if (!data) return [];
  const all = data as Post[];
  const sameCat = all.filter((p) => p.category === category);
  const others = all.filter((p) => p.category !== category);
  return [...sameCat, ...others].slice(0, limit);
}

export async function getAdminPosts(): Promise<Post[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error || !data) {
    console.error("[getAdminPosts] Supabase error:", error?.message);
    return [];
  }
  return data as Post[];
}

export async function getAdminPostById(id: string): Promise<Post | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as Post;
}
