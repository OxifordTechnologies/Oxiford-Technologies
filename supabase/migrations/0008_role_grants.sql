-- Oxiford Technologies — Role & Table Grants
-- Run AFTER 0007_admin_dashboard_rls_and_storage.sql.
-- Ensures Supabase API roles (anon, authenticated, service_role) have the required
-- schema, table, sequence, and helper-function privileges before RLS policies execute.

grant usage on schema public to anon, authenticated, service_role;

-- Server-only service role (used only in validated server-side routes; never exposed to browser).
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- Authenticated users: table grants are strictly gated by Row Level Security policies.
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- Keep audit logs strictly append-only.
revoke update, delete on public.admin_audit_logs from authenticated;

-- Anonymous visitors: read-only on public CMS tables only (still filtered to published/public by RLS).
revoke all on all tables in schema public from anon;
grant select on
  public.services,
  public.projects,
  public.project_technologies,
  public.blog_categories,
  public.blog_posts,
  public.testimonials,
  public.faqs,
  public.site_settings
to anon;

-- Authorization helper functions used inside RLS policies.
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_staff_or_admin() to anon, authenticated, service_role;
