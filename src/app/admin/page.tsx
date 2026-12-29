import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, PenSquare } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getAdminPosts } from "@/lib/supabase/posts";
import { formatDate } from "@/lib/utils";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { AdminPostRowActions } from "@/components/admin/AdminPostRowActions";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();

  if (!session.configured) {
    return (
      <div className="min-h-screen bg-slate-100">
        <AdminHeader />
        <div className="px-4 py-12">
          <SetupNotice />
        </div>
      </div>
    );
  }

  if (!session.user) {
    redirect("/admin/login");
  }

  const posts = await getAdminPosts();
  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.filter((p) => p.status === "draft").length;

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader userEmail={session.user.email} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              포스팅 관리 대시보드
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              새 글을 작성해 발행하면 홈페이지 블로그와 네이버·구글 사이트맵에 바로 반영됩니다.
            </p>
          </div>
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <PenSquare className="h-4 w-4" />
            새 블로그 글 쓰기 (AI 자동 생성)
          </Link>
        </div>

        {/* 요약 카드 */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-slate-500">전체 글</p>
            <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
              {posts.length}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm">
            <p className="text-xs font-bold text-emerald-800">발행됨 (노출 중)</p>
            <p className="mt-1.5 text-3xl font-extrabold text-emerald-700">
              {publishedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm">
            <p className="text-xs font-bold text-amber-800">임시저장 (비공개)</p>
            <p className="mt-1.5 text-3xl font-extrabold text-amber-700">
              {draftCount}
            </p>
          </div>
        </div>

        {/* 글 목록 테이블 */}
        <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {posts.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <FileText className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-base font-extrabold text-slate-900">
                아직 작성된 글이 없습니다.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                첫 번째 현장 사례나 정보 글을 올려 검색 노출을 시작해보세요.
              </p>
              <Link
                href="/admin/posts/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-amber-300"
              >
                <PenSquare className="h-4 w-4" />
                첫 포스팅 작성하기
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">상태</th>
                    <th className="px-5 py-3.5">제목</th>
                    <th className="px-5 py-3.5">카테고리</th>
                    <th className="px-5 py-3.5">지역</th>
                    <th className="px-5 py-3.5">수정일</th>
                    <th className="px-5 py-3.5 text-right">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            post.status === "published"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {post.status === "published" ? "발행됨" : "임시저장"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          className="font-bold text-slate-900 hover:text-emerald-700 hover:underline"
                        >
                          {post.title}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-600">
                        {post.category}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {post.region || "-"}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(post.updated_at || post.created_at)}
                      </td>
                      <td className="px-5 py-4">
                        <AdminPostRowActions
                          id={post.id}
                          title={post.title}
                          status={post.status}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
