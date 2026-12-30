import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: `${SITE_CONFIG.name} (${SITE_CONFIG.alternateName}) | 공장기계철거 · 폐기물처리 · 고철·비철금속 매입`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.shortDescription,
  keywords: [
    "은광수지",
    "은광자원",
    "공장철거",
    "기계철거",
    "설비철거",
    "시설물철거",
    "폐기물처리",
    "자원재활용",
    "고철매입",
    "비철금속매입",
    "구리매입",
    "폐전선매입",
    "전기모터매입",
    "화성공장철거",
    "화성폐기물",
    "동탄공장철거",
    "향남폐기물",
    "팔탄폐기물",
    "장안면고철",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_CONFIG.siteUrl,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.shortDescription,
    images: [
      {
        url: "/images/hero-industrial.jpg",
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.name} 대표 이미지`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.shortDescription,
    images: ["/images/hero-industrial.jpg"],
  },
  alternates: {
    types: {
      "application/rss+xml": `${SITE_CONFIG.siteUrl}/rss.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.alternateName,
    description: SITE_CONFIG.shortDescription,
    url: SITE_CONFIG.siteUrl,
    telephone: SITE_CONFIG.phoneDisplay,
    sameAs: [SITE_CONFIG.naverBlogUrl],
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.streetAddress,
      addressLocality: SITE_CONFIG.addressLocality,
      addressRegion: SITE_CONFIG.addressRegion,
      addressCountry: "KR",
    },
    areaServed: [
      "경기도 화성시",
      "동탄",
      "향남읍",
      "팔탄면",
      "장안면",
      "평택시",
      "오산시",
      "수원시",
      "용인시",
      "안산시",
      "시흥시",
      "대한민국",
    ],
    image: `${SITE_CONFIG.siteUrl}/images/hero-industrial.jpg`,
  };

  return (
    <html lang="ko">
      <head>
        {SITE_CONFIG.googleVerification && (
          <meta
            name="google-site-verification"
            content={SITE_CONFIG.googleVerification}
          />
        )}
        {SITE_CONFIG.naverVerification && (
          <meta
            name="naver-site-verification"
            content={SITE_CONFIG.naverVerification}
          />
        )}
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileCtaBar />
      </body>
    </html>
  );
}
