import { SITE_CONFIG } from "@/lib/site";

export interface PromoBanner {
  id: "1" | "2" | "3" | "4";
  label: string;
  imageUrl: string;
  alt: string;
}

export type PromoBannerMode = "rotate" | "1" | "2" | "3" | "4" | "none";

export const PROMO_BANNERS: readonly PromoBanner[] = [
  {
    id: "1",
    label: "1번 · 공장철거·고철매입 원스톱 (네이비·골드)",
    imageUrl: "/images/banners/banner-1.webp",
    alt: `${SITE_CONFIG.name} 공장철거 기계철거 고철 비철 매입 원스톱 무료 견적 상담 ${SITE_CONFIG.phoneDisplay}`,
  },
  {
    id: "2",
    label: "2번 · 사진 2~3장 빠른 견적 (에메랄드·골드)",
    imageUrl: "/images/banners/banner-2.webp",
    alt: `${SITE_CONFIG.name} 현장 사진 빠른 견적 안내 수도권 전국 출장 상담 ${SITE_CONFIG.phoneDisplay}`,
  },
  {
    id: "3",
    label: "3번 · 구리·전선·모터 고가 매입 (브라운·앰버)",
    imageUrl: "/images/banners/banner-3.webp",
    alt: `${SITE_CONFIG.name} 구리 폐전선 전기모터 고철 비철금속 정직 매입 문의 ${SITE_CONFIG.phoneDisplay}`,
  },
  {
    id: "4",
    label: "4번 · 공장폐기물·원상복구 처리 (딥블루·스카이)",
    imageUrl: "/images/banners/banner-4.webp",
    alt: `${SITE_CONFIG.name} 공장폐기물 폐플라스틱 폐목재 처리 및 원상복구 상담 ${SITE_CONFIG.phoneDisplay}`,
  },
] as const;

let runtimeRotationOffset = 0;

export function selectPromoBanner(
  mode: PromoBannerMode = "rotate",
  existingPostCount = 0
): PromoBanner | null {
  if (mode === "none") return null;

  if (mode !== "rotate") {
    return PROMO_BANNERS.find((b) => b.id === mode) || PROMO_BANNERS[0];
  }

  const idx =
    (Math.max(0, existingPostCount) + runtimeRotationOffset) %
    PROMO_BANNERS.length;
  runtimeRotationOffset = (runtimeRotationOffset + 1) % PROMO_BANNERS.length;
  return PROMO_BANNERS[idx];
}

export function appendPromoBannerMarkdown(
  markdown: string,
  banner: PromoBanner | null
): string {
  if (!banner) return markdown;
  const safeAlt = banner.alt.replace(/[\[\]]/g, "");
  return `${markdown.trim()}\n\n---\n\n[![${safeAlt}](${banner.imageUrl})](${SITE_CONFIG.phoneHref})`;
}
