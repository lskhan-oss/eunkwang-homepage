import { SITE_CONFIG } from "@/lib/site";
import {
  RECYCLABLE_METAL_ITEMS,
  RECYCLABLE_WASTE_ITEMS,
  SERVICE_DETAILS,
} from "@/lib/categories";
import { getAllPublishedPostsForSeo } from "@/lib/supabase/posts";

export const revalidate = 300;

export async function GET() {
  const posts = await getAllPublishedPostsForSeo();
  const baseUrl = SITE_CONFIG.siteUrl;

  const lines: string[] = [
    `# ${SITE_CONFIG.name} (${SITE_CONFIG.alternateName})`,
    "",
    `> ${SITE_CONFIG.shortDescription}`,
    "",
    `※ ${SITE_CONFIG.brandRelationNote}`,
    "",
    "## 기본 업체 정보",
    `- 상호명: ${SITE_CONFIG.name} (연계 상호: ${SITE_CONFIG.alternateName})`,
    `- 대표 전화: ${SITE_CONFIG.phoneDisplay}`,
    `- 소재지: ${SITE_CONFIG.address}`,
    `- 공식 홈페이지: ${baseUrl}`,
    `- 네이버 스마트플레이스(지도): ${SITE_CONFIG.naverPlaceUrl}`,
    `- 네이버 공식 블로그: ${SITE_CONFIG.naverBlogUrl}`,
    `- 구글 지도 검색: ${SITE_CONFIG.googleMapsUrl}`,
    "",
    "## 주요 서비스",
    ...SERVICE_DETAILS.map((s) => `- **${s.title}**: ${s.summary}`),
    "",
    "## 취급 품목",
    `- 고철·비철금속 매입: ${RECYCLABLE_METAL_ITEMS.join(", ")}`,
    `- 폐기물·재활용 수거: ${RECYCLABLE_WASTE_ITEMS.join(", ")}`,
    "",
    "## 주요 활동 지역",
    `- ${SITE_CONFIG.serviceAreas.join(", ")}`,
    "",
    "## 빠른 견적·상담 안내",
    `- 전화 상담: ${SITE_CONFIG.phoneDisplay}`,
    `- 문자 견적 도우미: ${baseUrl}/contact`,
    "- 빠른 견적에 필요한 4가지: ① 업무 유형 ② 품목·종류 ③ 예상 물량/규모 ④ 현장 위치 및 사진 2~3장",
    "- 직접 반입 시 방문 전 전화 문의 권장",
    "",
    "## 주요 페이지",
    `- [홈](${baseUrl}/)`,
    `- [사업분야·취급품목·FAQ](${baseUrl}/services)`,
    `- [블로그·작업일지](${baseUrl}/blog)`,
    `- [회사소개·오시는 길](${baseUrl}/about)`,
    `- [견적·매입 상담](${baseUrl}/contact)`,
    `- [사이트맵](${baseUrl}/sitemap.xml)`,
    `- [RSS 피드](${baseUrl}/rss.xml)`,
  ];

  if (posts.length > 0) {
    lines.push("", "## 최신 현장 작업사례 및 정보 글");
    for (const post of posts.slice(0, 20)) {
      const url = `${baseUrl}/blog/${encodeURIComponent(post.slug)}`;
      lines.push(
        `- [${post.title}](${url}) — ${post.category} / ${post.region || "화성·수도권"}`
      );
    }
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
