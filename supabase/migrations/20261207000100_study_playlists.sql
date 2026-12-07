-- Additive migration: does not modify existing website tables or records.

create table if not exists public.study_playlists (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  playlist_url text not null,
  playlist_id text not null unique,
  first_video_id text,
  thumbnail_url text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.study_playlists enable row level security;

grant select on public.study_playlists to anon, authenticated;
grant all on public.study_playlists to authenticated;

drop policy if exists "Public can read published playlists"
  on public.study_playlists;

create policy "Public can read published playlists"
  on public.study_playlists
  for select
  using (is_published = true);

drop policy if exists "Admins can manage playlists"
  on public.study_playlists;

create policy "Admins can manage playlists"
  on public.study_playlists
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

create index if not exists study_playlists_public_order_idx
  on public.study_playlists (is_published, sort_order, created_at desc);

create or replace function public.set_study_playlists_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists study_playlists_updated_at
  on public.study_playlists;

create trigger study_playlists_updated_at
before update on public.study_playlists
for each row
execute function public.set_study_playlists_updated_at();
