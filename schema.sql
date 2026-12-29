-- Tina's Diva database setup. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Clothing','Footwear','Bags','Jewellery','Accessories')),
  price numeric(12,2) not null check (price >= 0),
  description text default '',
  image_url text not null,
  stock integer not null default 0 check (stock >= 0),
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text,
  customer_phone text,
  delivery_address text,
  items jsonb not null default '[]'::jsonb,
  total numeric(12,2) not null default 0,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

create or replace function public.is_tinas_diva_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()); $$;

-- Public can read active products. Only the allow-listed owner can change products.
create policy "Anyone can view active products" on public.products
for select using (active = true or public.is_tinas_diva_admin());
create policy "Owner can insert products" on public.products
for insert with check (public.is_tinas_diva_admin());
create policy "Owner can update products" on public.products
for update using (public.is_tinas_diva_admin()) with check (public.is_tinas_diva_admin());
create policy "Owner can delete products" on public.products
for delete using (public.is_tinas_diva_admin());

-- Customers can create orders; only owner can read/update them.
create policy "Customers can place orders" on public.orders
for insert with check (true);
create policy "Owner can view orders" on public.orders
for select using (public.is_tinas_diva_admin());
create policy "Owner can update orders" on public.orders
for update using (public.is_tinas_diva_admin()) with check (public.is_tinas_diva_admin());

-- The admin allow-list itself is only readable by its owner.
create policy "Owner can view admin record" on public.admin_users
for select using (user_id = auth.uid());


-- Product image storage. Public can view product photos; only the owner can upload,
-- replace, or remove them. The application uses the public image URL for catalogue display.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Public can view product images" on storage.objects
for select using (bucket_id = 'product-images');

create policy "Owner can upload product images" on storage.objects
for insert with check (bucket_id = 'product-images' and public.is_tinas_diva_admin());

create policy "Owner can update product images" on storage.objects
for update using (bucket_id = 'product-images' and public.is_tinas_diva_admin())
with check (bucket_id = 'product-images' and public.is_tinas_diva_admin());

create policy "Owner can delete product images" on storage.objects
for delete using (bucket_id = 'product-images' and public.is_tinas_diva_admin());
