-- Oxiford Technologies — SRS Studio Documents
-- Run AFTER 0010_chatbot_knowledge_base.sql (or 0009_pipeline_stages.sql).
-- Stores 12-step requirements specifications, frozen SRS snapshots,
-- revision histories, and agreement certificate signatures.

create table if not exists public.srs_documents (
  id                   uuid primary key default gen_random_uuid(),
  doc_id               text unique,
  customer_id          uuid references public.customers(id) on delete set null,
  client_project_id    uuid references public.client_projects(id) on delete set null,
  title                text not null default 'Untitled project',
  customer_name        text not null default '',
  status               text not null default 'Draft' check (status in (
                         'Draft','Requirements Collection','Under Review','Approved','In Development','Completed'
                       )),
  current_step         integer not null default 1 check (current_step between 1 and 12),
  completion           integer not null default 0 check (completion between 0 and 100),
  dirty                boolean not null default false,
  data                 jsonb not null default '{}'::jsonb,
  srs                  jsonb,
  agreement_signatures jsonb not null default '{"customer":"","provider":""}'::jsonb,
  created_by           uuid references public.profiles(id) on delete set null,
  updated_by           uuid references public.profiles(id) on delete set null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists idx_srs_documents_status_updated
  on public.srs_documents (status, updated_at desc);
create index if not exists idx_srs_documents_customer
  on public.srs_documents (customer_id);
create index if not exists idx_srs_documents_project
  on public.srs_documents (client_project_id);

drop trigger if exists trg_srs_documents_updated on public.srs_documents;
create trigger trg_srs_documents_updated before update on public.srs_documents
  for each row execute function public.set_updated_at();

-- ───────────── Row Level Security & Grants ─────────────
alter table public.srs_documents enable row level security;

revoke all on public.srs_documents from anon;
grant all privileges on public.srs_documents to service_role;
grant select, insert, update, delete on public.srs_documents to authenticated;

drop policy if exists "srs_documents: staff select" on public.srs_documents;
create policy "srs_documents: staff select" on public.srs_documents
  for select to authenticated using ((select public.is_staff_or_admin()));

drop policy if exists "srs_documents: staff insert" on public.srs_documents;
create policy "srs_documents: staff insert" on public.srs_documents
  for insert to authenticated with check ((select public.is_staff_or_admin()));

drop policy if exists "srs_documents: staff update" on public.srs_documents;
create policy "srs_documents: staff update" on public.srs_documents
  for update to authenticated
  using ((select public.is_staff_or_admin()))
  with check ((select public.is_staff_or_admin()));

drop policy if exists "srs_documents: admin all" on public.srs_documents;
create policy "srs_documents: admin all" on public.srs_documents
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
