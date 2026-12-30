"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, MessageSquare, Phone, Recycle, ShieldCheck } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site";

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-slate-800 bg-slate-950 pb-24 text-slate-300 md:pb-12">
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* 회사 정보 */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
                <Recycle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-lg font-extrabold tracking-tight">
                  {SITE_CONFIG.name}{" "}
                  <span className="text-xs font-semibold text-amber-300">
                    ({SITE_CONFIG.alternateName})
                  </span>
                </p>
                <p className="text-xs font-medium text-emerald-400">
                  자원 재활용 · 철거 · 금속매입 전문
                </p>
              </div>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {SITE_CONFIG.shortDescription}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              ※ {SITE_CONFIG.brandRelationNote}
            </p>
            <div className="mt-5 space-y-2 text-sm">
              <p className="flex items-center gap-2 text-amber-300">
                <Phone className="h-4 w-4 shrink-0" />
                <a href={SITE_CONFIG.phoneHref} className="font-bold hover:underline">
                  {SITE_CONFIG.phoneDisplay}
                </a>
              </p>
              <p className="flex items-start gap-2 text-slate-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{SITE_CONFIG.address}</span>
              </p>
            </div>
          </div>

          {/* 바로가기 */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-white">메뉴</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-slate-400 transition hover:text-white">
                  홈
                </Link>
              </li>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 빠른 상담 & 활동지역 */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-white">주요 활동 지역</h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              화성 전 지역(장안·향남·팔탄·동탄·양감·우정·봉담·정남·남양·마도·송산),
              평택, 오산, 수원, 용인, 안산, 시흥 등 수도권 및 전국 사업장 상담
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
              >
                <Phone className="h-3.5 w-3.5" />
                전화 상담
              </a>
              <Link
                href="/contact#sms-helper"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                문자 견적
              </Link>
              <a
                href={SITE_CONFIG.naverPlaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/70 bg-emerald-950/60 px-3.5 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-900/60"
              >
                네이버 지도
              </a>
              <a
                href={SITE_CONFIG.naverBlogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-800"
              >
                네이버 블로그
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name} ({SITE_CONFIG.alternateName}). All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/rss.xml"
              className="transition hover:text-slate-300"
            >
              RSS
            </Link>
            <Link
              href="/sitemap.xml"
              className="transition hover:text-slate-300"
            >
              사이트맵
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-slate-500 transition hover:text-slate-300"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              관리자
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
