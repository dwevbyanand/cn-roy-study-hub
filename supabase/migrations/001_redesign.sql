-- CN ROY Study Hub: redesign migration
-- Run once in Supabase -> SQL Editor. Safe to re-run.
-- Assumes your existing public.is_admin() function (used by your current policies).

-- 1) New columns on study_resources ------------------------------------------
alter table public.study_resources
  add column if not exists exam text,
  add column if not exists bundle boolean not null default false,
  add column if not exists download_count integer not null default 0;

alter table public.study_resources drop constraint if exists study_resources_exam_check;
alter table public.study_resources
  add constraint study_resources_exam_check
  check (exam is null or exam in ('quiz1', 'quiz2', 'end-term'));

-- The degree column may have a CHECK that only allows ds/mg. Allow 'both' too.
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.study_resources'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%degree%'
  loop
    execute format('alter table public.study_resources drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.study_resources
  add constraint study_resources_degree_check
  check (degree in ('ds', 'mg', 'both'));

-- 2) Public download counter ---------------------------------------------------
-- Visitors cannot UPDATE study_resources (RLS), so counting goes through this
-- narrow function: it only ever adds 1 to one note that has an uploaded file.
create or replace function public.increment_download(resource_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare total integer;
begin
  update public.study_resources
     set download_count = download_count + 1
   where id = resource_id
     and type = 'note'
     and file_path is not null
  returning download_count into total;

  return total;
end;
$$;

revoke all on function public.increment_download(uuid) from public;
grant execute on function public.increment_download(uuid) to anon, authenticated;

-- 3) Store tables --------------------------------------------------------------
create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('note', 'course')),
  degree text not null check (degree in ('ds', 'mg', 'both')),
  subject text not null,
  title text not null check (char_length(title) between 1 and 120),
  description text check (description is null or char_length(description) <= 600),
  amount integer not null check (amount >= 100),          -- price in paise
  payment_url text,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.store_products (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'expired', 'cancelled')),
  amount integer not null check (amount >= 100),
  created_at timestamptz not null default now()
);

create index if not exists store_orders_user_idx on public.store_orders (user_id, created_at desc);

alter table public.store_products enable row level security;
alter table public.store_orders enable row level security;

drop policy if exists "store products public read" on public.store_products;
create policy "store products public read" on public.store_products
  for select using (hidden = false or public.is_admin());

drop policy if exists "store products admin write" on public.store_products;
create policy "store products admin write" on public.store_products
  for all using (public.is_admin()) with check (public.is_admin());

-- Buyers may only read their own orders. Orders are created/updated by the
-- (future) payment webhook using the service role, never by the browser.
drop policy if exists "store orders own read" on public.store_orders;
create policy "store orders own read" on public.store_orders
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "store orders admin write" on public.store_orders;
create policy "store orders admin write" on public.store_orders
  for all using (public.is_admin()) with check (public.is_admin());
