-- Oxiford Technologies — core schema
-- Run migrations in order (0001 → 0004), then seed.sql.

create extension if not exists pgcrypto;

-- ───────────── Helpers ─────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ───────────── 1. profiles ─────────────
-- One row per Supabase Auth user. Signing up grants NO privileges:
-- new profiles are 'viewer'. An existing admin (or you, via SQL) promotes users.
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  role       text not null default 'viewer' check (role in ('viewer','editor','admin')),
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Authorization helper used by every RLS policy.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ───────────── 2. services ─────────────
create table public.services (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             text not null check (char_length(title) between 2 and 120),
  short_description text not null check (char_length(short_description) <= 300),
  description       text not null default '',
  problems_solved   text[] not null default '{}',
  key_features      text[] not null default '{}',
  approach          text not null default '',
  icon              text,            -- lucide icon name
  image_url         text,
  display_order     integer not null default 0,
  is_published      boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index idx_services_public on public.services (is_published, display_order);
create trigger trg_services_updated before update on public.services
  for each row execute function public.set_updated_at();

-- ───────────── 3. projects ─────────────
create table public.projects (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name            text not null check (char_length(name) between 2 and 120),
  category        text not null,
  summary         text not null check (char_length(summary) <= 300),
  description     text not null default '',
  key_features    text[] not null default '{}',
  -- Honest labelling: concept/demo products are never shown as client work.
  project_status  text not null default 'concept' check (project_status in ('concept','demo','live','client_work')),
  cover_image_url text,
  gallery_urls    text[] not null default '{}',
  project_url     text,
  display_order   integer not null default 0,
  is_featured     boolean not null default false,
  is_published    boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index idx_projects_public on public.projects (is_published, display_order);
create index idx_projects_category on public.projects (category);
create trigger trg_projects_updated before update on public.projects
  for each row execute function public.set_updated_at();

-- ───────────── 4. project_technologies ─────────────
create table public.project_technologies (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references public.projects(id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 60),
  display_order integer not null default 0,
  unique (project_id, name)
);
create index idx_project_tech_project on public.project_technologies (project_id);

-- ───────────── 5. enquiries ─────────────
-- Inserted ONLY by the server (service role) after Zod validation, honeypot and rate limiting.
-- There is deliberately no anon/authenticated insert policy.
create table public.enquiries (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null check (char_length(full_name) between 2 and 120),
  email         text not null check (char_length(email) between 5 and 254 and email like '%_@_%._%'),
  phone         text check (char_length(phone) <= 40),
  company       text check (char_length(company) <= 120),
  project_type  text not null check (project_type in
                  ('Website Development','Web Application','Custom Software','SaaS Product','Backend/API','Business Automation','Other')),
  budget_range  text check (char_length(budget_range) <= 60),
  message       text not null check (char_length(message) between 10 and 5000),
  status        text not null default 'New' check (status in
                  ('New','Contacted','In Discussion','Proposal Sent','Converted','Rejected')),
  is_spam       boolean not null default false,
  ip_hash       text,        -- salted hash, never the raw IP
  user_agent    text check (char_length(user_agent) <= 400),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index idx_enquiries_status_created on public.enquiries (status, created_at desc);
create index idx_enquiries_created on public.enquiries (created_at desc);
create index idx_enquiries_type on public.enquiries (project_type);
create index idx_enquiries_ip_recent on public.enquiries (ip_hash, created_at desc);  -- rate limiting
create trigger trg_enquiries_updated before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ───────────── 6. enquiry_notes ─────────────
create table public.enquiry_notes (
  id          uuid primary key default gen_random_uuid(),
  enquiry_id  uuid not null references public.enquiries(id) on delete cascade,
  author_id   uuid references public.profiles(id) on delete set null,
  note        text not null check (char_length(note) between 1 and 4000),
  created_at  timestamptz not null default now()
);
create index idx_enquiry_notes_enquiry on public.enquiry_notes (enquiry_id, created_at desc);

-- ───────────── 8. blog_categories (created before blog_posts) ─────────────
create table public.blog_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null unique check (char_length(name) between 2 and 60),
  description text,
  created_at  timestamptz not null default now()
);

-- ───────────── 7. blog_posts ─────────────
create table public.blog_posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null check (char_length(title) between 2 and 200),
  excerpt         text check (char_length(excerpt) <= 400),
  content         text not null default '',
  cover_image_url text,
  category_id     uuid references public.blog_categories(id) on delete set null,
  author_id       uuid references public.profiles(id) on delete set null,
  status          text not null default 'draft' check (status in ('draft','published')),
  published_at    timestamptz,
  seo_title       text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 170),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
create index idx_blog_public on public.blog_posts (status, published_at desc);
create index idx_blog_category on public.blog_posts (category_id);
create trigger trg_blog_updated before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- ───────────── 9. testimonials ─────────────
-- Intentionally empty at launch. Only real, permitted testimonials are added via admin.
create table public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  author_name   text not null check (char_length(author_name) between 2 and 120),
  author_role   text,
  company       text,
  quote         text not null check (char_length(quote) between 10 and 1000),
  avatar_url    text,
  display_order integer not null default 0,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index idx_testimonials_public on public.testimonials (is_published, display_order);
create trigger trg_testimonials_updated before update on public.testimonials
  for each row execute function public.set_updated_at();

-- ───────────── 10. site_settings ─────────────
-- Key/value store. NEVER put secrets here: rows with is_public = true are readable by anyone.
create table public.site_settings (
  key        text primary key check (key ~ '^[a-z0-9_.]+$'),
  value      jsonb not null default '{}'::jsonb,
  is_public  boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
create trigger trg_site_settings_updated before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ───────────── 11. media_assets ─────────────
create table public.media_assets (
  id          uuid primary key default gen_random_uuid(),
  bucket      text not null default 'site-media',
  path        text not null,
  file_name   text not null,
  mime_type   text not null check (mime_type in ('image/jpeg','image/png','image/webp','image/avif')),
  size_bytes  integer not null check (size_bytes > 0 and size_bytes <= 5242880),
  alt_text    text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  unique (bucket, path)
);
create index idx_media_created on public.media_assets (created_at desc);

-- ───────────── 12. admin_audit_logs ─────────────
-- Append-only: no update or delete policies exist.
create table public.admin_audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles(id) on delete set null,
  action      text not null,          -- e.g. 'enquiry.status_changed'
  entity_type text not null,
  entity_id   text,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index idx_audit_created on public.admin_audit_logs (created_at desc);
create index idx_audit_entity on public.admin_audit_logs (entity_type, entity_id);
