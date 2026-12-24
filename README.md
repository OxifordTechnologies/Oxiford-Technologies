# Oxiford Technologies — Website & Admin Dashboard

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Supabase PostgreSQL.
**Status:** Public website and complete `/admin` dashboard implemented (with safe fallbacks when Supabase env vars are not set).

## 1. Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm test           # Unit tests
npm run build      # Production build
```
Requires Node 20.9+.

**Works with or without Supabase.** Without `.env.local`, the public website serves built-in fallback content and portfolio projects. Once Supabase is configured, both the public site and `/admin` dashboard run directly against PostgreSQL.

## 2. Database setup & migrations (non-destructive)
1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (**server-only**, never prefix with `NEXT_PUBLIC_`)
   - `IP_HASH_SALT` (random 16+ char string)
   - `NEXT_PUBLIC_SITE_URL` (`https://www.oxifordtechnologies.in` in production)
3. Open **Supabase → SQL Editor** and run migrations **in order**:
   1. `supabase/migrations/0001_core_schema.sql`
   2. `supabase/migrations/0002_rls_policies.sql`
   3. `supabase/migrations/0003_storage.sql`
   4. `supabase/migrations/0004_project_links.sql`
   5. `supabase/migrations/0005_mobile_app_service.sql`
   6. `supabase/migrations/0006_admin_dashboard_schema.sql`
   7. `supabase/migrations/0007_admin_dashboard_rls_and_storage.sql`
   8. `supabase/migrations/0008_role_grants.sql`
   9. `supabase/migrations/0009_pipeline_stages.sql`
   10. `supabase/seed.sql` (idempotent; safe to re-run)

This creates two Storage buckets:
- `site-media` — public read, staff/admin upload, admin delete (5 MB max; JPEG/PNG/WebP/AVIF).
- `private-documents` — **private**, staff/admin access via short-lived signed URLs, admin delete (15 MB max; images, PDF, Office docs, TXT, CSV, ZIP).

## 3. Create the first admin account
1. Supabase Dashboard → **Authentication → Providers → Email**: disable "Allow new users to sign up".
2. Supabase Dashboard → **Authentication → Users → Add user**: add `oxifordtechnologies@gmail.com` with a strong password and tick **Auto Confirm User**.
3. Run `supabase/bootstrap_admin.sql` in the SQL Editor to grant `role = 'admin'`.
4. Visit `/admin/login` and sign in. From **Settings → Users & Roles**, admins can create or promote additional `staff` and `admin` accounts.

## 4. Security model
- **Next.js 16 Proxy (`src/proxy.ts`)** refreshes Supabase SSR sessions, blocks unauthenticated access to `/admin/*`, and sets `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store`.
- **Server-side Auth (`src/lib/auth/require-admin.ts`)** verifies every request with `supabase.auth.getUser()` and checks `public.profiles` (`role in ('admin','staff')` and `is_active = true`).
- **Row Level Security (RLS)** enforces the same rules in PostgreSQL. Non-admins cannot escalate their own role or active status (`trg_profiles_prevent_escalation`).
- **Service role** is strictly server-only (`import "server-only"`) and used only for validated public contact submissions, privacy-hashed analytics tracking, and admin-only user creation.

## 5. Optional email notifications
Enquiries are always stored in Supabase first and trigger an in-app notification. To also receive email alerts via Resend, configure in Vercel / `.env.local`:
```bash
EMAIL_PROVIDER=resend
NOTIFY_EMAIL=oxifordtechnologies@gmail.com
RESEND_API_KEY=re_...
RESEND_FROM=no-reply@oxifordtechnologies.in
```

## 6. Deploy to Vercel
1. Push to GitHub and import into Vercel.
2. Add all variables from `.env.example` in **Project → Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_SITE_URL` to `https://www.oxifordtechnologies.in` (no trailing slash).
4. In Supabase **Authentication → URL Configuration**, add `https://www.oxifordtechnologies.in/api/auth/callback` to **Redirect URLs** so password reset emails work in production.
5. Deploy!
