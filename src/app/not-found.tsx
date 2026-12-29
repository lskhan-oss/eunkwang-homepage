import Link from "next/link";
import { ArrowLeft, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-20">
      <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-extrabold text-amber-600">404</p>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          주소가 변경되었거나 삭제된 페이지입니다.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-amber-300"
          >
            <ArrowLeft className="h-4 w-4" />
            홈으로 이동
          </Link>
          <a
            href={SITE_CONFIG.phoneHref}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700"
          >
            <Phone className="h-4 w-4" />
            {SITE_CONFIG.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
