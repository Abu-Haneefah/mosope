-- Run this in your Supabase SQL Editor to add the gift_categories table
-- and refresh Supabase's API schema cache immediately.

create table if not exists public.gift_categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

insert into public.gift_categories (name) values
  ('Kitchen'),
  ('Home'),
  ('Bedding'),
  ('Appliances'),
  ('Personal'),
  ('Others')
on conflict (name) do nothing;

alter table public.gift_categories enable row level security;

drop policy if exists "Public can view gift categories" on public.gift_categories;
create policy "Public can view gift categories"
  on public.gift_categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Superadmin can insert gift categories" on public.gift_categories;
create policy "Superadmin can insert gift categories"
  on public.gift_categories for insert
  to authenticated
  with check (is_superadmin());

drop policy if exists "Superadmin can update gift categories" on public.gift_categories;
create policy "Superadmin can update gift categories"
  on public.gift_categories for update
  to authenticated
  using (is_superadmin())
  with check (is_superadmin());

drop policy if exists "Superadmin can delete gift categories" on public.gift_categories;
create policy "Superadmin can delete gift categories"
  on public.gift_categories for delete
  to authenticated
  using (is_superadmin());

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
