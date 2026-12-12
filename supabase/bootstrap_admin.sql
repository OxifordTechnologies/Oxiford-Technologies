-- Run ONCE in the Supabase SQL Editor after you create the user.
-- 1) Dashboard → Authentication → Users → Add user → oxifordtechnologies@gmail.com + a strong password
--    (tick "Auto Confirm User").
-- 2) Then run this to authorise that account as admin:
update public.profiles
   set role = 'admin', is_active = true, full_name = coalesce(nullif(full_name, ''), 'Anwarsha N S')
 where email = 'oxifordtechnologies@gmail.com';

-- Verify (should return exactly one row with role = admin):
select id, email, role, is_active from public.profiles where role = 'admin';
