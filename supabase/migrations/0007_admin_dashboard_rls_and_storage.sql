-- Oxiford Technologies — RLS Policies & Private Document Storage for Admin Dashboard
-- Run AFTER 0006_admin_dashboard_schema.sql.

alter table public.customers              enable row level security;
alter table public.client_projects        enable row level security;
alter table public.project_milestones     enable row level security;
alter table public.client_project_members enable row level security;
alter table public.faqs                   enable row level security;
alter table public.quotations             enable row level security;
alter table public.quotation_items        enable row level security;
alter table public.invoices               enable row level security;
alter table public.invoice_items          enable row level security;
alter table public.payments               enable row level security;
alter table public.notifications          enable row level security;
alter table public.page_views             enable row level security;

-- Defence in depth: anonymous visitors receive NO privileges on private business data.
revoke all on public.customers, public.client_projects, public.project_milestones,
              public.client_project_members, public.quotations, public.quotation_items,
              public.invoices, public.invoice_items, public.payments,
              public.notifications, public.page_views from anon;

-- ───── Public read policy for published FAQs ─────
drop policy if exists "faqs: public read published" on public.faqs;
create policy "faqs: public read published" on public.faqs
  for select to anon, authenticated using (is_published);

-- ───── Admin full access on all new tables ─────
do $$
declare t text;
begin
  foreach t in array array[
    'customers','client_projects','project_milestones','client_project_members',
    'faqs','quotations','quotation_items','invoices','invoice_items',
    'payments','notifications','page_views'
  ] loop
    execute format('drop policy if exists %I on public.%I', t || ': admin all', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t || ': admin all', t
    );
  end loop;
end $$;

-- ───── Staff operational policies (select, insert, update — delete remains admin-only) ─────
do $$
declare t text;
begin
  foreach t in array array[
    'customers','client_projects','project_milestones','client_project_members',
    'enquiries','enquiry_notes','quotations','quotation_items','invoices',
    'invoice_items','payments','media_assets','faqs','services','projects',
    'project_technologies','testimonials','blog_categories','blog_posts','notifications'
  ] loop
    execute format('drop policy if exists %I on public.%I', t || ': staff select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select public.is_staff_or_admin()))',
      t || ': staff select', t
    );
    execute format('drop policy if exists %I on public.%I', t || ': staff insert', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select public.is_staff_or_admin()))',
      t || ': staff insert', t
    );
    execute format('drop policy if exists %I on public.%I', t || ': staff update', t);
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()))',
      t || ': staff update', t
    );
  end loop;
end $$;

-- Staff read-only on settings, analytics, audit log, and profiles list (for assignment dropdowns).
drop policy if exists "site_settings: staff read" on public.site_settings;
create policy "site_settings: staff read" on public.site_settings
  for select to authenticated using ((select public.is_staff_or_admin()));

drop policy if exists "page_views: staff read" on public.page_views;
create policy "page_views: staff read" on public.page_views
  for select to authenticated using ((select public.is_staff_or_admin()));

drop policy if exists "profiles: staff read all" on public.profiles;
create policy "profiles: staff read all" on public.profiles
  for select to authenticated using ((select public.is_staff_or_admin()));

-- Users may update their own non-role profile fields (trigger prevents role/is_active escalation).
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "audit: staff read" on public.admin_audit_logs;
create policy "audit: staff read" on public.admin_audit_logs
  for select to authenticated using ((select public.is_staff_or_admin()));

drop policy if exists "audit: staff append" on public.admin_audit_logs;
create policy "audit: staff append" on public.admin_audit_logs
  for insert to authenticated
  with check ((select public.is_staff_or_admin()) and actor_id = (select auth.uid()));

-- ───── Private Storage Bucket for Customer & Project Documents ─────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'private-documents',
  'private-documents',
  false,
  15728640,
  array[
    'image/jpeg','image/png','image/webp','image/avif',
    'application/pdf','application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain','text/csv','application/zip'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "private-documents: staff select" on storage.objects;
create policy "private-documents: staff select" on storage.objects
  for select to authenticated
  using (bucket_id = 'private-documents' and (select public.is_staff_or_admin()));

drop policy if exists "private-documents: staff insert" on storage.objects;
create policy "private-documents: staff insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'private-documents' and (select public.is_staff_or_admin()));

drop policy if exists "private-documents: staff update" on storage.objects;
create policy "private-documents: staff update" on storage.objects
  for update to authenticated
  using (bucket_id = 'private-documents' and (select public.is_staff_or_admin()))
  with check (bucket_id = 'private-documents' and (select public.is_staff_or_admin()));

drop policy if exists "private-documents: admin delete" on storage.objects;
create policy "private-documents: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'private-documents' and (select public.is_admin()));

-- Allow staff to upload/update website assets in site-media; delete stays admin-only.
drop policy if exists "site-media: staff insert" on storage.objects;
create policy "site-media: staff insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-media' and (select public.is_staff_or_admin()));

drop policy if exists "site-media: staff update" on storage.objects;
create policy "site-media: staff update" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-media' and (select public.is_staff_or_admin()))
  with check (bucket_id = 'site-media' and (select public.is_staff_or_admin()));
