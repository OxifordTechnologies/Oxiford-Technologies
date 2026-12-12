-- Storage: one public-read bucket for website images. Writes are admin-only.
-- 5 MB limit; SVG is excluded on purpose (SVG files can carry scripts).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880,
        array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "site-media: public read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'site-media');
create policy "site-media: admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and (select public.is_admin()));
create policy "site-media: admin update" on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and (select public.is_admin()))
  with check (bucket_id = 'site-media' and (select public.is_admin()));
create policy "site-media: admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and (select public.is_admin()));
