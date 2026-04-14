-- Framestore SaaS schema
-- Run this in the Supabase SQL editor.

-- ============================================================
-- Tables
-- ============================================================

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  publishable_key text not null unique,
  secret_key text not null unique,
  created_at timestamptz not null default now()
);

create unique index if not exists stores_owner_id_idx on public.stores(owner_id);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  title text not null,
  description text,
  price numeric(10, 2) not null default 0,
  images text[] not null default '{}',
  stock integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists products_store_id_idx on public.products(store_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  customer_name text,
  customer_email text,
  total numeric(10, 2) not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_store_id_idx on public.orders(store_id);

-- ============================================================
-- Row level security
-- ============================================================

alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Stores: owner can read/update their own store
drop policy if exists "stores_select_own" on public.stores;
create policy "stores_select_own" on public.stores
  for select using (owner_id = auth.uid());

drop policy if exists "stores_update_own" on public.stores;
create policy "stores_update_own" on public.stores
  for update using (owner_id = auth.uid());

-- Products: scoped to owned stores
drop policy if exists "products_select_own" on public.products;
create policy "products_select_own" on public.products
  for select using (
    store_id in (select id from public.stores where owner_id = auth.uid())
  );

drop policy if exists "products_insert_own" on public.products;
create policy "products_insert_own" on public.products
  for insert with check (
    store_id in (select id from public.stores where owner_id = auth.uid())
  );

drop policy if exists "products_update_own" on public.products;
create policy "products_update_own" on public.products
  for update using (
    store_id in (select id from public.stores where owner_id = auth.uid())
  );

drop policy if exists "products_delete_own" on public.products;
create policy "products_delete_own" on public.products
  for delete using (
    store_id in (select id from public.stores where owner_id = auth.uid())
  );

-- Orders: read-only from the dashboard (scoped to owned stores)
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select using (
    store_id in (select id from public.stores where owner_id = auth.uid())
  );
