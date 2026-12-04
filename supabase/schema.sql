-- MOSOPE'27 Database Schema (Supabase / Postgres)
-- No SUPABASE_SERVICE_ROLE_KEY required: uses Supabase Auth + RLS + superadmin role.
-- Run this entire script in your Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Profiles table (links Supabase Auth users to 'user' or 'superadmin' role)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'user' check (role in ('user', 'superadmin')),
  created_at timestamptz not null default now()
);

-- Automatically create a profile row when a user is created in Supabase Auth
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Helper: check if the logged-in Supabase user is a superadmin
create or replace function is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'superadmin'
  );
$$;

-- 2. Gift categories (managed by superadmin, visible to everyone)
create table if not exists gift_categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

insert into gift_categories (name) values
  ('Kitchen'),
  ('Home'),
  ('Bedding'),
  ('Appliances'),
  ('Personal'),
  ('Others')
on conflict (name) do nothing;

-- 3. Gift registry items (managed by superadmin, visible to everyone)
create table if not exists gift_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  category text,
  price_estimate numeric,
  status text not null default 'available'
    check (status in ('available', 'reserved', 'gifted')),
  created_at timestamptz not null default now()
);

-- 3. Physical gift reservations / pledges
create table if not exists gift_reservations (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references gift_items(id) on delete cascade,
  giver_name text not null,
  giver_phone text not null,
  giver_email text,
  delivery_method text not null check (delivery_method in ('bring', 'deliver')),
  note text,
  status text not null default 'promised'
    check (status in ('promised', 'received', 'cancelled')),
  admin_note text,
  received_at timestamptz,
  thanked boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Cash gifts
create table if not exists cash_gifts (
  id uuid primary key default gen_random_uuid(),
  giver_name text not null,
  giver_phone text not null,
  giver_email text,
  amount numeric not null check (amount > 0),
  message text,
  proof_url text,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed')),
  admin_note text,
  confirmed_at timestamptz,
  thanked boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on every table
alter table profiles enable row level security;
alter table gift_categories enable row level security;
alter table gift_items enable row level security;
alter table gift_reservations enable row level security;
alter table cash_gifts enable row level security;

-- Gift categories RLS: public read, superadmin write
drop policy if exists "Public can view gift categories" on gift_categories;
create policy "Public can view gift categories"
  on gift_categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Superadmin can insert gift categories" on gift_categories;
create policy "Superadmin can insert gift categories"
  on gift_categories for insert
  to authenticated
  with check (is_superadmin());

drop policy if exists "Superadmin can update gift categories" on gift_categories;
create policy "Superadmin can update gift categories"
  on gift_categories for update
  to authenticated
  using (is_superadmin())
  with check (is_superadmin());

drop policy if exists "Superadmin can delete gift categories" on gift_categories;
create policy "Superadmin can delete gift categories"
  on gift_categories for delete
  to authenticated
  using (is_superadmin());

-- Profiles RLS: logged-in user can read their own profile
drop policy if exists "Users can read own profile" on profiles;
create policy "Users can read own profile"
  on profiles for select
  to authenticated
  using (id = auth.uid());

-- Gift items RLS: public read, superadmin write
drop policy if exists "Public can view gift items" on gift_items;
create policy "Public can view gift items"
  on gift_items for select
  to anon, authenticated
  using (true);

drop policy if exists "Superadmin can insert gift items" on gift_items;
create policy "Superadmin can insert gift items"
  on gift_items for insert
  to authenticated
  with check (is_superadmin());

drop policy if exists "Superadmin can update gift items" on gift_items;
create policy "Superadmin can update gift items"
  on gift_items for update
  to authenticated
  using (is_superadmin())
  with check (is_superadmin());

drop policy if exists "Superadmin can delete gift items" on gift_items;
create policy "Superadmin can delete gift items"
  on gift_items for delete
  to authenticated
  using (is_superadmin());

-- Gift reservations RLS: superadmin read/update/delete only (guests insert via RPC)
drop policy if exists "Superadmin can manage gift reservations" on gift_reservations;
create policy "Superadmin can manage gift reservations"
  on gift_reservations for all
  to authenticated
  using (is_superadmin())
  with check (is_superadmin());

-- Cash gifts RLS: guests can insert, only superadmin can view/update/delete
drop policy if exists "Guests can submit cash gifts" on cash_gifts;
create policy "Guests can submit cash gifts"
  on cash_gifts for insert
  to anon, authenticated
  with check (amount > 0);

drop policy if exists "Superadmin can manage cash gifts" on cash_gifts;
create policy "Superadmin can manage cash gifts"
  on cash_gifts for select
  to authenticated
  using (is_superadmin());

drop policy if exists "Superadmin can update cash gifts" on cash_gifts;
create policy "Superadmin can update cash gifts"
  on cash_gifts for update
  to authenticated
  using (is_superadmin())
  with check (is_superadmin());

drop policy if exists "Superadmin can delete cash gifts" on cash_gifts;
create policy "Superadmin can delete cash gifts"
  on cash_gifts for delete
  to authenticated
  using (is_superadmin());

-- Atomic reservation function for guests (no login needed)
create or replace function reserve_gift_item(
  p_item_id uuid,
  p_giver_name text,
  p_giver_phone text,
  p_giver_email text default null,
  p_delivery_method text default 'bring',
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reservation_id uuid;
begin
  update gift_items
  set status = 'reserved'
  where id = p_item_id
    and status = 'available';

  if not found then
    raise exception 'ITEM_UNAVAILABLE';
  end if;

  insert into gift_reservations (
    item_id,
    giver_name,
    giver_phone,
    giver_email,
    delivery_method,
    note
  )
  values (
    p_item_id,
    p_giver_name,
    p_giver_phone,
    p_giver_email,
    p_delivery_method,
    p_note
  )
  returning id into v_reservation_id;

  return v_reservation_id;
end;
$$;

-- Superadmin RPC: mark pledge received (sets gift_items.status = 'gifted')
create or replace function mark_pledge_received(p_reservation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item_id uuid;
begin
  if not is_superadmin() then
    raise exception 'UNAUTHORIZED';
  end if;

  update gift_reservations
  set status = 'received',
      received_at = coalesce(received_at, now())
  where id = p_reservation_id
    and status = 'promised'
  returning item_id into v_item_id;

  if not found then
    raise exception 'PLEDGE_NOT_PROMISED';
  end if;

  update gift_items
  set status = 'gifted'
  where id = v_item_id;
end;
$$;

-- Superadmin RPC: cancel pledge (sets gift_items.status = 'available')
create or replace function cancel_gift_pledge(p_reservation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item_id uuid;
begin
  if not is_superadmin() then
    raise exception 'UNAUTHORIZED';
  end if;

  update gift_reservations
  set status = 'cancelled'
  where id = p_reservation_id
    and status <> 'cancelled'
  returning item_id into v_item_id;

  if not found then
    raise exception 'PLEDGE_NOT_FOUND';
  end if;

  update gift_items
  set status = 'available'
  where id = v_item_id;
end;
$$;

-- Superadmin RPC: manually release a reserved gift item
create or replace function release_item_reservation(p_item_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_superadmin() then
    raise exception 'UNAUTHORIZED';
  end if;

  update gift_reservations
  set status = 'cancelled'
  where item_id = p_item_id
    and status = 'promised';

  update gift_items
  set status = 'available'
  where id = p_item_id;
end;
$$;

grant execute on function reserve_gift_item(uuid, text, text, text, text, text) to anon, authenticated;
grant execute on function mark_pledge_received(uuid) to authenticated;
grant execute on function cancel_gift_pledge(uuid) to authenticated;
grant execute on function release_item_reservation(uuid) to authenticated;

-- Storage buckets:
-- 1) Private bucket for payment proofs (guests can upload; only superadmin can read)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

-- 2) Public-read bucket for gift registry item photos (superadmin uploads, everyone reads)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gift-images',
  'gift-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Storage RLS policies
drop policy if exists "Guests can upload payment proofs" on storage.objects;
create policy "Guests can upload payment proofs"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'payment-proofs');

drop policy if exists "Superadmin can view payment proofs" on storage.objects;
create policy "Superadmin can view payment proofs"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'payment-proofs' and is_superadmin());

drop policy if exists "Public can view gift images" on storage.objects;
create policy "Public can view gift images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'gift-images');

drop policy if exists "Superadmin can manage gift images" on storage.objects;
create policy "Superadmin can manage gift images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gift-images' and is_superadmin());

drop policy if exists "Superadmin can update gift images" on storage.objects;
create policy "Superadmin can update gift images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gift-images' and is_superadmin());

drop policy if exists "Superadmin can delete gift images" on storage.objects;
create policy "Superadmin can delete gift images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gift-images' and is_superadmin());

-- =========================================================================
-- PROMOTE THE GROOM TO SUPERADMIN
-- 1. Go to Supabase Dashboard -> Authentication -> Users -> Add user
--    Create Hassanmustapha450@gmail.com with your chosen password.
-- 2. Run the statement below in Supabase SQL Editor:
-- =========================================================================
insert into public.profiles (id, email, full_name, role)
select
  id,
  email,
  coalesce(raw_user_meta_data->>'full_name', 'Mustopha Hassan'),
  'superadmin'
from auth.users
where lower(email) = lower('Hassanmustapha450@gmail.com')
on conflict (id) do update
  set role = 'superadmin',
      full_name = coalesce(excluded.full_name, public.profiles.full_name);

notify pgrst, 'reload schema';
