import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  Tag,
} from "lucide-react";
import { CATEGORY_STYLES } from "@/lib/categories";
import { SITE_CONFIG } from "@/lib/site";
import {
  getPublishedPostBySlug,
  getRelatedPosts,
} from "@/lib/supabase/posts";
import {
  estimateReadingTime,
  formatDate,
  getEmbedVideoUrl,
} from "@/lib/utils";
import { MarkdownRenderer } from "@/components/blog/MarkdownRenderer";
import { PostCard } from "@/components/blog/PostCard";
import { ShareLinkButton } from "@/components/blog/ShareLinkButton";

export const revalidate = 60;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getPublishedPostBySlug(slug);

  if (!post) {
    return {
      title: "포스팅을 찾을 수 없습니다",
    };
  }

  const canonicalUrl = `${SITE_CONFIG.siteUrl}/blog/${encodeURIComponent(post.slug)}`;
  const ogImage = post.thumbnail_url || `${SITE_CONFIG.siteUrl}/images/hero-industrial.jpg`;

  return {
    title: post.title,
    description: post.excerpt || SITE_CONFIG.shortDescription,
    keywords: [SITE_CONFIG.name, post.category, post.region, ...(post.tags || [])],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published_at || post.created_at,
      modifiedTime: post.updated_at,
      tags: post.tags,
      images: [
        {
          url: ogImage,
          alt: post.thumbnail_alt || post.title,
        },
      ],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const { post } = await getPublishedPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const related = await getRelatedPosts(post.slug, post.category, 3);
  const style = CATEGORY_STYLES[post.category] || CATEGORY_STYLES["공지·정보"];
  const readTime = estimateReadingTime(post.content);
  const embedVideo = getEmbedVideoUrl(post.video_url);
  const canonicalUrl = `${SITE_CONFIG.siteUrl}/blog/${encodeURIComponent(post.slug)}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.thumbnail_url
      ? post.thumbnail_url.startsWith("http")
        ? post.thumbnail_url
        : `${SITE_CONFIG.siteUrl}${post.thumbnail_url}`
      : `${SITE_CONFIG.siteUrl}/images/hero-industrial.jpg`,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    keywords: (post.tags || []).join(", "),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: SITE_CONFIG.siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "블로그·작업일지",
        item: `${SITE_CONFIG.siteUrl}/blog`,
      },
      { "@type": "ListItem", position: 3, name: post.title, item: canonicalUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <article className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {/* 상단 브레드크럼 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              블로그 목록으로
            </Link>
            <ShareLinkButton />
          </div>

          {/* 헤더 */}
          <header className="mt-6 border-b border-slate-200 pb-7">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/blog?category=${encodeURIComponent(post.category)}`}
                className={`rounded-full border px-3 py-1 text-xs font-bold ${style.badge}`}
              >
                {post.category}
              </Link>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <MapPin className="h-3.5 w-3.5" />
                {post.region || "화성·수도권"}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-4xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {post.excerpt}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="font-bold text-slate-800">{SITE_CONFIG.name}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.published_at || post.created_at)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                약 {readTime}분 읽기
              </span>
            </div>
          </header>

          {/* 대표 이미지 */}
          {post.thumbnail_url && (
            <figure className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnail_url}
                alt={post.thumbnail_alt || post.title}
                className="w-full object-cover"
              />
              {post.thumbnail_alt && (
                <figcaption className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-center text-xs text-slate-500">
                  {post.thumbnail_alt}
                </figcaption>
              )}
            </figure>
          )}

          {/* 유튜브/쇼츠 임베드 (선택) */}
          {embedVideo && (
            <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-black">
              <div className="aspect-video w-full">
                <iframe
                  src={embedVideo}
                  title={`${post.title} 영상`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* 본문 */}
          <div className="mt-8">
            <MarkdownRenderer content={post.content} />
          </div>

          {/* 태그 */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-6">
              <Tag className="h-4 w-4 text-slate-400" />
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?q=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* 글 하단 문의 전환 박스 */}
          <div className="mt-10 rounded-3xl bg-slate-950 p-7 text-white sm:p-8">
            <p className="text-xs font-bold text-amber-400">FREE CONSULTATION</p>
            <h2 className="mt-1.5 text-xl font-extrabold sm:text-2xl">
              비슷한 철거 · 매입 · 폐기물 처리가 필요하신가요?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              품목, 예상 물량, 지역, 사진만 알려주시면 {SITE_CONFIG.name}이 빠르게 상담해 드립니다.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400"
              >
                <Phone className="h-4 w-4" />
                {SITE_CONFIG.phoneDisplay} 전화 상담
              </a>
              <Link
                href={`/contact?type=${encodeURIComponent(post.category)}#sms-helper`}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageSquare className="h-4 w-4" />
                문자 견적 도우미 열기
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* 관련 글 */}
      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              함께 보면 좋은 포스팅
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PostCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
