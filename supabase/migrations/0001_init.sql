-- JS & PARTNERS website schema
-- Public site reads published content with the anon key.
-- Admin users (listed in public.admins) manage everything through RLS.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Works (portfolio)
-- ---------------------------------------------------------------------------
create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null check (category in ('conference', 'corporate', 'ir', 'web3', 'exhibition', 'other')),
  title_ko text not null,
  title_en text not null default '',
  summary_ko text not null default '',
  summary_en text not null default '',
  story_ko text not null default '',
  story_en text not null default '',
  host_ko text not null default '',
  host_en text not null default '',
  date_label_ko text not null default '',
  date_label_en text not null default '',
  event_date date,
  venue_ko text not null default '',
  venue_en text not null default '',
  participants_ko text not null default '',
  participants_en text not null default '',
  scope_ko text not null default '',
  scope_en text not null default '',
  cover_url text,
  gallery text[] not null default '{}',
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists works_published_sort_idx on public.works (published, sort_order, event_date desc);

drop trigger if exists works_updated_at on public.works;
create trigger works_updated_at before update on public.works
  for each row execute function public.set_updated_at();

alter table public.works enable row level security;

drop policy if exists "works public read" on public.works;
create policy "works public read" on public.works
  for select to anon, authenticated
  using (published or public.is_admin());

drop policy if exists "works admin write" on public.works;
create policy "works admin write" on public.works
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Clients / hosts (logo strip)
-- ---------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name_ko text not null,
  name_en text not null default '',
  logo_url text,
  website text,
  published boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists clients_updated_at on public.clients;
create trigger clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();

alter table public.clients enable row level security;

drop policy if exists "clients public read" on public.clients;
create policy "clients public read" on public.clients
  for select to anon, authenticated
  using (published or public.is_admin());

drop policy if exists "clients admin write" on public.clients;
create policy "clients admin write" on public.clients
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Site settings (single row, JSON document validated in the app)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read" on public.site_settings
  for select to anon, authenticated
  using (true);

drop policy if exists "settings admin write" on public.site_settings;
create policy "settings admin write" on public.site_settings
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.site_settings (id, data) values (1, '{}'::jsonb)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Inquiries (lead inbox)
-- Anyone may insert a new inquiry; only admins can read or change them.
-- ---------------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'in_progress', 'won', 'lost', 'spam')),
  locale text not null default 'ko' check (locale in ('ko', 'en')),
  event_type text not null check (char_length(event_type) <= 40),
  attendees text not null default '' check (char_length(attendees) <= 40),
  budget text not null default '' check (char_length(budget) <= 40),
  event_date text not null default '' check (char_length(event_date) <= 100),
  name text not null check (char_length(name) between 1 and 100),
  company text not null check (char_length(company) between 1 and 150),
  email text not null check (char_length(email) between 3 and 200),
  phone text not null default '' check (char_length(phone) <= 40),
  message text not null check (char_length(message) between 1 and 5000),
  consent boolean not null check (consent),
  admin_note text not null default ''
);

create index if not exists inquiries_status_created_idx on public.inquiries (status, created_at desc);

drop trigger if exists inquiries_updated_at on public.inquiries;
create trigger inquiries_updated_at before update on public.inquiries
  for each row execute function public.set_updated_at();

alter table public.inquiries enable row level security;

drop policy if exists "inquiries public insert" on public.inquiries;
create policy "inquiries public insert" on public.inquiries
  for insert to anon, authenticated
  with check (status = 'new' and admin_note = '' and consent);

drop policy if exists "inquiries admin read" on public.inquiries;
create policy "inquiries admin read" on public.inquiries
  for select to authenticated
  using (public.is_admin());

drop policy if exists "inquiries admin update" on public.inquiries;
create policy "inquiries admin update" on public.inquiries
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "inquiries admin delete" on public.inquiries;
create policy "inquiries admin delete" on public.inquiries
  for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage: public "media" bucket, admin-only writes
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
