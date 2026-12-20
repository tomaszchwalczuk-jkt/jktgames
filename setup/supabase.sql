-- Run ONCE in Supabase SQL Editor on a NEW dedicated project.
-- Project access is determined by the database allowlist (not by the menu).
begin;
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
revoke all on public.jkt_members from anon, authenticated;
revoke all on public.jkt_items from anon, authenticated;
grant select on public.jkt_members to authenticated;
grant select on public.jkt_items to anon, authenticated;
grant insert, update, delete on public.jkt_items to authenticated;
create policy jkt_self_membership on public.jkt_members for select to authenticated using (user_id=(select auth.uid()));
-- Members cannot assign roles; administrator assigns them in SQL Editor.
create function public.jkt_is_member() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.jkt_members where user_id=(select auth.uid()));
$$;
create function public.jkt_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.jkt_members where user_id=(select auth.uid()) and role='admin');
$$;
revoke all on function public.jkt_is_member() from public;
revoke all on function public.jkt_is_admin() from public;
grant execute on function public.jkt_is_member() to anon,authenticated;
grant execute on function public.jkt_is_admin() to anon,authenticated;
create policy jkt_catalog_read on public.jkt_items for select to anon,authenticated using (visibility='public' or (select public.jkt_is_member()));
create policy jkt_catalog_admin_insert on public.jkt_items for insert to authenticated with check ((select public.jkt_is_admin()));
create policy jkt_catalog_admin_update on public.jkt_items for update to authenticated using ((select public.jkt_is_admin())) with check ((select public.jkt_is_admin()));
create policy jkt_catalog_admin_delete on public.jkt_items for delete to authenticated using ((select public.jkt_is_admin()));
-- All objects stay in one PRIVATE bucket, even if the entry is publicly listed.
-- A guest may download ONLY a file whose linked row is public. Unlinked uploads
-- are visible only to admins. Changing visibility also changes download access.
insert into storage.buckets(id,name,public,file_size_limit) values('jkt-files','jkt-files',false,52428800);
create policy jkt_file_read on storage.objects for select to anon,authenticated using (
 bucket_id='jkt-files' and ((select public.jkt_is_admin()) or exists(
 select 1 from public.jkt_items i where (i.file_path=storage.objects.name or i.cover_path=storage.objects.name)
 and (i.visibility='public' or (select public.jkt_is_member()))))
);
create policy jkt_file_admin_insert on storage.objects for insert to authenticated with check (bucket_id='jkt-files' and (select public.jkt_is_admin()));
create policy jkt_file_admin_delete on storage.objects for delete to authenticated using (bucket_id='jkt-files' and (select public.jkt_is_admin()));
commit;
-- After a family member signs in once, find their UUID in Authentication > Users.
-- Grant access in SQL Editor (replace the dummy UUID with the actual user ID):
-- insert into public.jkt_members(user_id,role) values ('00000000-0000-0000-0000-000000000000','admin');
-- Change admin to member for family members who should only play/download.
-- Remove access: delete from public.jkt_members where user_id='actual UUID';
