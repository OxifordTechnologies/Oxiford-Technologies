alter table public.projects
  add column if not exists repository_url text,
  add column if not exists demo_url text;
