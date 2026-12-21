-- Run ONCE in Supabase SQL Editor on a NEW dedicated project.
-- Project access is determined by the database allowlist (not by the menu).
create table public.jkt_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('member','admin')) default 'member',
  created_at timestamptz not null default now()
);
create table public.jkt_items (
  id uuid primary key,
  title_pl text not null check (length(title_pl) between 1 and 100),
  title_en text not null check (length(title_en) between 1 and 100),
  description_pl text not null check (length(description_pl) between 1 and 500),
  description_en text not null check (length(description_en) between 1 and 500),
  author text not null default '' check (length(author)<=80),
  kind text not null check (kind in ('html','apk','project')),
  visibility text not null default 'private' check (visibility in ('public','private')),
  file_path text not null unique check (split_part(file_path,'/',1)=id::text),
  file_name text not null,
  cover_path text unique check (cover_path is null or split_part(cover_path,'/',1)=id::text),
  created_at timestamptz not null default now()
);
alter table public.jkt_members enable row level security;
alter table public.jkt_items enable row level security;
revoke all on public.jkt_members from public, anon, authenticated;
revoke all on public.jkt_items from public, anon, authenticated;
grant select on public.jkt_members to authenticated;
grant select on public.jkt_items to anon, authenticated;
grant insert, update, delete on public.jkt_items to authenticated;
create policy jkt_self_membership on public.jkt_members for select to authenticated using (user_id=(select auth.uid()));
-- Members cannot assign roles. Bootstrap the first administrator in SQL Editor;
-- then run setup/admin-access.sql for guarded administrator account management.
-- Policies query only the caller's own membership; no SECURITY DEFINER functions.
create policy jkt_catalog_public_read on public.jkt_items for select to anon using (visibility='public');
create policy jkt_catalog_family_read on public.jkt_items for select to authenticated using (
  visibility='public' or exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()))
);
create policy jkt_catalog_admin_insert on public.jkt_items for insert to authenticated with check (
  exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
);
create policy jkt_catalog_admin_update on public.jkt_items for update to authenticated using (
  exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
) with check (
  exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
);
create policy jkt_catalog_admin_delete on public.jkt_items for delete to authenticated using (
  exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
);
-- Private bucket: any read must match an accessible catalog row.
-- No public bucket URLs. A public entry is accessible without a family session.
insert into storage.buckets(id,name,public,file_size_limit) values('jkt-files','jkt-files',false,52428800);
-- Guests may read only objects explicitly linked to public catalog rows.
create policy jkt_file_public_read on storage.objects for select to anon, authenticated using (
  bucket_id='jkt-files' and exists (
    select 1 from public.jkt_items i where i.visibility='public' and
    (i.file_path=storage.objects.name or i.cover_path=storage.objects.name)
  )
);
-- Private object access additionally requires an approved membership matching auth.uid().
-- Merely having a signed-in authenticated role is insufficient.
create policy jkt_file_family_read on storage.objects for select to authenticated using (
  bucket_id='jkt-files' and exists (
    select 1 from public.jkt_members m where m.user_id=(select auth.uid())
  ) and exists (
    select 1 from public.jkt_items i where i.visibility='private' and
    (i.file_path=storage.objects.name or i.cover_path=storage.objects.name)
  )
);
-- Only administrators can see unlinked uploads, upload new objects, or remove old ones.
create policy jkt_file_admin_read on storage.objects for select to authenticated using (
  bucket_id='jkt-files' and exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
);
create policy jkt_file_admin_insert on storage.objects for insert to authenticated with check (
  bucket_id='jkt-files' and exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
);
create policy jkt_file_admin_delete on storage.objects for delete to authenticated using (
  bucket_id='jkt-files' and exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
);
-- After signing in, grant family access only to verified Auth user UUIDs:
-- insert into public.jkt_members (user_id, role) values ('<UUID>', 'member');
-- Use role 'admin' only for the confirmed owner.
