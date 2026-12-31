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
    hasMap: SITE_CONFIG.naverPlaceUrl,
    sameAs: [SITE_CONFIG.naverBlogUrl, SITE_CONFIG.naverPlaceUrl],
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.streetAddress,
      addressLocality: SITE_CONFIG.addressLocality,
      addressRegion: SITE_CONFIG.addressRegion,
      addressCountry: "KR",
    },
    areaServed: [
      "경기도 화성시",
      "화성시 장안면",
      "화성시 향남읍",
      "화성시 팔탄면",
      "화성시 동탄",
      "화성시 양감면",
      "화성시 우정읍",
      "화성시 봉담읍",
      "화성시 정남면",
      "화성시 남양읍",
      "화성시 마도면",
      "화성시 송산면",
      "평택시",
      "오산시",
      "수원시",
      "용인시",
      "안산시",
      "시흥시",
      "수도권",
      "대한민국",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "은광수지(은광자원) 주요 서비스",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "공장기계·설비철거",
            description: "노후 생산설비, 프레스, 사출기, 보일러, 배관 해체 및 반출",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "시설물·구조물철거",
            description: "공장·창고 내부 시설물, 철골 구조물, 파렛트랙·선반 철거 및 원상복구",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "고철·비철금속 회수 및 매입",
            description: "고철, 구리(동선·동파이프), 알루미늄, 스테인리스, 황동, 폐전선, 전기모터 방문 매입 및 직접 반입",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "공장폐기물·산업폐기물 처리 및 자원 재활용",
            description: "폐합성수지·폐플라스틱, 사출 불량품, 폐목재·파렛트, 폐비닐·포장재, 혼합폐기물 수거 및 처리",
          },
        },
      ],
    },
    image: `${SITE_CONFIG.siteUrl}/images/hero-industrial.jpg`,
  };

  return (
    <html lang="ko">
      <head>
        {SITE_CONFIG.googleVerification.map((token) => (
          <meta
            key={token}
            name="google-site-verification"
            content={token}
          />
        ))}
        {SITE_CONFIG.naverVerification.map((token) => (
          <meta
            key={token}
            name="naver-site-verification"
            content={token}
          />
        ))}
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
