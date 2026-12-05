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

-- 3. Tabel Table Reservations (dengan slot waktu 90 menit & kapasitas zona)
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  guest_name text not null,
  guest_phone text not null,
  reservation_date date not null,
  reservation_time text not null, -- Format HH:MM (WITA)
  duration_minutes integer not null default 90,
  guests_count integer not null check (guests_count >= 1 and guests_count <= 20),
  seating_zone text not null check (seating_zone in ('outdoor-lawn', 'umbrella-terrace', 'indoor-bar')),
  notes text,
  pre_order_items jsonb not null default '[]'::jsonb,
  status text not null default 'confirmed' check (status in ('confirmed', 'seated', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reservations_date_zone_status
  on public.reservations (reservation_date, seating_zone, status);

-- 4. Tabel Cafe Orders & Pembayaran QRIS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null unique,
  customer_name text not null,
  customer_phone text not null,
  fulfillment_type text not null check (fulfillment_type in ('dine-in', 'pickup')),
  table_or_zone text not null,
  payment_method text not null check (payment_method in ('qris', 'cashier')),
  items jsonb not null default '[]'::jsonb,
  subtotal_idr integer not null check (subtotal_idr >= 0),
  total_idr integer not null check (total_idr >= 0),
  qris_payload text,
  status text not null default 'awaiting_payment' check (
    status in ('awaiting_payment', 'pending_verification', 'pay_at_cashier', 'preparing', 'ready', 'completed', 'cancelled')
  ),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_status_created
  on public.orders (status, created_at desc);

-- 5. Tabel Konfigurasi Admin (menyimpan hash passcode jika ADMIN_PASSCODE belum diset di .env)
create table if not exists public.admin_config (
  id text primary key default 'primary',
  passcode_hash text not null,
  updated_at timestamptz not null default now()
);

-- 6. Supabase Storage Bucket untuk upload gambar Spaces & Menu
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
alter table public.reservations enable row level security;
alter table public.orders enable row level security;
alter table public.admin_config enable row level security;

drop policy if exists "Public read spaces_showcase" on public.spaces_showcase;
create policy "Public read spaces_showcase"
  on public.spaces_showcase for select using (true);

drop policy if exists "Public read menu_items" on public.menu_items;
create policy "Public read menu_items"
  on public.menu_items for select using (true);
