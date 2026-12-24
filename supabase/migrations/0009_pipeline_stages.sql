-- Oxiford Technologies — 7-Stage Pipeline Status Upgrade (Non-destructive)
-- Run AFTER 0008_role_grants.sql.
-- Migrates customers and client_projects to the 7 main business stages + 4 inactive statuses.

-- 1. Drop existing status CHECK constraints safely
do $$
declare
  c record;
begin
  for c in
    select conname, conrelid::regclass as tbl
    from pg_constraint
    where conrelid in ('public.customers'::regclass, 'public.client_projects'::regclass)
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%status%'
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end $$;

-- 2. Migrate any existing legacy customer statuses to the new stages
update public.customers
set status = case status
  when 'Lead' then 'New Enquiry'
  when 'Active' then 'Development'
  when 'Inactive' then 'On Hold'
  else status
end
where status in ('Lead', 'Active', 'Inactive');

-- 3. Migrate any existing legacy client_projects statuses to the new stages
update public.client_projects
set status = case status
  when 'Planning' then 'Requirements & Discussion'
  when 'In Progress' then 'Development'
  when 'Review' then 'Model / Prototype'
  when 'Completed' then 'Deployment & Delivery'
  else status
end
where status in ('Planning', 'In Progress', 'Review', 'Completed');

-- 4. Add updated CHECK constraints & defaults
alter table public.customers
  alter column status set default 'New Enquiry',
  add constraint customers_status_check check (status in (
    'New Enquiry',
    'Requirements & Discussion',
    'Model / Prototype',
    'Quotation & Approval',
    'Development',
    'Deployment & Delivery',
    'Maintenance & Support',
    'On Hold',
    'Rejected',
    'Cancelled',
    'Archived'
  ));

alter table public.client_projects
  alter column status set default 'New Enquiry',
  add constraint client_projects_status_check check (status in (
    'New Enquiry',
    'Requirements & Discussion',
    'Model / Prototype',
    'Quotation & Approval',
    'Development',
    'Deployment & Delivery',
    'Maintenance & Support',
    'On Hold',
    'Rejected',
    'Cancelled',
    'Archived'
  ));
