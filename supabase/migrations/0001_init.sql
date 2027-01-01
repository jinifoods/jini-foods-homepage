-- 진출로그: 국가 현황 테이블
create table if not exists countries (
  id uuid primary key default gen_random_uuid(),
  country_code text not null,
  status text not null check (status in ('negotiating', 'contract', 'shipping', 'selling')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 진출로그: 게시글(진출준비/진출스토리/현지반응) 테이블
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('prep', 'launch', 'reaction')),
  country_code text,
  title text not null,
  body text not null,
  title_en text,
  body_en text,
  image_urls text[] not null default '{}',
  published_on date not null default current_date,
  created_at timestamptz not null default now()
);

alter table countries enable row level security;
alter table posts enable row level security;

-- 프로젝트 생성 시 "Grant API access to new tables automatically"를 켜지 않았다면 필요
grant select on countries, posts to anon, authenticated;
grant insert, update, delete on countries, posts to authenticated;

-- 누구나 읽기 가능 (공개 홈페이지에서 표시)
create policy "public read countries" on countries
  for select using (true);

create policy "public read posts" on posts
  for select using (true);

-- 로그인한 관리자만 쓰기 가능
create policy "admin write countries" on countries
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "admin write posts" on posts
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- 게시글 이미지 저장용 스토리지 버킷
insert into storage.buckets (id, name, public)
values ('log-images', 'log-images', true)
on conflict (id) do nothing;

create policy "public read log-images" on storage.objects
  for select using (bucket_id = 'log-images');

create policy "admin write log-images" on storage.objects
  for insert with check (bucket_id = 'log-images' and auth.role() = 'authenticated');

create policy "admin delete log-images" on storage.objects
  for delete using (bucket_id = 'log-images' and auth.role() = 'authenticated');
