import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Recycle,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import {
  PROCESS_STEPS,
  RECYCLABLE_METAL_ITEMS,
  RECYCLABLE_WASTE_ITEMS,
  SERVICE_DETAILS,
} from "@/lib/categories";
import { SITE_CONFIG } from "@/lib/site";
import { getPublishedPosts } from "@/lib/supabase/posts";
import { PostCard } from "@/components/blog/PostCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { posts: recentPosts, isSampleData } = await getPublishedPosts({ limit: 6 });

  return (
    <>
      {/* 1. 히어로 섹션 */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-industrial.jpg"
          alt="은광수지(은광자원) 공장 설비 철거 및 자원 재활용 현장"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/88 to-slate-900/65" />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1.5 text-xs font-bold text-amber-300 sm:text-sm">
              <Recycle className="h-4 w-4 text-emerald-400" />
              화성 · 동탄 중심 수도권 및 전국 사업장 상담
            </div>

            <h1 className="mt-5 text-3xl font-extrabold leading-[1.2] tracking-tight sm:text-5xl lg:text-[54px]">
              공장철거·기계철거부터
              <br />
              <span className="text-amber-400">고철·비철 매입, 폐기물 처리</span>까지
              <br />
              은광수지가 한 번에
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              철거 현장에서 회수되는 구리·알루미늄·스테인리스·폐전선·전기모터 등 금속 자원을
              정직하게 선별·정산하여 <strong>전체 철거 비용 부담을 줄여드립니다.</strong>
            </p>
            <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
              ※ {SITE_CONFIG.brandRelationNote}
            </p>

            {/* CTA 버튼 */}
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-400"
              >
                <Phone className="h-5 w-5" />
                <span>{SITE_CONFIG.phoneDisplay} 전화 상담</span>
              </a>
              <Link
                href="/contact#sms-helper"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg transition hover:bg-emerald-500"
              >
                <MessageSquare className="h-5 w-5" />
                <span>10초 문자 견적 작성</span>
              </Link>
              {SITE_CONFIG.kakaoUrl && (
                <a
                  href={SITE_CONFIG.kakaoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FEE500] px-6 py-3.5 text-base font-extrabold text-[#191919] shadow-lg transition hover:brightness-95"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>카카오톡 상담</span>
                </a>
              )}
            </div>

            {/* 신뢰 배지 */}
            <div className="mt-10 grid max-w-2xl grid-cols-1 gap-3 border-t border-white/15 pt-6 text-sm sm:grid-cols-3">
              <div className="flex items-center gap-2 text-slate-200">
                <Wrench className="h-4 w-4 shrink-0 text-amber-400" />
                <span>기계·설비·시설물 원스톱</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>회수 금속 투명 선별·상계</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Truck className="h-4 w-4 shrink-0 text-amber-400" />
                <span>방문 매입 · 직접 반입 가능</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4대 핵심 사업 분야 */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold text-emerald-700">CORE SERVICES</p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                은광수지 주요 사업 분야
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                공장 이전·폐업 정리부터 정기 폐기물 수거, 비철금속 매입까지 현장 맞춤형으로 진행합니다.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 transition hover:text-emerald-700"
            >
              사업 분야 자세히 보기
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_DETAILS.map((service) => (
              <Link
                key={service.id}
                href={`/services#${service.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-slate-300 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-emerald-700">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold text-amber-700">
                    {service.subtitle}
                  </p>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                    {service.summary}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-slate-900">
                    상세 안내
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. 최신 블로그 · 작업일지 */}
      <section className="border-y border-slate-200 bg-slate-50 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold text-emerald-700">BLOG & WORK LOG</p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                최신 블로그 · 작업 정보
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                공장철거, 금속 매입 기준, 폐기물 비용 절감 팁과 현장 소식을 꾸준히 올립니다.
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-slate-100"
            >
              전체 포스팅 보기
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isSampleData && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
              현재 초기 샘플 포스팅이 표시되고 있습니다. Supabase 연결 후 관리자(
              <Link href="/admin" className="font-bold underline">
                /admin
              </Link>
              )에서 새 글을 직접 발행할 수 있습니다.
            </p>
          )}

          {recentPosts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
              <p className="text-base font-bold text-slate-800">
                아직 발행된 블로그·작업일지 글이 없습니다.
              </p>
              <Link
                href="/admin/posts/new"
                className="mt-4 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-amber-300"
              >
                관리자에서 첫 글 쓰기
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. 원스톱 비용 절감 프로세스 */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-bold text-amber-600">ONE-STOP PROCESS</p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              비용을 줄이는 5단계 원스톱 진행 절차
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              철거·금속 매입·폐기물 처리를 한 번에 연결해 중복 비용과 일정 지연을 줄입니다.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-extrabold text-amber-400">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 취급 품목 한눈에 보기 */}
      <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* 금속류 */}
            <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-white p-7 shadow-sm">
              <span className="inline-block rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-slate-950">
                고철 · 비철금속 매입
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-slate-900">
                주요 회수·매입 금속 품목
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                화성 장안면 직접 반입 및 수도권·전국 방문 매입 상담이 가능합니다.
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {RECYCLABLE_METAL_ITEMS.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 폐기물/재활용 */}
            <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-7 shadow-sm">
              <span className="inline-block rounded-full bg-emerald-700 px-3 py-1 text-xs font-extrabold text-white">
                폐기물처리 · 자원 재활용
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-slate-900">
                주요 수거·처리 사업장 품목
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                성상별 분리로 재활용 자원을 선별하여 처리 비용 부담을 낮춥니다.
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {RECYCLABLE_WASTE_ITEMS.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs leading-relaxed text-emerald-900">
                <strong>비용 절감 팁:</strong> 폐플라스틱·폐목재·고철을 혼합폐기물과 따로
                보관하시면 수거 시간과 처리 비용을 모두 줄일 수 있습니다.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 활동 지역 */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-7 sm:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                  <MapPin className="h-4 w-4" />
                  SERVICE AREA
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  화성 장안면 거점, 수도권 및 전국 출장 상담
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  소재지: {SITE_CONFIG.address} — 직접 반입 시 방문 전 전화 문의 부탁드립니다.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 lg:max-w-lg lg:justify-end">
                {SITE_CONFIG.serviceAreas.map((area) => (
                  <span
                    key={area}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. 하단 CTA 배너 */}
      <section className="bg-slate-950 py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span className="inline-block rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-bold text-amber-300">
            무료 상담 · 빠른 견적 안내
          </span>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
            품목 · 물량 · 지역 · 사진 4가지만 알려주세요
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            공장기계철거, 시설물철거, 고철·비철 매입, 폐기물 처리까지
            은광수지(은광자원)가 가장 합리적인 방법을 바로 안내해 드립니다.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-7 py-4 text-base font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-400"
            >
              <Phone className="h-5 w-5" />
              {SITE_CONFIG.phoneDisplay}
            </a>
            <Link
              href="/contact#sms-helper"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-4 text-base font-bold text-white shadow-lg transition hover:bg-emerald-500"
            >
              <MessageSquare className="h-5 w-5" />
              문자 견적 도우미 열기
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
