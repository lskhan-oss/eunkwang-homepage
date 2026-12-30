"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Phone, Recycle, X } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // 관리자 화면에서는 별도 전용 헤더 사용
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* 브랜드 로고 */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 transition hover:opacity-90"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shadow-sm">
            <Recycle className="h-5 w-5" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {SITE_CONFIG.name}
            </span>
            <span className="mt-1 text-[11px] font-medium text-emerald-700">
              {SITE_CONFIG.alternateName} 연계 · 철거·폐기물·매입
            </span>
          </div>
        </Link>

        {/* PC 내비게이션 */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="주요 메뉴">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-[15px] font-semibold transition ${
                  active
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 우측 전화 CTA + 모바일 메뉴 버튼 */}
        <div className="flex items-center gap-2">
          <a
            href={SITE_CONFIG.phoneHref}
            className="hidden items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-amber-300 shadow-sm transition hover:bg-slate-800 sm:inline-flex"
          >
            <Phone className="h-4 w-4" />
            <span>{SITE_CONFIG.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50 md:hidden"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* 모바일 드로어 메뉴 */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1" aria-label="모바일 메뉴">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-semibold ${
                    active
                      ? "bg-slate-900 text-amber-300"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <a
            href={SITE_CONFIG.phoneHref}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-base font-extrabold text-slate-950 shadow-sm"
          >
            <Phone className="h-5 w-5" />
            <span>전화 상담 {SITE_CONFIG.phoneDisplay}</span>
          </a>
        </div>
      )}
    </header>
  );
}
