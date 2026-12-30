import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { POST_CATEGORIES } from "@/lib/categories";
import { getPublishedPosts } from "@/lib/supabase/posts";
import { PostCard } from "@/components/blog/PostCard";

export const metadata: Metadata = {
  title: "블로그 · 작업일지",
  description:
    "은광수지(은광자원)의 공장철거, 기계철거, 시설물철거, 고철·비철금속 매입 기준, 폐기물처리 비용 절감 팁 및 현장 소식을 확인하세요.",
};

export const dynamic = "force-dynamic";

interface BlogPageProps {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const sp = await searchParams;
  const activeCategory = sp.category || "전체";
  const query = sp.q?.trim() || "";
  const pageNum = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const { posts, total, page, totalPages, isSampleData } =
    await getPublishedPosts({
      category: activeCategory,
      query,
      limit: 9,
      page: pageNum,
    });

  function buildUrl(next: { category?: string; q?: string; page?: number }) {
    const params = new URLSearchParams();
    const cat = next.category ?? activeCategory;
    const q = next.q ?? query;
    const p = next.page ?? 1;
    if (cat && cat !== "전체") params.set("category", cat);
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
  }

  return (
    <>
      <section className="bg-slate-950 py-14 text-white sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-bold text-amber-400">BLOG & WORK LOG</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            블로그 · 작업일지
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            화성·동탄·수도권 및 전국 현장의 철거 노하우, 비철금속 매입 기준,
            폐기물 비용 절감 정보를 꾸준히 공유합니다.
          </p>

          {/* 검색 폼 */}
          <form
            action="/blog"
            method="GET"
            className="mt-7 flex max-w-xl gap-2"
          >
            {activeCategory !== "전체" && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="지역, 품목, 키워드 검색 (예: 화성, 구리, 폐플라스틱)"
                className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:bg-white/15 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400"
            >
              검색
            </button>
          </form>
        </div>
      </section>

      <section className="bg-slate-50 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* 카테고리 필터 */}
          <div className="flex flex-wrap gap-2">
            {["전체", ...POST_CATEGORIES].map((cat) => {
              const selected = activeCategory === cat;
              return (
                <Link
                  key={cat}
                  href={buildUrl({ category: cat, page: 1 })}
                  className={`rounded-full border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    selected
                      ? "border-slate-900 bg-slate-900 text-amber-300 shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>

          {/* 결과 요약 */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p>
              총 <strong className="text-slate-900">{total}</strong>개의 포스팅
              {query && (
                <>
                  {" "}
                  · 검색어: <strong className="text-emerald-700">&ldquo;{query}&rdquo;</strong>
                </>
              )}
            </p>
            {(query || activeCategory !== "전체") && (
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
                필터 초기화
              </Link>
            )}
          </div>

          {isSampleData && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
              안내: 현재 초기 샘플 글이 노출 중입니다. Supabase 연결 후 관리자 페이지(
              <Link href="/admin" className="font-bold underline">
                /admin
              </Link>
              )에서 발행한 글이 이곳에 즉시 반영됩니다.
            </div>
          )}

          {/* 목록 그리드 */}
          {posts.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center">
              <p className="text-lg font-extrabold text-slate-900">
                조건에 맞는 포스팅이 없습니다.
              </p>
              <p className="mt-2 text-sm text-slate-600">
                다른 검색어나 카테고리로 찾아보세요.
              </p>
              <Link
                href="/blog"
                className="mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-amber-300"
              >
                전체 글 보기
              </Link>
            </div>
          ) : (
            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          {/* 페이지네이션 */}
          {totalPages > 1 && (
            <nav
              className="mt-12 flex items-center justify-center gap-2"
              aria-label="페이지 이동"
            >
              <Link
                href={buildUrl({ page: Math.max(1, page - 1) })}
                aria-disabled={page <= 1}
                className={`inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                  page <= 1
                    ? "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
                이전
              </Link>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildUrl({ page: p })}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold ${
                    p === page
                      ? "border-slate-900 bg-slate-900 text-amber-300"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {p}
                </Link>
              ))}

              <Link
                href={buildUrl({ page: Math.min(totalPages, page + 1) })}
                aria-disabled={page >= totalPages}
                className={`inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                  page >= totalPages
                    ? "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                다음
                <ChevronRight className="h-4 w-4" />
              </Link>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
