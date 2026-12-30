import type { Metadata } from "next";
import {
  Camera,
  MapPin,
  MessageCircle,
  MessageSquare,
  Package,
  Phone,
  Scale,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { SmsQuoteHelper } from "@/components/contact/SmsQuoteHelper";

export const metadata: Metadata = {
  title: "견적 · 매입 상담",
  description:
    "은광수지(은광자원) 전화·문자·카카오톡 빠른 상담 안내. 공장철거, 기계철거, 폐기물처리, 고철·비철금속 매입 견적을 10초 문자 견적 도우미로 간편하게 문의하세요.",
};

interface ContactPageProps {
  searchParams: Promise<{ type?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const { type } = await searchParams;
  const hasKakao = Boolean(SITE_CONFIG.kakaoUrl);

  return (
    <>
      <section className="bg-slate-950 py-14 text-white sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-bold text-amber-400">CONTACT</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            견적 · 매입 상담
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            전화·문자·카카오톡으로 가장 빠르게 상담해 드립니다. 복잡한 가입 없이 바로 연락하세요.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
          {/* 빠른 연락 수단 카드 */}
          <div className={`grid gap-5 ${hasKakao ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
            <a
              href={SITE_CONFIG.phoneHref}
              className="group flex flex-col justify-between rounded-3xl border border-amber-300 bg-slate-900 p-7 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
                  <Phone className="h-6 w-6" />
                </span>
                <h2 className="mt-4 text-xl font-extrabold">전화 바로 상담</h2>
                <p className="mt-1.5 text-sm text-slate-300">
                  급한 철거 일정이나 대량 매입 상담은 전화가 가장 빠릅니다.
                </p>
              </div>
              <p className="mt-6 text-2xl font-extrabold tracking-tight text-amber-400 group-hover:underline">
                {SITE_CONFIG.phoneDisplay}
              </p>
            </a>

            <a
              href="#sms-helper"
              className="group flex flex-col justify-between rounded-3xl border border-emerald-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <MessageSquare className="h-6 w-6" />
                </span>
                <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                  문자 · 사진 견적 문의
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  아래 도우미로 문구를 자동 생성하고 현장 사진과 함께 문자로 보내세요.
                </p>
              </div>
              <p className="mt-6 text-sm font-extrabold text-emerald-700 group-hover:underline">
                문자 견적 도우미로 이동 ↓
              </p>
            </a>

            {hasKakao && (
              <a
                href={SITE_CONFIG.kakaoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-3xl border border-yellow-300 bg-[#FEE500] p-7 text-[#191919] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#191919] text-[#FEE500]">
                    <MessageCircle className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 text-xl font-extrabold">카카오톡 상담</h2>
                  <p className="mt-1.5 text-sm text-[#191919]/80">
                    복사한 견적 문구와 현장 사진을 카톡으로 편하게 전송하세요.
                  </p>
                </div>
                <p className="mt-6 text-sm font-extrabold underline">
                  카카오톡 채팅 열기 →
                </p>
              </a>
            )}
          </div>

          {/* 4가지 필수 정보 안내 */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Package, title: "01. 품목 · 종류", desc: "기계, 철골, 구리, 전선, 폐플라스틱 등" },
              { icon: Scale, title: "02. 예상 물량", desc: "대략적인 톤수, 대수, 공장 평수" },
              { icon: MapPin, title: "03. 현장 위치", desc: "화성·동탄·평택·수도권 등 시/군/구" },
              { icon: Camera, title: "04. 현장 사진", desc: "전체 및 근접 사진 2~3장 권장" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-900">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 스마트 문자 견적 도우미 */}
          <SmsQuoteHelper defaultWorkType={type} />
        </div>
      </section>
    </>
  );
}
