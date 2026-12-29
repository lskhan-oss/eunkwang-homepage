# 은광자원 공식 홍보 홈페이지

**Next.js (App Router, TypeScript) + Tailwind CSS + Supabase** 기반으로 제작된 **은광자원** 홍보 홈페이지 및 블로그 포스팅 관리 시스템(CMS)입니다.

- **대표 전화**: `010-8074-4842`
- **소재지**: `경기도 화성시 만세구 장안면 장안로 343-26`
- **주요 업무**: 공장기계·설비철거, 시설물·구조물철거, 고철·비철금속 매입·회수, 공장폐기물 처리 및 자원 재활용

---

## 1. 로컬 실행 방법

Node.js LTS(20 이상) 설치 후 `c:\homepage` 폴더에서 실행하세요.

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속하면 됩니다.  
*(Supabase 환경변수를 넣기 전에도 초기 샘플 포스팅 6건으로 홈페이지 전체를 미리 확인할 수 있습니다.)*

---

## 2. 자체 관리자 페이지(`/admin`) 및 Supabase 연동 방법

1. [Supabase](https://supabase.com)에서 무료 프로젝트를 생성합니다.
2. 대시보드 → **SQL Editor**에서 [`supabase/schema.sql`](./supabase/schema.sql) 파일 내용을 붙여넣고 실행합니다.
   - `posts` 테이블, RLS 보안 정책, `blog-images` 공개 버킷이 자동 생성됩니다.
3. 프로젝트 루트의 `.env.local.example`을 복사해 `.env.local`로 이름을 바꾼 뒤 아래 값을 입력합니다.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_ALLOWED_EMAILS` (관리자 이메일 — 쉼표 구분, 보안 강화 권장)
4. Supabase → **Authentication → Providers → Email**에서 **Enable Sign Ups**를 끕니다(외부 임의 가입 차단).
5. Supabase → **Authentication → Users → Add User**로 관리자 계정(이메일/비밀번호)을 추가합니다.
6. 개발 서버를 재시작하고 `/admin`에 접속해 로그인하면 글을 쓰고 사진을 올려 바로 발행할 수 있습니다.

---

## 3. 카카오톡 상담 버튼 활성화 (선택)

`.env.local`(또는 Vercel 환경변수)에 오픈채팅 링크를 넣으면 헤더·모바일 하단 바·상담 페이지의 카카오톡 버튼이 자동으로 나타납니다.

```env
NEXT_PUBLIC_KAKAO_URL=https://open.kakao.com/o/본인오픈채팅링크
```

---

## 4. 배포 및 네이버·구글 검색 노출(SEO) 등록

1. **Vercel 배포**: GitHub에 코드를 올린 뒤 Vercel에서 프로젝트를 연결하고 `.env.local`과 동일한 환경변수를 등록합니다.
   - `NEXT_PUBLIC_SITE_URL`을 실제 도메인(예: `https://eunkwang.kr`)으로 설정합니다.
2. **구글 서치콘솔 (Google Search Console)**:
   - 소유권 확인 후 사이트맵 제출: `https://본인도메인/sitemap.xml`
3. **네이버 서치어드바이저 (Naver Search Advisor)**:
   - 소유권 확인 후 아래 두 가지 모두 제출합니다:
     - 사이트맵: `https://본인도메인/sitemap.xml`
     - RSS 피드: `https://본인도메인/rss.xml`
4. 소유권 메타 태그 코드는 `NEXT_PUBLIC_NAVER_SITE_VERIFICATION`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` 환경변수에 넣으면 자동 적용됩니다.

---

## 5. 폴더 구조 요약

- `src/app/` — 공개 페이지(`/`, `/services`, `/blog`, `/blog/[slug]`, `/about`, `/contact`), 관리자(`/admin`), SEO(`sitemap.ts`, `robots.ts`, `rss.xml/route.ts`)
- `src/components/` — 레이아웃, 블로그, 스마트 문자 견적 도우미, 관리자 에디터 컴포넌트
- `src/lib/` — 사이트 기본 정보(`site.ts`), 카테고리/서비스 상수(`categories.ts`), Supabase 데이터 계층(`supabase/`)
- `supabase/schema.sql` — DB 테이블·RLS·Storage 설정 SQL
- `public/images/` — 메인 및 사업분야 대표 이미지
