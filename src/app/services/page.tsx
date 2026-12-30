import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Phone,
} from "lucide-react";
import { FAQS, PROCESS_STEPS, SERVICE_DETAILS } from "@/lib/categories";
import { SITE_CONFIG } from "@/lib/site";
import { getAllPublishedPostsForSeo } from "@/lib/supabase/posts";
import { PostCard } from "@/components/blog/PostCard";

export const metadata: Metadata = {
  title: "사업분야 · 취급품목",
  description:
    "은광수지(은광자원)의 공장기계·설비철거, 시설물·구조물철거, 고철·비철금속 매입·회수, 공장폐기물·산업폐기물 처리 및 자원 재활용 상세 안내.",
};

export const revalidate = 60;

export default async function ServicesPage() {
  const allPosts = await getAllPublishedPostsForSeo();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* 상단 배너 */}
      <section className="bg-slate-950 py-14 text-white sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-bold text-amber-400">SERVICES</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            사업분야 및 취급품목 안내
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            공장철거·기계철거·비철금속 매입·폐기물 처리를 하나의 흐름으로 연결해
            비용 절감과 신속한 현장 마무리를 지원합니다.
          </p>

          {/* 앵커 네비 */}
          <div className="mt-6 flex flex-wrap gap-2">
            {SERVICE_DETAILS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-500 hover:text-slate-950 sm:text-sm"
              >
                {s.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 상세 사업 섹션 */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl space-y-20 px-4 sm:px-6">
          {SERVICE_DETAILS.map((service, idx) => {
            const related = allPosts
              .filter((p) => p.category === service.category)
              .slice(0, 3);
            const isEven = idx % 2 === 1;

            return (
              <article
                key={service.id}
                id={service.id}
                className="scroll-mt-24 border-b border-slate-200 pb-16 last:border-b-0 last:pb-0"
              >
                <div className="grid items-center gap-8 lg:grid-cols-12">
                  <div className={`lg:col-span-5 ${isEven ? "lg:order-2" : ""}`}>
                    <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={service.image}
                        alt={service.title}
                        className="aspect-[16/11] w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className={`lg:col-span-7 ${isEven ? "lg:order-1" : ""}`}>
                    <span className="inline-block rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-amber-300">
                      0{idx + 1} · {service.category}
                    </span>
                    <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                      {service.title}
                    </h2>
                    <p className="mt-1.5 text-sm font-semibold text-emerald-700">
                      {service.subtitle}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {service.summary}
                    </p>

                    <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                      {service.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {service.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
                      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                      <span>
                        <strong>상담 팁:</strong> {service.costTip}
                      </span>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href={`/contact?type=${encodeURIComponent(service.category)}#sms-helper`}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                      >
                        <MessageSquare className="h-4 w-4" />
                        이 분야 문자 견적 작성
                      </Link>
                      <a
                        href={SITE_CONFIG.phoneHref}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-50"
                      >
                        <Phone className="h-4 w-4" />
                        {SITE_CONFIG.phoneDisplay}
                      </a>
                    </div>
                  </div>
                </div>

                {/* 분야별 관련 블로그 글 */}
                {related.length > 0 && (
                  <div className="mt-10 rounded-3xl bg-slate-50 p-6">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-base font-extrabold text-slate-900">
                        관련 블로그·작업 정보
                      </h3>
                      <Link
                        href={`/blog?category=${encodeURIComponent(service.category)}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                      >
                        더 보기
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {related.map((post) => (
                        <PostCard key={post.id} post={post} />
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 진행 절차 요약 */}
      <section className="border-y border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-slate-900">
            진행 절차 한눈에 보기
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <span className="text-xs font-extrabold text-amber-600">
                  STEP {s.step}
                </span>
                <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                  {s.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <HelpCircle className="h-4 w-4" />
              FAQ
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              자주 묻는 질문
            </h2>
          </div>

          <div className="mt-8 space-y-4">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-5 open:border-slate-300 open:bg-white open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-slate-900">
                  <span>{faq.q}</span>
                  <span className="shrink-0 text-xl font-normal text-slate-400 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
