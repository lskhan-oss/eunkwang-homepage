-- ============================================================================
-- 은광자원 홈페이지 블로그(CMS) Supabase 스키마
-- Supabase 대시보드 > SQL Editor에 그대로 붙여넣어 실행하세요.
-- ============================================================================

-- 1. 포스팅 테이블 생성
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null check (
    category in (
      '공장기계·설비철거',
      '시설물·구조물철거',
      '고철·비철금속 회수',
      '공장폐기물·산업폐기물',
      '현장 작업사례',
      '공지·정보'
    )
  ),
  region text default '화성·수도권',
  tags text[] not null default '{}',
  excerpt text not null default '',
  content text not null,
  thumbnail_url text,
  thumbnail_alt text default '',
  video_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  author_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 조회 성능을 위한 인덱스
create index if not exists idx_posts_status_published_at
  on public.posts (status, published_at desc);

create index if not exists idx_posts_category
  on public.posts (category);

create index if not exists idx_posts_slug
  on public.posts (slug);

-- updated_at 자동 갱신 트리거
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_posts_updated_at on public.posts;
create trigger set_posts_updated_at
  before update on public.posts
  for each row
  execute function public.handle_updated_at();

-- 2. RLS (Row Level Security) 보안 정책 및 권한 부여
grant usage on schema public to anon, authenticated;
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;

alter table public.posts enable row level security;

-- 공개 조회: 발행된(published) 글만 누구나 열람 가능
drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts
  for select
  to anon, authenticated
  using (status = 'published');

-- 관리자 조회: 로그인된 관리자는 임시저장(draft) 포함 전체 글 조회 가능
drop policy if exists "Authenticated can read all posts" on public.posts;
create policy "Authenticated can read all posts"
  on public.posts
  for select
  to authenticated
  using (true);

-- 관리자 작성
drop policy if exists "Authenticated can insert posts" on public.posts;
create policy "Authenticated can insert posts"
  on public.posts
  for insert
  to authenticated
  with check (true);

-- 관리자 수정
drop policy if exists "Authenticated can update posts" on public.posts;
create policy "Authenticated can update posts"
  on public.posts
  for update
  to authenticated
  using (true)
  with check (true);

-- 관리자 삭제
drop policy if exists "Authenticated can delete posts" on public.posts;
create policy "Authenticated can delete posts"
  on public.posts
  for delete
  to authenticated
  using (true);

-- 3. 이미지 저장용 Storage 버킷 (blog-images)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'blog-images',
  'blog-images',
  true,
  10485760, -- 10MB 제한
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Storage 공개 읽기
drop policy if exists "Public can view blog images" on storage.objects;
create policy "Public can view blog images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'blog-images');

-- Storage 관리자 업로드
drop policy if exists "Authenticated can upload blog images" on storage.objects;
create policy "Authenticated can upload blog images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'blog-images');

-- Storage 관리자 수정/삭제
drop policy if exists "Authenticated can update blog images" on storage.objects;
create policy "Authenticated can update blog images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'blog-images')
  with check (bucket_id = 'blog-images');

drop policy if exists "Authenticated can delete blog images" on storage.objects;
create policy "Authenticated can delete blog images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'blog-images');

-- ============================================================================
-- 추가 보안 안내:
-- Supabase > Authentication > Providers > Email 에서
-- "Enable Sign Ups" 를 꺼두면(Disable) 외부인이 임의로 회원가입할 수 없습니다.
-- 이후 Authentication > Users > Add User 로 관리자 계정(이메일/비밀번호)만 등록하세요.
-- ============================================================================
