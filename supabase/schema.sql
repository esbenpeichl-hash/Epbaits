-- In Supabase SQL Editor ausführen.
create extension if not exists pgcrypto;
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 description text not null default '',
 price_cents integer not null check (price_cents > 0),
 image_url text,
 stock integer not null default 0 check (stock >= 0),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "Public can read active products" on public.products for select using (active = true);
-- Admin kann alles verwalten; E-Mail muss mit ADMIN_EMAIL übereinstimmen.
create policy "Admin can manage products" on public.products for all
 using (auth.jwt()->>'email' = current_setting('app.admin_email', true))
 with check (auth.jwt()->>'email' = current_setting('app.admin_email', true));
-- Einfachere Alternative: ADMIN_EMAIL im SQL unten ersetzen und diese Policy verwenden:
drop policy if exists "Admin can manage products" on public.products;
create policy "Admin can manage products by email" on public.products for all
 using (auth.jwt()->>'email' = 'REPLACE_WITH_YOUR_ADMIN_EMAIL')
 with check (auth.jwt()->>'email' = 'REPLACE_WITH_YOUR_ADMIN_EMAIL');
insert into storage.buckets (id,name,public) values ('product-images','product-images',true)
on conflict (id) do nothing;
create policy "Public can view product images" on storage.objects for select
 using (bucket_id = 'product-images');
create policy "Admin can upload product images" on storage.objects for insert
 with check (bucket_id = 'product-images' and auth.jwt()->>'email' = 'REPLACE_WITH_YOUR_ADMIN_EMAIL');
create policy "Admin can update product images" on storage.objects for update
 using (bucket_id = 'product-images' and auth.jwt()->>'email' = 'REPLACE_WITH_YOUR_ADMIN_EMAIL');
create policy "Admin can delete product images" on storage.objects for delete
 using (bucket_id = 'product-images' and auth.jwt()->>'email' = 'REPLACE_WITH_YOUR_ADMIN_EMAIL');
