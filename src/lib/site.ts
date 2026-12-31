export const SITE_CONFIG = {
  name: "은광수지",
  alternateName: "은광자원",
  brandRelationNote: "은광자원은 은광수지의 고철·비철금속 매입 및 자원순환 연계 상호입니다.",
  tagline: "공장기계·설비철거 · 폐기물처리 · 고철·비철금속 매입 전문",
  shortDescription:
    "경기도 화성시 장안면 기반 은광수지(은광자원). 공장기계철거, 생산설비·시설물철거, 폐기물처리 및 자원 재활용, 구리·전선·모터 등 고철·비철금속 매입을 원스톱으로 상담합니다.",
  naverBlogUrl: "https://blog.naver.com/eunkwang2020",
  naverPlaceUrl: "https://map.naver.com/p/entry/place/6748606",
  googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("은광수지 경기도 화성시 장안면 장안로 343-26")}`,
  phoneDisplay: "010-8074-4842",
  phoneHref: "tel:01080744842",
  smsNumber: "01080744842",
  smsHref: "sms:01080744842",
  address: "경기도 화성시 만세구 장안면 장안로 343-26",
  addressRegion: "경기도 화성시",
  addressLocality: "만세구 장안면",
  streetAddress: "장안로 343-26",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  kakaoUrl: (process.env.NEXT_PUBLIC_KAKAO_URL || "").trim(),
  naverVerification: (
    process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION ||
    "253ac6c60efaff932337bcdeced868f4d5be7eaf,f0b90e130dfd448d91fcf7acfd93460f24689dc8"
  )
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean),
  googleVerification: (
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "FDkA14GYnMrJb6ioCKht68mHY7T_VtGrgELqYt1mAmk,CtioA87mCotLBGimt9Y79x1wwIQ61FwkV9q9FQeoEvk"
  )
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean),
  serviceAreas: [
    "화성 장안면",
    "향남읍",
    "팔탄면",
    "동탄",
    "양감면",
    "우정읍",
    "봉담읍",
    "정남면",
    "남양읍",
    "마도면",
    "송산면",
    "평택",
    "오산",
    "수원",
    "용인",
    "안산",
    "시흥",
    "수도권·전국 상담",
  ],
} as const;

export const NAV_LINKS = [
  { href: "/services", label: "사업분야" },
  { href: "/blog", label: "블로그·작업일지" },
  { href: "/about", label: "회사소개" },
  { href: "/contact", label: "견적·매입 상담" },
] as const;
