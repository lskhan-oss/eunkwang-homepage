import Link from "next/link";
import { ArrowLeft, Database, KeyRound, UserPlus } from "lucide-react";

export function SetupNotice() {
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-8 shadow-sm">
      <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
        <Database className="h-3.5 w-3.5" />
        Supabase 연결 대기 중
      </div>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
        관리자 글쓰기 기능을 켜려면 Supabase 연결이 필요합니다
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        공개 홈페이지와 샘플 블로그는 지금도 정상 동작합니다. 아래 3단계를 마치면
        로그인 후 직접 사진과 글을 올리고 수정·삭제할 수 있습니다.
      </p>

      <ol className="mt-6 space-y-4 text-sm text-slate-700">
        <li className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <p className="font-bold text-slate-900">1. Supabase 무료 프로젝트 생성 & SQL 실행</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              프로젝트 내 <code className="rounded bg-slate-200 px-1.5 py-0.5">supabase/schema.sql</code> 파일 내용을
              Supabase 대시보드 → SQL Editor에 붙여넣고 실행하세요. (
              <code className="rounded bg-slate-200 px-1 py-0.5">posts</code> 테이블과{" "}
              <code className="rounded bg-slate-200 px-1 py-0.5">blog-images</code> 저장소가 자동 생성됩니다.)
            </p>
          </div>
        </li>
        <li className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold text-slate-900">
              2. <code className="rounded bg-slate-200 px-1.5 py-0.5">.env.local</code> 환경변수 입력
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              <code className="rounded bg-slate-200 px-1.5 py-0.5">.env.local.example</code>을 복사해{" "}
              <code className="rounded bg-slate-200 px-1.5 py-0.5">.env.local</code>로 저장한 뒤,
              <code className="rounded bg-slate-200 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>과{" "}
              <code className="rounded bg-slate-200 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를 입력하세요.
            </p>
          </div>
        </li>
        <li className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <UserPlus className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
          <div>
            <p className="font-bold text-slate-900">3. 관리자 계정 등록</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Supabase → Authentication → Providers(Email)에서 공개 회원가입(Enable Sign Ups)을 끄고,
              Users → Add User로 사장님 이메일과 비밀번호를 등록하면 설정이 완료됩니다.
            </p>
          </div>
        </li>
      </ol>

      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          홈페이지로 돌아가기
        </Link>
      </div>
    </div>
  );
}
