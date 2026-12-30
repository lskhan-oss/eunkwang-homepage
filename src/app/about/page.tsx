import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageSquare,
  Phone,
  Recycle,
  Scale,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "회사소개 · 오시는 길",
  description:
    "경기도 화성시 장안면 기반 은광수지(은광자원) 소개. 공장기계철거, 시설물철거, 고철·비철금속 매입, 폐기물처리 및 자원 재활용 전문.",
};

const STRENGTHS = [
  {
    icon: Recycle,
    title: "자원순환 중심 원스톱",
    desc: "철거와 폐기물 수거를 분리하지 않고 재활용 가능한 금속 자원을 선별해 비용 효율을 높입니다.",
  },
  {
    icon: Scale,
    title: "정직하고 투명한 선별·정산",
    desc: "구리, 알루미늄, 스테인리스, 폐전선, 전기모터 등 재질별로 꼼꼼히 구분해 안내합니다.",
  },
  {
    icon: ShieldCheck,
    title: "안전 우선 현장 시공",
    desc: "전력·배관 차단 확인, 장비 진입 동선 점검 등 기본 안전 원칙을 지켜 작업합니다.",
  },
  {
    icon: Truck,
    title: "화성 거점 · 수도권·전국 상담",
    desc: "화성시 장안면을 기반으로 향남·팔탄·동탄, 평택·오산·수원·용인·안산·시흥 및 전국 출장을 상담합니다.",
  },
];

export default function AboutPage() {
  const naverMapUrl = SITE_CONFIG.naverPlaceUrl;
  const kakaoMapUrl = `https://map.kakao.com/link/search/${encodeURIComponent(SITE_CONFIG.address)}`;
  const googleMapsUrl = SITE_CONFIG.googleMapsUrl;

  return (
    <>
      <section className="bg-slate-950 py-14 text-white sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-bold text-amber-400">ABOUT US</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {SITE_CONFIG.name} 소개
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            현장의 고민을 덜어드리고, 버려지는 자원에 새로운 가치를 더합니다.
          </p>
        </div>
      </section>

      {/* 인사말 */}
      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              인사말
            </span>
            <h2 className="mt-3 text-2xl font-extrabold leading-snug text-slate-900 sm:text-3xl">
              정직한 철거와 자원 회수로
              <br />
              신뢰받는 현장 파트너가 되겠습니다
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                안녕하십니까. <strong className="text-slate-900">{SITE_CONFIG.name}</strong>을
                찾아주셔서 진심으로 감사합니다.
              </p>
              <p>
                공장 이전이나 폐업, 설비 교체, 사업장 정리는 생각보다 신경 쓸 일이 많습니다.
                철거 업체와 폐기물 수거 업체, 고철·비철 매입 업체를 따로 찾다 보면
                비용과 시간이 불필요하게 늘어나기 쉽습니다.
              </p>
              <p>
                은광수지는 <strong className="text-slate-900">공장기계·설비철거, 시설물철거,
                고철·비철금속 매입, 공장폐기물 처리 및 자원 재활용</strong>을 하나의 흐름으로
                연결해, 고객님 현장에 꼭 맞는 합리적이고 안전한 해법을 제안해 드립니다.
              </p>
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 sm:text-sm">
                ※ {SITE_CONFIG.brandRelationNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-industrial.jpg"
                alt="은광수지(은광자원) 산업현장 자원 재활용 이미지"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 강점 */}
      <section className="border-y border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-slate-900 sm:text-3xl">
            은광수지가 지켜가는 4가지 원칙
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STRENGTHS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-amber-400">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 기본 정보 & 오시는 길 */}
      <section id="location" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            업체 정보 · 오시는 길
          </h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-7 lg:col-span-5">
              <dl className="space-y-5 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    상호명
                  </dt>
                  <dd className="mt-1 text-lg font-extrabold text-slate-900">
                    {SITE_CONFIG.name}{" "}
                    <span className="text-sm font-semibold text-emerald-700">
                      (연계 상호: {SITE_CONFIG.alternateName})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    대표 연락처
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="inline-flex items-center gap-2 text-lg font-extrabold text-emerald-700 hover:underline"
                    >
                      <Phone className="h-5 w-5" />
                      {SITE_CONFIG.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    사업장 주소
                  </dt>
                  <dd className="mt-1 flex items-start gap-2 font-semibold text-slate-800">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{SITE_CONFIG.address}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    주요 업무
                  </dt>
                  <dd className="mt-2 space-y-1.5 text-slate-700">
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      공장기계·생산설비·시설물 철거
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      고철·비철금속(구리·전선·모터 등) 회수·매입
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      폐기물처리 및 자원 재활용
                    </p>
                  </dd>
                </div>
              </dl>

              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                고철·비철금속 <strong>직접 반입</strong> 시 원활한 안내를 위해 방문 전
                <strong> {SITE_CONFIG.phoneDisplay}</strong>로 미리 연락 부탁드립니다.
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-8 text-white lg:col-span-7">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
                  <MapPin className="h-3.5 w-3.5" />
                  위치 안내
                </span>
                <h3 className="mt-4 text-2xl font-extrabold">
                  {SITE_CONFIG.address}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  아래 버튼으로 네이버 지도 또는 카카오맵에서 실시간 길찾기를 바로 실행하실 수 있습니다.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={naverMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#03C75A] px-5 py-3 text-sm font-extrabold text-white transition hover:brightness-95"
                  >
                    네이버 플레이스 열기
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <a
                    href={kakaoMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#FEE500] px-5 py-3 text-sm font-extrabold text-[#191919] transition hover:brightness-95"
                  >
                    카카오맵 열기
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                  >
                    구글 지도 열기
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <a
                    href={SITE_CONFIG.naverBlogUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-5 py-3 text-sm font-bold text-emerald-100 transition hover:bg-emerald-500/30"
                  >
                    네이버 공식 블로그
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-3 border-t border-white/15 pt-6">
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400"
                >
                  <Phone className="h-4 w-4" />
                  전화 상담하기
                </a>
                <Link
                  href="/contact#sms-helper"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <MessageSquare className="h-4 w-4" />
                  문자 견적 작성
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
