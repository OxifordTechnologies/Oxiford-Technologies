-- Row Level Security. Default is deny; each policy opens exactly what is needed.
-- Admin check = public.is_admin() (profiles.role = 'admin' and is_active).

alter table public.profiles             enable row level security;
alter table public.services             enable row level security;
alter table public.projects             enable row level security;
alter table public.project_technologies enable row level security;
alter table public.enquiries            enable row level security;
alter table public.enquiry_notes        enable row level security;
alter table public.blog_categories      enable row level security;
alter table public.blog_posts           enable row level security;
alter table public.testimonials         enable row level security;
alter table public.site_settings        enable row level security;
alter table public.media_assets         enable row level security;
alter table public.admin_audit_logs     enable row level security;

-- Defence in depth: anonymous visitors get no table privileges on private data at all.
revoke all on public.profiles, public.enquiries, public.enquiry_notes,
              public.media_assets, public.admin_audit_logs from anon;

-- ───── profiles ─────
create policy "profiles: read own"        on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles: admin read all"  on public.profiles for select to authenticated
  using ((select public.is_admin()));
create policy "profiles: admin update"    on public.profiles for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
-- No insert policy (trigger creates rows) and no delete policy (cascade from auth.users).

-- ───── public, published-only content ─────
create policy "services: public read published" on public.services for select to anon, authenticated
  using (is_published);
create policy "projects: public read published" on public.projects for select to anon, authenticated
  using (is_published);
create policy "project_tech: public read via published project" on public.project_technologies
  for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.is_published));
create policy "blog_posts: public read published" on public.blog_posts for select to anon, authenticated
  using (status = 'published' and published_at <= now());
create policy "blog_categories: public read" on public.blog_categories for select to anon, authenticated
  using (true);
create policy "testimonials: public read published" on public.testimonials for select to anon, authenticated
  using (is_published);
create policy "site_settings: public read public keys" on public.site_settings for select to anon, authenticated
  using (is_public);

-- ───── admin full access (select/insert/update/delete) ─────
do $$
declare t text;
begin
  foreach t in array array[
    'services','projects','project_technologies','enquiries','enquiry_notes',
    'blog_categories','blog_posts','testimonials','site_settings','media_assets'
  ] loop
    execute format(
      'create policy %I on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t || ': admin all', t);
  end loop;
end $$;

-- ───── audit log: admins may read and append; nobody may edit or delete ─────
create policy "audit: admin read"   on public.admin_audit_logs for select to authenticated
  using ((select public.is_admin()));
create policy "audit: admin append" on public.admin_audit_logs for insert to authenticated
  with check ((select public.is_admin()) and actor_id = (select auth.uid()));

-- enquiries: intentionally NO anon/authenticated insert policy.
-- The contact route handler inserts with the service-role key after validation.
