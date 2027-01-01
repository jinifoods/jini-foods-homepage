create table if not exists packaging_materials (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'glass', 'plastic_rigid', 'plastic_film', 'paper', 'cardboard', 'metal', 'wood', 'other'
  )),
  name text not null,
  size text,
  weight text,
  material_spec text,
  description text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table packaging_materials enable row level security;

create policy "public read packaging_materials" on packaging_materials
  for select using (true);

create policy "admin write packaging_materials" on packaging_materials
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

grant select on packaging_materials to anon, authenticated;
grant insert, update, delete on packaging_materials to authenticated;

insert into storage.buckets (id, name, public)
values ('packaging-images', 'packaging-images', true)
on conflict (id) do nothing;

create policy "public read packaging-images" on storage.objects
  for select using (bucket_id = 'packaging-images');

create policy "admin write packaging-images" on storage.objects
  for insert with check (bucket_id = 'packaging-images' and auth.role() = 'authenticated');

create policy "admin delete packaging-images" on storage.objects
  for delete using (bucket_id = 'packaging-images' and auth.role() = 'authenticated');
