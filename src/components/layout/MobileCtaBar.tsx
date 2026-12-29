"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, MessageSquare, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

export function MobileCtaBar() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const hasKakao = Boolean(SITE_CONFIG.kakaoUrl);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800 bg-slate-950/95 px-3 py-2.5 backdrop-blur md:hidden"
      role="region"
      aria-label="빠른 상담 버튼"
    >
      <div className={`grid gap-2 ${hasKakao ? "grid-cols-3" : "grid-cols-2"}`}>
        <a
          href={SITE_CONFIG.phoneHref}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-3 text-sm font-extrabold text-slate-950 shadow-sm active:scale-[0.99]"
        >
          <Phone className="h-4 w-4" />
          <span>전화 상담</span>
        </a>
        <Link
          href="/contact#sms-helper"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm active:scale-[0.99]"
        >
          <MessageSquare className="h-4 w-4" />
          <span>문자 견적</span>
        </Link>
        {hasKakao && (
          <a
            href={SITE_CONFIG.kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] py-3 text-sm font-extrabold text-[#191919] shadow-sm active:scale-[0.99]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>카톡 상담</span>
          </a>
        )}
      </div>
    </div>
  );
}
