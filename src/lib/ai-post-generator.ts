import { z } from "zod";
import { POST_CATEGORIES, type PostCategory } from "@/lib/categories";
import {
  appendPromoBannerMarkdown,
  selectPromoBanner,
  type PromoBannerMode,
} from "@/lib/promo-banners";
import { SITE_CONFIG } from "@/lib/site";
import { slugify } from "@/lib/utils";

export interface AttachedPostImage {
  url: string;
  previewBase64?: string;
  mimeType?: string;
  originalName?: string;
}

export interface GeneratePostInput {
  keyword?: string;
  dailyWorkLog?: string;
  category?: PostCategory | "자동 선택";
  region?: string;
  extraNotes?: string;
  targetLength?: number;
  subheadingCount?: number;
  useWebSearch?: boolean;
  images?: AttachedPostImage[];
  bannerMode?: PromoBannerMode;
  existingPostCount?: number;
}

export interface GeneratedPostDraft {
  title: string;
  slug: string;
  category: PostCategory;
  region: string;
  tags: string[];
  excerpt: string;
  content: string;
  thumbnail_url: string;
  thumbnail_alt: string;
}

export interface GeneratedPostStats {
  totalChars: number;
  targetLength: number;
  sections: Array<{ heading: string; chars: number }>;
  webSearchCount: number;
  webSearchSource: string;
  embeddedImageCount: number;
  bannerLabel: string | null;
}

interface WebSearchItem {
  title: string;
  snippet?: string;
  date?: string;
  source?: string;
}

const DEFAULT_THUMBNAIL_BY_CATEGORY: Record<PostCategory, string> = {
  "공장기계·설비철거": "/images/machinery-demolition.jpg",
  "시설물·구조물철거": "/images/facility-demolition.jpg",
  "고철·비철금속 회수": "/images/scrap-metal.jpg",
  "공장폐기물·산업폐기물": "/images/waste-recycling.jpg",
  "현장 작업사례": "/images/hero-industrial.jpg",
  "공지·정보": "/images/hero-industrial.jpg",
};

const generatedSchema = z.object({
  title: z.string().trim().min(2),
  slug: z.string().trim().optional().default(""),
  category: z.string().trim().optional().default("공지·정보"),
  region: z.string().trim().optional().default("화성·수도권"),
  tags: z.array(z.string().trim()).optional().default([]),
  excerpt: z.string().trim().optional().default(""),
  thumbnail_alt: z.string().trim().optional().default(""),
  image_captions: z.array(z.string().trim()).optional().default([]),
  content: z.string().trim().min(50),
});

function resolveCategory(
  raw: string,
  requested?: PostCategory | "자동 선택"
): PostCategory {
  if (requested && requested !== "자동 선택") {
    return requested;
  }
  const exact = POST_CATEGORIES.find((c) => c === raw);
  if (exact) return exact;
  if (raw.includes("기계") || raw.includes("설비")) return "공장기계·설비철거";
  if (raw.includes("시설") || raw.includes("구조") || raw.includes("랙")) {
    return "시설물·구조물철거";
  }
  if (
    raw.includes("고철") ||
    raw.includes("비철") ||
    raw.includes("구리") ||
    raw.includes("매입") ||
    raw.includes("금속")
  ) {
    return "고철·비철금속 회수";
  }
  if (raw.includes("폐기물") || raw.includes("플라스틱") || raw.includes("목재")) {
    return "공장폐기물·산업폐기물";
  }
  if (raw.includes("사례") || raw.includes("후기")) return "현장 작업사례";
  return "공지·정보";
}

function getCandidateModels(): string[] {
  const configured = (process.env.GEMINI_MODEL || "").trim();
  const defaults = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3-flash-preview",
  ];
  return configured
    ? [configured, ...defaults.filter((m) => m !== configured)]
    : defaults;
}

function stripHtml(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function deriveSearchQuery(keyword?: string, dailyWorkLog?: string): string {
  const kw = (keyword || "").trim();
  if (kw.length >= 2) return kw;
  const log = (dailyWorkLog || "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return log.split(" ").slice(0, 5).join(" ") || "공장철거 고철 매입";
}

async function fetchNaverSearchItems(query: string): Promise<WebSearchItem[]> {
  const clientId = (process.env.NAVER_CLIENT_ID || "").trim();
  const clientSecret = (process.env.NAVER_CLIENT_SECRET || "").trim();
  if (!clientId || !clientSecret) return [];

  try {
    const url = `https://openapi.naver.com/v1/search/webkr.json?query=${encodeURIComponent(
      query
    )}&display=5`;
    const res = await fetch(url, {
      headers: {
        "X-Naver-Client-Id": clientId,
        "X-Naver-Client-Secret": clientSecret,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      items?: Array<{ title?: string; description?: string }>;
    };
    return (data.items || [])
      .map((item) => ({
        title: stripHtml(item.title || ""),
        snippet: stripHtml(item.description || ""),
        source: "Naver",
      }))
      .filter((item) => item.title.length > 0);
  } catch {
    return [];
  }
}

async function fetchGoogleNewsRssItems(query: string): Promise<WebSearchItem[]> {
  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
      query
    )}&hl=ko&gl=KR&ceid=KR:ko`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const matches = [
      ...xml.matchAll(
        /<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?(?:<pubDate>([\s\S]*?)<\/pubDate>)?[\s\S]*?<\/item>/g
      ),
    ];
    return matches
      .slice(0, 6)
      .map((m) => ({
        title: stripHtml(m[1] || ""),
        date: stripHtml(m[2] || ""),
        source: "Google News",
      }))
      .filter((item) => item.title.length > 0);
  } catch {
    return [];
  }
}

async function collectWebReferences(
  query: string,
  enabled: boolean
): Promise<{ items: WebSearchItem[]; sourceLabel: string }> {
  if (!enabled) {
    return { items: [], sourceLabel: "웹검색 꺼짐" };
  }

  const [naverItems, googleNewsItems] = await Promise.all([
    fetchNaverSearchItems(query),
    fetchGoogleNewsRssItems(query),
  ]);

  if (googleNewsItems.length < 3) {
    const words = query.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      const broaderQuery = words.slice(-2).join(" ");
      if (broaderQuery !== query) {
        const extra = await fetchGoogleNewsRssItems(broaderQuery);
        const seen = new Set(googleNewsItems.map((i) => i.title));
        for (const item of extra) {
          if (!seen.has(item.title)) {
            googleNewsItems.push(item);
            seen.add(item.title);
          }
        }
      }
    }
  }

  const combined = [...naverItems, ...googleNewsItems].slice(0, 8);
  const sources: string[] = [];
  if (naverItems.length > 0) sources.push("네이버 웹검색");
  if (googleNewsItems.length > 0) sources.push("구글 뉴스 검색");

  return {
    items: combined,
    sourceLabel:
      sources.length > 0 ? sources.join(" + ") : "참고 자료 없음 (기본 지식)",
  };
}

function stripMarkdownForCount(md: string): string {
  return md
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/^\*▲[^*\n]+\*$/gm, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>~|]/g, "")
    .replace(/\r/g, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function analyzeContentStats(
  content: string,
  targetLength: number,
  webSearchCount: number,
  webSearchSource: string,
  embeddedImageCount: number,
  bannerLabel: string | null
): GeneratedPostStats {
  const totalChars = stripMarkdownForCount(content).length;
  const headingRegex = /^##\s+(.+)$/gm;
  const headings: Array<{ heading: string; start: number; end: number }> = [];
  let match: RegExpExecArray | null;

  while ((match = headingRegex.exec(content)) !== null) {
    headings.push({
      heading: match[1].trim(),
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  const sections = headings.map((h, idx) => {
    const nextStart =
      idx + 1 < headings.length ? headings[idx + 1].start : content.length;
    const body = content.slice(h.end, nextStart);
    return {
      heading: h.heading,
      chars: stripMarkdownForCount(body).length,
    };
  });

  return {
    totalChars,
    targetLength,
    sections,
    webSearchCount,
    webSearchSource,
    embeddedImageCount,
    bannerLabel,
  };
}

/**
 * 자동 편집된 현장 사진 1~5장을 본문 소제목(##) 구간에 고르게 자동 배치합니다.
 */
function embedImagesIntoMarkdown(
  markdown: string,
  images: AttachedPostImage[],
  captions: string[],
  fallbackTitle: string
): string {
  if (images.length === 0) return markdown;

  const headingRegex = /^##\s+.+$/gm;
  const headingMatches: Array<{ start: number; end: number }> = [];
  let match: RegExpExecArray | null;

  while ((match = headingRegex.exec(markdown)) !== null) {
    headingMatches.push({
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  const makeImageBlock = (idx: number) => {
    const img = images[idx];
    const cap =
      (captions[idx] || "").trim() ||
      `${fallbackTitle} — 현장 사진 ${idx + 1}`;
    const safeAlt = cap.replace(/[\[\]]/g, "");
    return `\n\n![${safeAlt}](${img.url})\n*▲ ${safeAlt}*\n`;
  };

  // 소제목이 없는 예외 상황이면 상단·중간에 배치
  if (headingMatches.length === 0) {
    const blocks = images.map((_, idx) => makeImageBlock(idx)).join("\n");
    return `${markdown.trim()}\n${blocks}`;
  }

  // 소제목 개수에 맞춰 이미지를 균등 분배 (예: 소제목 4개, 사진 3장 → 1번·2번·3번 소제목 아래 배치)
  const targetSectionIndices: number[] = [];
  for (let i = 0; i < images.length; i++) {
    const secIdx = Math.min(
      headingMatches.length - 1,
      Math.floor((i * headingMatches.length) / images.length)
    );
    targetSectionIndices.push(secIdx);
  }

  // 뒤에서부터 삽입해야 문자열 인덱스가 밀리지 않음
  let result = markdown;
  for (let i = images.length - 1; i >= 0; i--) {
    const secIdx = targetSectionIndices[i];
    const insertPos = headingMatches[secIdx].end;
    const block = makeImageBlock(i);
    result = result.slice(0, insertPos) + block + result.slice(insertPos);
  }

  return result;
}

function buildPrompt(
  input: GeneratePostInput,
  targetLength: number,
  subheadingCount: number,
  webItems: WebSearchItem[],
  imageCount: number
): string {
  const introChars = Math.round(targetLength * 0.12);
  const perSectionChars = Math.round((targetLength * 0.88) / subheadingCount);

  const categoryInstruction =
    input.category && input.category !== "자동 선택"
      ? `- 카테고리는 반드시 "${input.category}"로 지정하세요.`
      : `- 카테고리는 반드시 다음 6개 중 주제와 가장 잘 맞는 1개를 정확히 선택하세요: ${POST_CATEGORIES.join(", ")}`;

  const regionLine = input.region?.trim()
    ? `- 주요 지역: ${input.region.trim()}`
    : `- 주요 지역: 입력된 작업 내용이나 주제에 특정 지역이 언급되면 그 지역을 반영하고, 없으면 "화성·수도권" 중심으로 작성하세요.`;

  const extraLine = input.extraNotes?.trim()
    ? `- 추가 반영 메모: ${input.extraNotes.trim()}`
    : "";

  const dailyWorkBlock = input.dailyWorkLog?.trim()
    ? `\n[오늘 실제 진행한 현장 작업 내용 — 반드시 글의 중심 소재로 반영]\n${input.dailyWorkLog.trim()}\n* 위 실제 작업 내용을 생생하고 신뢰감 있는 현장 이야기·실무 정보로 풀어내세요. 사용자가 적지 않은 고객사 상호명이나 정확한 정산 금액(원 단위)은 임의로 지어내지 마세요.\n`
    : "";

  const keywordLine = input.keyword?.trim()
    ? `- 핵심 키워드 / 주제: "${input.keyword.trim()}"`
    : `- 핵심 키워드 / 주제: 위 [오늘 실제 진행한 현장 작업 내용]에서 가장 핵심이 되는 검색 주제를 스스로 뽑아 반영하세요.`;

  const imageInstructionBlock =
    imageCount > 0
      ? `\n[첨부된 현장 사진 ${imageCount}장 안내]\n- 함께 전달된 ${imageCount}장의 현장 사진을 참고하여, 각 사진의 순서(1번~${imageCount}번)에 맞는 자연스럽고 구체적인 한국어 사진 설명(캡션)을 \`image_captions\` 배열에 정확히 ${imageCount}개 작성하세요.\n- 1번 사진은 글의 대표 썸네일로도 사용되므로 \`thumbnail_alt\`에도 1번 사진 설명을 넣으세요.\n- 본문(\`content\`)에는 이미지 마크다운(\`![]()\`)을 직접 넣지 마세요. 시스템이 소제목 사이에 자동으로 깔끔하게 배치합니다.\n`
      : "";

  const webContextBlock =
    webItems.length > 0
      ? `\n[수집된 최신 웹검색 참고 자료]\n${webItems
          .map(
            (item, idx) =>
              `${idx + 1}. ${item.title}${item.snippet ? ` — ${item.snippet}` : ""}${
                item.date ? ` (${item.date})` : ""
              }`
          )
          .join("\n")}\n* 위 자료 중 요청 주제와 직접 관련되고 신뢰할 수 있는 동향·근거만 선별해 분석·요약하여 글에 자연스럽게 녹이세요. 주제와 무관한 사건 기사나 타사 상호명은 절대 인용하지 마세요.\n`
      : "";

  return `당신은 네이버와 구글 블로그에 글을 올리는 전문 글쓰기 작가입니다.
요청받은 글의 주제, 오늘 실제 진행한 작업 내용, 목표 글자수에 대해 아래 6가지 필수 조건을 예외 없이 모두 지키며 "${SITE_CONFIG.name}" 공식 홈페이지 블로그에 발행할 완성도 높은 글을 작성하세요.

[필수 조건 6가지]
1. **SEO 관련 언급 절대 금지**: 글의 제목, 소제목, 요약문, 본문, 사진 캡션 어디에도 'SEO', '검색엔진 최적화', '상위노출', '키워드 배치', '조회수', '블로그 알고리즘' 등 검색 최적화나 글쓰기 전략 자체를 언급하는 표현을 단 한 단어도 쓰지 마세요.
2. **네이버·구글 최적화 구조의 내부 반영**: 겉으로 티 내지 않고 내부적으로 네이버와 구글 검색 사용자들이 실제로 궁금해하는 핵심 질문, 명확한 정보 구조, 자연스러운 관련 어휘, 신뢰도 높은 근거를 설계해 독자가 끝까지 읽게 만드세요.
3. **웹검색 기반의 정확한 근거와 분석·요약**: 아래 제공된 최신 웹검색 자료와 검증된 현장 지식을 분석·요약해 근거 있는 정보로 작성하세요. 확인되지 않은 허위 고객사명이나 지어낸 고정 단가(예: "kg당 정확히 OO원")는 쓰지 말고, 실제 도움이 되는 기준·절차·체크포인트를 정확히 정리하세요.
4. **구글 Blogspot Contempo Light 테마 스타일의 높은 가독성**:
   - 깔끔하고 여유로운 여백이 돋보이도록 제목과 소제목(\`##\`)을 명확히 구분하세요.
   - 한 문단은 **2~3문장 이내**로 짧게 끊고, 문단과 문단 사이에 **빈 줄(\`\\n\\n\`)을 넉넉히 띄워** 모바일과 PC 모두에서 술술 읽히게 작성하세요.
   - 독자가 한눈에 핵심을 파악할 수 있도록 중요한 핵심 단어, 기준, 수치는 반드시 **Bold체(\`**강조문구**\`)**로 강조하세요.
   - 필요에 따라 불릿 목록(\`-\`), 번호 목록(\`1.\`), 인용 강조 박스(\`>\`)를 적절히 활용해 시각적 리듬을 만드세요.
5. **제목에 모든 소제목의 핵심 문구를 하나씩 요약 반영**:
   - 본문에는 반드시 정확히 **${subheadingCount}개의 소제목(\`##\`)**을 사용하세요. (H1 \`#\` 사용 금지)
   - 글의 제목(\`title\`)에는 **${subheadingCount}개 소제목 각각의 핵심 문구가 하나씩 모두 요약되어 자연스럽게 들어가도록** 구성하고, 단어를 기계적으로 나열하지 말고 독자의 관심과 클릭을 끄는 매끄러운 한국어 문구로 완성하세요.
   - 예) 소제목이 "1. 사전 진단과 안전 해체", "2. 대형 설비 정밀 철거", "3. 고철·비철 매입 정산", "4. 폐기물 처리 및 현장 정리"라면 → 제목: "화성 공장기계철거, 안전 해체·정밀 철거부터 비철 매입 정산과 폐기물 처리까지 한 번에 끝내는 법" (제목 문자열에는 \`*\` 마크다운 기호 없이 일반 텍스트로 작성)
6. **목표 글자수 및 소제목별 본문 글자수 균등 분배**:
   - 전체 본문 목표 글자수: **최소 ${Math.round(targetLength * 0.92)}자 이상 ~ 약 ${targetLength}자** (공백 포함 기준, 분량이 모자라지 않도록 사례·기준·체크포인트를 충실하게 작성)
   - 도입부(첫 소제목 앞): 약 ${introChars}자 (2~3개의 짧은 문단으로 공감을 이끌고 글의 흐름 안내)
   - **${subheadingCount}개의 각 소제목(\`##\`) 본문은 모두 고르게 각 최소 ${Math.round(perSectionChars * 0.9)}자 ~ 약 ${perSectionChars}자 내외로 균등하게 분배**하세요. 어느 한 소제목만 지나치게 길거나 짧아지지 않도록 모든 소제목의 분량을 비슷하게 맞추세요.
   - 마지막 소제목의 끝부분에는 "${SITE_CONFIG.name}" 상담 안내(대표 전화 ${SITE_CONFIG.phoneDisplay}, 소재지 ${SITE_CONFIG.address}, 홈페이지 '견적·매입 상담' 문자 견적 도우미)를 자연스럽게 녹여 마무리하세요.

[업체 기본 정보 (내용에 자연스럽게 활용)]
- 업체명: ${SITE_CONFIG.name}
- 대표 전화: ${SITE_CONFIG.phoneDisplay}
- 소재지: ${SITE_CONFIG.address}
- 주요 업무: 공장기계·설비철거, 시설물·구조물철거, 고철·비철금속(구리·알루미늄·스테인리스·폐전선·전기모터 등) 매입·회수, 공장폐기물·산업폐기물 수거 및 자원 재활용
- 주요 출장 지역: 화성(장안면·향남·팔탄·동탄·봉담·정남·남양·마도·송산), 평택, 오산, 수원, 용인, 안산, 시흥 등 수도권 및 전국 상담

[작성 요청 정보]
${keywordLine}
- 목표 글자수: 약 ${targetLength}자
- 소제목 개수: 정확히 ${subheadingCount}개 (\`##\` 마크다운 소제목)
${categoryInstruction}
${regionLine}
${extraLine}
${dailyWorkBlock}${imageInstructionBlock}${webContextBlock}
[출력 형식 안내]
- 반드시 지정된 JSON 스키마에 맞춰 응답하세요.
- \`slug\`는 영문 소문자와 하이픈(-) 3~7단어로 작성하세요.
- \`tags\`는 검색 유입에 도움이 되는 한국어 태그 5~8개를 배열로 작성하세요(# 제외).
- \`excerpt\`는 본문을 매력적으로 요약한 100~150자 문장으로 작성하세요(SEO 용어 금지).`;
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith("{")) return trimmed;
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

export async function generateBlogPostFromKeyword(
  input: GeneratePostInput
): Promise<{
  post: GeneratedPostDraft;
  model: string;
  stats: GeneratedPostStats;
}> {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY 환경변수가 설정되지 않았습니다. .env.local 파일에 키를 등록하고 서버를 재시작해 주세요."
    );
  }

  const targetLength = Math.min(
    5000,
    Math.max(800, Math.round(input.targetLength ?? 2000))
  );
  const subheadingCount = Math.min(
    5,
    Math.max(3, Math.round(input.subheadingCount ?? 4))
  );
  const useWebSearch = input.useWebSearch ?? true;
  const attachedImages = (input.images || []).filter((img) => Boolean(img.url));

  const searchQuery = deriveSearchQuery(input.keyword, input.dailyWorkLog);
  const { items: webItems, sourceLabel } = await collectWebReferences(
    searchQuery,
    useWebSearch
  );

  const prompt = buildPrompt(
    input,
    targetLength,
    subheadingCount,
    webItems,
    attachedImages.length
  );
  const models = getCandidateModels();
  const enableGeminiSearchGrounding =
    useWebSearch &&
    (process.env.GEMINI_ENABLE_SEARCH_GROUNDING || "").toLowerCase() === "true";

  const imageParts = attachedImages
    .filter((img) => Boolean(img.previewBase64))
    .map((img) => ({
      inlineData: {
        mimeType: img.mimeType || "image/webp",
        data: img.previewBase64!,
      },
    }));

  let lastErrorMessage = "AI 응답을 생성하지 못했습니다.";

  for (const model of models) {
    const groundingAttempts = enableGeminiSearchGrounding
      ? [true, false]
      : [false];

    for (const withGrounding of groundingAttempts) {
      // 첨부 이미지 비전 분석 우선 시도, 실패 시 텍스트 전용 폴백
      const visionAttempts = imageParts.length > 0 ? [true, false] : [false];

      for (const withVision of visionAttempts) {
        try {
          const parts: Array<Record<string, unknown>> = withVision
            ? [...imageParts, { text: prompt }]
            : [{ text: prompt }];

          const requestBody: Record<string, unknown> = {
            contents: [{ role: "user", parts }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: {
                  title: { type: "STRING" },
                  slug: { type: "STRING" },
                  category: { type: "STRING", enum: [...POST_CATEGORIES] },
                  region: { type: "STRING" },
                  tags: { type: "ARRAY", items: { type: "STRING" } },
                  excerpt: { type: "STRING" },
                  thumbnail_alt: { type: "STRING" },
                  image_captions: {
                    type: "ARRAY",
                    items: { type: "STRING" },
                  },
                  content: { type: "STRING" },
                },
                required: [
                  "title",
                  "slug",
                  "category",
                  "region",
                  "tags",
                  "excerpt",
                  "thumbnail_alt",
                  "image_captions",
                  "content",
                ],
              },
            },
          };

          if (withGrounding) {
            requestBody.tools = [{ google_search: {} }];
          }

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
              model
            )}:generateContent`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey,
              },
              body: JSON.stringify(requestBody),
              cache: "no-store",
              signal: AbortSignal.timeout(35_000),
            }
          );

          if (!response.ok) {
            const errBody = await response.text().catch(() => "");
            if (response.status === 401 || response.status === 403) {
              throw new Error(
                "Gemini API 키 인증에 실패했습니다. 키가 올바른지 확인해 주세요."
              );
            }
            lastErrorMessage = `${model} 호출 실패 (${response.status}): ${errBody.slice(
              0,
              180
            )}`;
            // 429/503/404는 모델 자체 혼잡/미지원이므로 같은 모델에서 vision만 빼고 재시도하지 않고 다음 모델로 즉시 이동
            if (
              response.status === 429 ||
              response.status === 503 ||
              response.status === 404
            ) {
              break;
            }
            continue;
          }

          const data = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };

          const rawText =
            data.candidates?.[0]?.content?.parts
              ?.map((p) => p.text || "")
              .join("")
              .trim() || "";

          if (!rawText) {
            lastErrorMessage = `${model}에서 빈 응답이 반환되었습니다.`;
            continue;
          }

          const jsonObj = JSON.parse(extractJsonText(rawText));
          const parsed = generatedSchema.safeParse(jsonObj);

          if (!parsed.success) {
            console.error(
              `[ai-post-generator] ${model} schema mismatch:`,
              parsed.error.issues
            );
            lastErrorMessage = `${model} 응답 형식이 올바르지 않습니다.`;
            continue;
          }

          const resolvedCategory = resolveCategory(
            parsed.data.category,
            input.category
          );
          const cleanTitle = parsed.data.title
            .replace(/\*\*/g, "")
            .trim()
            .slice(0, 155);
          const cleanSlug = slugify(parsed.data.slug || cleanTitle).slice(
            0,
            100
          );
          const cleanRegion = (
            input.region?.trim() ||
            parsed.data.region ||
            "화성·수도권"
          ).slice(0, 75);
          const cleanTags = Array.from(
            new Set(
              parsed.data.tags
                .map((t) => t.replace(/^#+/, "").trim().slice(0, 38))
                .filter(Boolean)
            )
          ).slice(0, 10);
          const cleanExcerpt = (
            parsed.data.excerpt ||
            stripMarkdownForCount(parsed.data.content).slice(0, 140)
          ).slice(0, 290);
          const cleanCaptions = (parsed.data.image_captions || []).map((c) =>
            c.trim().slice(0, 130)
          );

          const contentWithPhotos = embedImagesIntoMarkdown(
            parsed.data.content,
            attachedImages,
            cleanCaptions,
            cleanTitle
          );

          const selectedBanner = selectPromoBanner(
            input.bannerMode ?? "rotate",
            input.existingPostCount ?? 0
          );

          const finalContent = appendPromoBannerMarkdown(
            contentWithPhotos,
            selectedBanner
          );

          const finalThumbnailUrl =
            attachedImages[0]?.url ||
            DEFAULT_THUMBNAIL_BY_CATEGORY[resolvedCategory];
          const finalThumbnailAlt = (
            cleanCaptions[0] ||
            parsed.data.thumbnail_alt ||
            cleanTitle
          ).slice(0, 155);

          const finalWebSource = withGrounding
            ? webItems.length > 0
              ? `Gemini 구글 검색 + ${sourceLabel}`
              : "Gemini 구글 검색"
            : sourceLabel;

          const stats = analyzeContentStats(
            contentWithPhotos,
            targetLength,
            webItems.length,
            finalWebSource,
            attachedImages.length,
            selectedBanner?.label ?? null
          );

          return {
            model,
            stats,
            post: {
              title: cleanTitle,
              slug: cleanSlug,
              category: resolvedCategory,
              region: cleanRegion,
              tags: cleanTags,
              excerpt: cleanExcerpt,
              content: finalContent,
              thumbnail_url: finalThumbnailUrl,
              thumbnail_alt: finalThumbnailAlt,
            },
          };
        } catch (err) {
          console.error(
            `[ai-post-generator] ${model} (vision=${withVision}) error:`,
            err
          );
          if (
            err instanceof Error &&
            err.message.includes("API 키 인증에 실패")
          ) {
            throw err;
          }
          lastErrorMessage =
            err instanceof Error
              ? err.message
              : "AI 생성 중 오류가 발생했습니다.";
        }
      }
    }
  }

  throw new Error(lastErrorMessage);
}
