-- Run this entire script in Supabase Dashboard -> SQL Editor
-- Safe to re-run multiple times.

-- 1. Tables
create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  storage_path text not null,
  alt text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default 'Patient',
  rating int2 not null default 5 check (rating between 1 and 5),
  quote text not null,
  created_at timestamptz not null default now()
);

-- 2. Grant table access to API roles (RLS policies below still enforce permissions)
grant usage on schema public to anon, authenticated;
grant select, insert, delete on public.works to anon, authenticated;
grant select, insert, delete on public.reviews to anon, authenticated;

-- 3. Enable Row Level Security
alter table public.works enable row level security;
alter table public.reviews enable row level security;

-- Helper: change 'physio-admin-2026' if you change VITE_ADMIN_KEY
create or replace function public.is_physio_admin()
returns boolean
language sql
stable
set search_path = public
as $$
  select coalesce(
    current_setting('request.headers', true)::json->>'x-admin-key',
    ''
  ) = 'physio-admin-2026';
$$;

-- 3. Policies for works table
drop policy if exists "Public read works" on public.works;
create policy "Public read works"
  on public.works for select
  using (true);

drop policy if exists "Admin insert works" on public.works;
create policy "Admin insert works"
  on public.works for insert
  with check (public.is_physio_admin());

drop policy if exists "Admin delete works" on public.works;
create policy "Admin delete works"
  on public.works for delete
  using (public.is_physio_admin());

-- 4. Policies for reviews table
drop policy if exists "Public read reviews" on public.reviews;
create policy "Public read reviews"
  on public.reviews for select
  using (true);

drop policy if exists "Public insert reviews" on public.reviews;
create policy "Public insert reviews"
  on public.reviews for insert
  with check (char_length(name) <= 50 and char_length(quote) <= 240);

drop policy if exists "Admin delete reviews" on public.reviews;
create policy "Admin delete reviews"
  on public.reviews for delete
  using (public.is_physio_admin());

-- 5. Storage bucket for clinical work images
insert into storage.buckets (id, name, public)
values ('works', 'works', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read works bucket" on storage.objects;
create policy "Public read works bucket"
  on storage.objects for select
  using (bucket_id = 'works');

drop policy if exists "Admin upload works bucket" on storage.objects;
create policy "Admin upload works bucket"
  on storage.objects for insert
  with check (bucket_id = 'works');

drop policy if exists "Admin update works bucket" on storage.objects;
create policy "Admin update works bucket"
  on storage.objects for update
  using (bucket_id = 'works');

drop policy if exists "Admin delete works bucket" on storage.objects;
create policy "Admin delete works bucket"
  on storage.objects for delete
  using (bucket_id = 'works');
