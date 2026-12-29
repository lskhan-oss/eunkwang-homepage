import Link from "next/link";
import { ExternalLink, LogOut, PenSquare, Recycle } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { signOutAction } from "@/app/admin/actions";

interface AdminHeaderProps {
  userEmail?: string | null;
}

export function AdminHeader({ userEmail }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
              <Recycle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold leading-none">{SITE_CONFIG.name} 관리자</p>
              <p className="mt-1 text-[11px] text-slate-400">블로그 포스팅 CMS</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {userEmail && (
            <span className="hidden text-xs text-slate-400 md:inline">
              {userEmail}
            </span>
          )}
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
          >
            <PenSquare className="h-3.5 w-3.5" />
            새 글 작성
          </Link>
          <Link
            href="/blog"
            target="_blank"
            className="hidden items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 sm:inline-flex"
          >
            사이트 보기
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          {userEmail && (
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
