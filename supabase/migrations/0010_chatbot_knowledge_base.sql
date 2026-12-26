-- Oxiford Technologies — Chatbot Knowledge Base & Unanswered Questions
-- Run AFTER 0009_pipeline_stages.sql (or 0008_role_grants.sql).
-- Stores editable, multilingual (English, Malayalam, Manglish) chatbot Q&As
-- and genuinely unanswered business questions for admin review.

-- ───────────── 1. chatbot_knowledge ─────────────
create table if not exists public.chatbot_knowledge (
  id           uuid primary key default gen_random_uuid(),
  category     text not null check (char_length(category) between 2 and 80),
  intent       text not null unique check (intent ~ '^[a-z0-9][a-z0-9_-]*$'),
  question     text not null check (char_length(question) between 2 and 400),
  variations   text[] not null default '{}',
  answer       text not null check (char_length(answer) between 2 and 3000),
  keywords     text[] not null default '{}',
  language     text not null default 'all' check (language in ('en', 'ml', 'manglish', 'all')),
  priority     integer not null default 100 check (priority between 0 and 1000),
  links        jsonb not null default '[]'::jsonb,
  suggestions  text[] not null default '{}',
  is_active    boolean not null default true,
  updated_by   uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists idx_chatbot_kb_active_priority
  on public.chatbot_knowledge (is_active, priority desc, category);
create index if not exists idx_chatbot_kb_language
  on public.chatbot_knowledge (language);
create index if not exists idx_chatbot_kb_category
  on public.chatbot_knowledge (category);

drop trigger if exists trg_chatbot_knowledge_updated on public.chatbot_knowledge;
create trigger trg_chatbot_knowledge_updated before update on public.chatbot_knowledge
  for each row execute function public.set_updated_at();

-- ───────────── 2. chatbot_unanswered_questions ─────────────
create table if not exists public.chatbot_unanswered_questions (
  id                    uuid primary key default gen_random_uuid(),
  question              text not null check (char_length(question) between 2 and 600),
  normalized_question   text not null unique check (char_length(normalized_question) between 2 and 600),
  language              text not null default 'en' check (language in ('en', 'ml', 'manglish', 'unknown')),
  hit_count             integer not null default 1 check (hit_count >= 1),
  status                text not null default 'open' check (status in ('open', 'resolved', 'ignored')),
  resolved_knowledge_id uuid references public.chatbot_knowledge(id) on delete set null,
  last_asked_at         timestamptz not null default now(),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists idx_chatbot_unanswered_status_hits
  on public.chatbot_unanswered_questions (status, hit_count desc, last_asked_at desc);

drop trigger if exists trg_chatbot_unanswered_updated on public.chatbot_unanswered_questions;
create trigger trg_chatbot_unanswered_updated before update on public.chatbot_unanswered_questions
  for each row execute function public.set_updated_at();

-- ───────────── 3. Row Level Security ─────────────
alter table public.chatbot_knowledge            enable row level security;
alter table public.chatbot_unanswered_questions enable row level security;

-- Anonymous visitors: read-only on active chatbot_knowledge; NO access to unanswered logs.
revoke all on public.chatbot_knowledge from anon;
revoke all on public.chatbot_unanswered_questions from anon;
grant select on public.chatbot_knowledge to anon;

-- Authenticated & service_role privileges (matching 0008_role_grants.sql).
grant all privileges on public.chatbot_knowledge to service_role;
grant all privileges on public.chatbot_unanswered_questions to service_role;
grant select, insert, update, delete on public.chatbot_knowledge to authenticated;
grant select, insert, update, delete on public.chatbot_unanswered_questions to authenticated;

-- Public read policy for active knowledge entries.
drop policy if exists "chatbot_knowledge: public read active" on public.chatbot_knowledge;
create policy "chatbot_knowledge: public read active" on public.chatbot_knowledge
  for select to anon, authenticated using (is_active);

-- Staff operational policies (select, insert, update — delete remains admin-only).
drop policy if exists "chatbot_knowledge: staff select" on public.chatbot_knowledge;
create policy "chatbot_knowledge: staff select" on public.chatbot_knowledge
  for select to authenticated using ((select public.is_staff_or_admin()));

drop policy if exists "chatbot_knowledge: staff insert" on public.chatbot_knowledge;
create policy "chatbot_knowledge: staff insert" on public.chatbot_knowledge
  for insert to authenticated with check ((select public.is_staff_or_admin()));

drop policy if exists "chatbot_knowledge: staff update" on public.chatbot_knowledge;
create policy "chatbot_knowledge: staff update" on public.chatbot_knowledge
  for update to authenticated
  using ((select public.is_staff_or_admin()))
  with check ((select public.is_staff_or_admin()));

drop policy if exists "chatbot_unanswered: staff select" on public.chatbot_unanswered_questions;
create policy "chatbot_unanswered: staff select" on public.chatbot_unanswered_questions
  for select to authenticated using ((select public.is_staff_or_admin()));

drop policy if exists "chatbot_unanswered: staff insert" on public.chatbot_unanswered_questions;
create policy "chatbot_unanswered: staff insert" on public.chatbot_unanswered_questions
  for insert to authenticated with check ((select public.is_staff_or_admin()));

drop policy if exists "chatbot_unanswered: staff update" on public.chatbot_unanswered_questions;
create policy "chatbot_unanswered: staff update" on public.chatbot_unanswered_questions
  for update to authenticated
  using ((select public.is_staff_or_admin()))
  with check ((select public.is_staff_or_admin()));

-- Admin full access (includes delete).
drop policy if exists "chatbot_knowledge: admin all" on public.chatbot_knowledge;
create policy "chatbot_knowledge: admin all" on public.chatbot_knowledge
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "chatbot_unanswered: admin all" on public.chatbot_unanswered_questions;
create policy "chatbot_unanswered: admin all" on public.chatbot_unanswered_questions
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
