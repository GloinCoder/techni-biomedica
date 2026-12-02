-- =============================================================================
-- Techni Biomédica — Storage buckets + policies (techni-biomedica-web)
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'equipment-media',
    'equipment-media',
    true,
    52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
  ),
  (
    'technical-docs',
    'technical-docs',
    false,
    52428800,
    array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/zip']
  ),
  (
    'site-surveys',
    'site-surveys',
    false,
    52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- equipment-media: lectura pública; escritura solo admin
drop policy if exists "equipment_media_public_select" on storage.objects;
create policy "equipment_media_public_select"
on storage.objects
for select
to public
using (bucket_id = 'equipment-media');

drop policy if exists "equipment_media_admin_insert" on storage.objects;
create policy "equipment_media_admin_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'equipment-media' and public.is_admin());

drop policy if exists "equipment_media_admin_update" on storage.objects;
create policy "equipment_media_admin_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'equipment-media' and public.is_admin())
with check (bucket_id = 'equipment-media' and public.is_admin());

drop policy if exists "equipment_media_admin_delete" on storage.objects;
create policy "equipment_media_admin_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'equipment-media' and public.is_admin());

-- technical-docs: lectura autenticados; escritura admin
drop policy if exists "technical_docs_authenticated_select" on storage.objects;
create policy "technical_docs_authenticated_select"
on storage.objects
for select
to authenticated
using (bucket_id = 'technical-docs' and auth.role() = 'authenticated');

drop policy if exists "technical_docs_admin_insert" on storage.objects;
create policy "technical_docs_admin_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'technical-docs' and public.is_admin());

drop policy if exists "technical_docs_admin_update" on storage.objects;
create policy "technical_docs_admin_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'technical-docs' and public.is_admin())
with check (bucket_id = 'technical-docs' and public.is_admin());

drop policy if exists "technical_docs_admin_delete" on storage.objects;
create policy "technical_docs_admin_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'technical-docs' and public.is_admin());

-- site-surveys: todo exclusivo admin
drop policy if exists "site_surveys_admin_select" on storage.objects;
create policy "site_surveys_admin_select"
on storage.objects
for select
to authenticated
using (bucket_id = 'site-surveys' and public.is_admin());

drop policy if exists "site_surveys_admin_insert" on storage.objects;
create policy "site_surveys_admin_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'site-surveys' and public.is_admin());

drop policy if exists "site_surveys_admin_update" on storage.objects;
create policy "site_surveys_admin_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'site-surveys' and public.is_admin())
with check (bucket_id = 'site-surveys' and public.is_admin());

drop policy if exists "site_surveys_admin_delete" on storage.objects;
create policy "site_surveys_admin_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'site-surveys' and public.is_admin());
