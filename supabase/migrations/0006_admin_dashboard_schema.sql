-- Oxiford Technologies — Admin Dashboard Schema Expansion (Non-destructive)
-- Run AFTER migrations 0001 → 0005. Keeps public.projects untouched for the public portfolio.

-- ───────────── 1. profiles extensions & role expansion ─────────────
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%role%'
  loop
    execute format('alter table public.profiles drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.profiles
  add constraint profiles_role_check check (role in ('viewer','staff','editor','admin'));

alter table public.profiles
  add column if not exists avatar_url text,
  add column if not exists job_title text,
  add column if not exists phone text,
  add column if not exists theme_preference text not null default 'system'
    check (theme_preference in ('system','light','dark')),
  add column if not exists notification_preferences jsonb not null
    default '{"enquiries":true,"projects":true,"deadlines":true,"payments":true,"email":false}'::jsonb;

-- Authorization helper for staff + admin access.
create or replace function public.is_staff_or_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin','staff') and is_active
  );
$$;
revoke all on function public.is_staff_or_admin() from public;
grant execute on function public.is_staff_or_admin() to anon, authenticated;

-- Prevent non-admins from escalating their own role or active status via direct updates.
create or replace function public.prevent_role_self_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role or new.is_active is distinct from old.is_active)
     and not public.is_admin()
     and current_user not in ('postgres','supabase_admin','service_role') then
    raise exception 'Only admins can modify user role or active status.';
  end if;
  return new;
end $$;

drop trigger if exists trg_profiles_prevent_escalation on public.profiles;
create trigger trg_profiles_prevent_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- ───────────── 2. customers (CRM) ─────────────
create table if not exists public.customers (
  id                uuid primary key default gen_random_uuid(),
  full_name         text not null check (char_length(full_name) between 2 and 140),
  company_name      text check (char_length(company_name) <= 140),
  email             text check (email is null or email = '' or (char_length(email) between 5 and 254 and email like '%_@_%._%')),
  phone             text check (char_length(phone) <= 40),
  website           text check (char_length(website) <= 300),
  address           text check (char_length(address) <= 500),
  status            text not null default 'Active' check (status in ('Lead','Active','Inactive','Archived')),
  notes             text not null default '',
  source_enquiry_id uuid references public.enquiries(id) on delete set null,
  created_by        uuid references public.profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists idx_customers_status_created on public.customers (status, created_at desc);
create index if not exists idx_customers_email on public.customers (email);
drop trigger if exists trg_customers_updated on public.customers;
create trigger trg_customers_updated before update on public.customers
  for each row execute function public.set_updated_at();

-- ───────────── 3. enquiries extensions ─────────────
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.enquiries'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%project_type%'
  loop
    execute format('alter table public.enquiries drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.enquiries
  add constraint enquiries_project_type_check check (project_type in (
    'Website Development','Web Application','Custom Software','Mobile Application',
    'SaaS Product','Backend/API','Business Automation','Other'
  ));

alter table public.enquiries
  add column if not exists subject text check (char_length(subject) <= 160),
  add column if not exists is_read boolean not null default false,
  add column if not exists is_archived boolean not null default false,
  add column if not exists customer_id uuid references public.customers(id) on delete set null,
  add column if not exists assigned_to uuid references public.profiles(id) on delete set null;

create index if not exists idx_enquiries_read_archived on public.enquiries (is_read, is_archived, created_at desc);
create index if not exists idx_enquiries_customer on public.enquiries (customer_id);

-- ───────────── 4. client_projects (CRM delivery projects) ─────────────
create table if not exists public.client_projects (
  id             uuid primary key default gen_random_uuid(),
  customer_id    uuid references public.customers(id) on delete set null,
  title          text not null check (char_length(title) between 2 and 160),
  description    text not null default '',
  requirements   text not null default '',
  status         text not null default 'Planning'
    check (status in ('Planning','In Progress','Review','Completed','On Hold','Cancelled')),
  progress       integer not null default 0 check (progress between 0 and 100),
  budget         numeric(12,2) check (budget is null or budget >= 0),
  currency       text not null default 'INR' check (char_length(currency) between 3 and 6),
  start_date     date,
  deadline       date,
  internal_notes text not null default '',
  is_archived    boolean not null default false,
  created_by     uuid references public.profiles(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists idx_client_projects_status_deadline on public.client_projects (status, is_archived, deadline);
create index if not exists idx_client_projects_customer on public.client_projects (customer_id);
drop trigger if exists trg_client_projects_updated on public.client_projects;
create trigger trg_client_projects_updated before update on public.client_projects
  for each row execute function public.set_updated_at();

-- ───────────── 5. project_milestones ─────────────
create table if not exists public.project_milestones (
  id                uuid primary key default gen_random_uuid(),
  client_project_id uuid not null references public.client_projects(id) on delete cascade,
  title             text not null check (char_length(title) between 2 and 160),
  description       text not null default '',
  due_date          date,
  status            text not null default 'Pending' check (status in ('Pending','In Progress','Completed')),
  display_order     integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists idx_milestones_project_order on public.project_milestones (client_project_id, display_order);
drop trigger if exists trg_milestones_updated on public.project_milestones;
create trigger trg_milestones_updated before update on public.project_milestones
  for each row execute function public.set_updated_at();

-- ───────────── 6. client_project_members ─────────────
create table if not exists public.client_project_members (
  id                uuid primary key default gen_random_uuid(),
  client_project_id uuid not null references public.client_projects(id) on delete cascade,
  profile_id        uuid not null references public.profiles(id) on delete cascade,
  member_role       text not null default 'Developer' check (char_length(member_role) between 1 and 80),
  created_at        timestamptz not null default now(),
  unique (client_project_id, profile_id)
);
create index if not exists idx_project_members_profile on public.client_project_members (profile_id);

-- ───────────── 7. faqs (public CMS) ─────────────
create table if not exists public.faqs (
  id            uuid primary key default gen_random_uuid(),
  question      text not null check (char_length(question) between 5 and 300),
  answer        text not null check (char_length(answer) between 5 and 3000),
  display_order integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists idx_faqs_public on public.faqs (is_published, display_order);
drop trigger if exists trg_faqs_updated on public.faqs;
create trigger trg_faqs_updated before update on public.faqs
  for each row execute function public.set_updated_at();

-- ───────────── 8. quotations & quotation_items ─────────────
create table if not exists public.quotations (
  id                uuid primary key default gen_random_uuid(),
  quote_number      text not null unique,
  customer_id       uuid references public.customers(id) on delete set null,
  client_project_id uuid references public.client_projects(id) on delete set null,
  title             text not null check (char_length(title) between 2 and 180),
  status            text not null default 'Draft'
    check (status in ('Draft','Sent','Approved','Rejected','Expired','Converted')),
  currency          text not null default 'INR' check (char_length(currency) between 3 and 6),
  subtotal          numeric(12,2) not null default 0 check (subtotal >= 0),
  tax_rate          numeric(5,2) not null default 0 check (tax_rate between 0 and 100),
  tax_amount        numeric(12,2) not null default 0 check (tax_amount >= 0),
  discount_amount   numeric(12,2) not null default 0 check (discount_amount >= 0),
  total_amount      numeric(12,2) not null default 0 check (total_amount >= 0),
  valid_until       date,
  notes             text not null default '',
  created_by        uuid references public.profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists idx_quotations_status_created on public.quotations (status, created_at desc);
create index if not exists idx_quotations_customer on public.quotations (customer_id);
drop trigger if exists trg_quotations_updated on public.quotations;
create trigger trg_quotations_updated before update on public.quotations
  for each row execute function public.set_updated_at();

create table if not exists public.quotation_items (
  id            uuid primary key default gen_random_uuid(),
  quotation_id  uuid not null references public.quotations(id) on delete cascade,
  description   text not null check (char_length(description) between 1 and 300),
  quantity      numeric(10,2) not null default 1 check (quantity > 0),
  unit_price    numeric(12,2) not null default 0 check (unit_price >= 0),
  line_total    numeric(12,2) not null default 0 check (line_total >= 0),
  display_order integer not null default 0
);
create index if not exists idx_quotation_items_quote on public.quotation_items (quotation_id, display_order);

-- ───────────── 9. invoices, invoice_items & payments ─────────────
create table if not exists public.invoices (
  id                uuid primary key default gen_random_uuid(),
  invoice_number    text not null unique,
  quotation_id      uuid references public.quotations(id) on delete set null,
  customer_id       uuid references public.customers(id) on delete set null,
  client_project_id uuid references public.client_projects(id) on delete set null,
  title             text not null check (char_length(title) between 2 and 180),
  status            text not null default 'Draft'
    check (status in ('Draft','Sent','Partially Paid','Paid','Overdue','Cancelled')),
  currency          text not null default 'INR' check (char_length(currency) between 3 and 6),
  subtotal          numeric(12,2) not null default 0 check (subtotal >= 0),
  tax_rate          numeric(5,2) not null default 0 check (tax_rate between 0 and 100),
  tax_amount        numeric(12,2) not null default 0 check (tax_amount >= 0),
  discount_amount   numeric(12,2) not null default 0 check (discount_amount >= 0),
  total_amount      numeric(12,2) not null default 0 check (total_amount >= 0),
  amount_paid       numeric(12,2) not null default 0 check (amount_paid >= 0),
  issued_date       date not null default current_date,
  due_date          date,
  notes             text not null default '',
  created_by        uuid references public.profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists idx_invoices_status_due on public.invoices (status, due_date);
create index if not exists idx_invoices_customer on public.invoices (customer_id);
drop trigger if exists trg_invoices_updated on public.invoices;
create trigger trg_invoices_updated before update on public.invoices
  for each row execute function public.set_updated_at();

create table if not exists public.invoice_items (
  id            uuid primary key default gen_random_uuid(),
  invoice_id    uuid not null references public.invoices(id) on delete cascade,
  description   text not null check (char_length(description) between 1 and 300),
  quantity      numeric(10,2) not null default 1 check (quantity > 0),
  unit_price    numeric(12,2) not null default 0 check (unit_price >= 0),
  line_total    numeric(12,2) not null default 0 check (line_total >= 0),
  display_order integer not null default 0
);
create index if not exists idx_invoice_items_invoice on public.invoice_items (invoice_id, display_order);

create table if not exists public.payments (
  id             uuid primary key default gen_random_uuid(),
  invoice_id     uuid not null references public.invoices(id) on delete cascade,
  amount         numeric(12,2) not null check (amount > 0),
  currency       text not null default 'INR' check (char_length(currency) between 3 and 6),
  payment_date   date not null default current_date,
  payment_method text not null default 'Bank Transfer'
    check (payment_method in ('Bank Transfer','UPI','Cash','Card','Cheque','Other')),
  reference      text check (char_length(reference) <= 120),
  notes          text not null default '',
  recorded_by    uuid references public.profiles(id) on delete set null,
  created_at     timestamptz not null default now()
);
create index if not exists idx_payments_invoice_date on public.payments (invoice_id, payment_date desc);

-- ───────────── 10. media_assets extensions ─────────────
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.media_assets'::regclass
      and contype = 'c'
      and (pg_get_constraintdef(oid) like '%mime_type%' or pg_get_constraintdef(oid) like '%size_bytes%')
  loop
    execute format('alter table public.media_assets drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.media_assets
  add constraint media_assets_mime_type_check check (mime_type in (
    'image/jpeg','image/png','image/webp','image/avif',
    'application/pdf','application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain','text/csv','application/zip'
  )),
  add constraint media_assets_size_bytes_check check (size_bytes > 0 and size_bytes <= 15728640);

alter table public.media_assets
  add column if not exists category text not null default 'website'
    check (category in ('website','portfolio','project_document','customer_attachment')),
  add column if not exists is_private boolean not null default false,
  add column if not exists customer_id uuid references public.customers(id) on delete set null,
  add column if not exists client_project_id uuid references public.client_projects(id) on delete set null;

create index if not exists idx_media_category_private on public.media_assets (category, is_private, created_at desc);
create index if not exists idx_media_customer on public.media_assets (customer_id);
create index if not exists idx_media_project on public.media_assets (client_project_id);

-- ───────────── 11. notifications ─────────────
create table if not exists public.notifications (
  id           uuid primary key default gen_random_uuid(),
  recipient_id uuid references public.profiles(id) on delete cascade,
  type         text not null check (type in ('enquiry','project','deadline','payment','system')),
  title        text not null check (char_length(title) between 2 and 160),
  message      text not null check (char_length(message) <= 600),
  link         text check (char_length(link) <= 300),
  is_read      boolean not null default false,
  dedupe_key   text unique,
  metadata     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);
create index if not exists idx_notifications_recipient_read on public.notifications (recipient_id, is_read, created_at desc);
create index if not exists idx_notifications_created on public.notifications (created_at desc);

-- ───────────── 12. page_views (first-party analytics) ─────────────
create table if not exists public.page_views (
  id            uuid primary key default gen_random_uuid(),
  path          text not null check (char_length(path) between 1 and 300),
  referrer_host text check (char_length(referrer_host) <= 160),
  visitor_hash  text not null check (char_length(visitor_hash) between 8 and 128),
  created_at    timestamptz not null default now()
);
create index if not exists idx_page_views_created on public.page_views (created_at desc);
create index if not exists idx_page_views_path_created on public.page_views (path, created_at desc);
