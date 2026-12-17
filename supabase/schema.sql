-- ============================================================================
-- Narung Coffee & Eatery - Supabase PostgreSQL Schema & Storage Setup
-- Jalankan script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tabel Spaces & Signature Menu Carousel
create table if not exists public.spaces_showcase (
  id text primary key,
  category text not null check (category in ('Coffee', 'Non-Coffee', 'Pastry', 'Eatery')),
  subtitle text not null,
  title text not null,
  description text not null,
  image_url text not null,
  image_alt text not null,
  highlight text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Tabel Curated Menu Board Items
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category text not null check (category in ('Coffee', 'Non-Coffee', 'Pastry', 'Eatery')),
  price_idr integer not null check (price_idr >= 0),
  notes text not null,
  serving text not null,
  signature boolean not null default false,
  origin text,
  flavor_profile text,
  image_url text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Tabel Konfigurasi Admin (menyimpan hash passcode jika ADMIN_PASSCODE belum diset di .env)
create table if not exists public.admin_config (
  id text primary key default 'primary',
  passcode_hash text not null,
  updated_at timestamptz not null default now()
);

-- 4. Supabase Storage Bucket untuk upload gambar Spaces & Menu
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'narung-media',
  'narung-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Kebijakan akses publik baca untuk gambar di bucket narung-media
drop policy if exists "Public read narung-media" on storage.objects;
create policy "Public read narung-media"
  on storage.objects for select
  using (bucket_id = 'narung-media');

-- Row Level Security: semua mutasi melewati Express backend (service_role),
-- pembacaan katalog publik diizinkan langsung jika diperlukan.
alter table public.spaces_showcase enable row level security;
alter table public.menu_items enable row level security;
alter table public.admin_config enable row level security;

drop policy if exists "Public read spaces_showcase" on public.spaces_showcase;
create policy "Public read spaces_showcase"
  on public.spaces_showcase for select using (true);

drop policy if exists "Public read menu_items" on public.menu_items;
create policy "Public read menu_items"
  on public.menu_items for select using (true);
