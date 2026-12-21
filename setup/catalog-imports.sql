-- Apply once after setup/admin-access.sql. Keep public, immutable import markers.
-- They contain only already-public built-in IDs, not private metadata.
create table public.jkt_catalog_imports (
  item_id uuid primary key check (item_id in ('763b65ed-e0a1-4ef1-8934-5c388980f715'::uuid,'d0113f3f-4920-499b-bfaa-a31913a44560'::uuid))
);
alter table public.jkt_catalog_imports enable row level security;
revoke all on public.jkt_catalog_imports from public, anon, authenticated;
grant select on public.jkt_catalog_imports to anon, authenticated;
grant insert on public.jkt_catalog_imports to authenticated;
create policy jkt_catalog_imports_read on public.jkt_catalog_imports
  for select to anon, authenticated using (true);
create policy jkt_catalog_imports_admin_insert on public.jkt_catalog_imports
  for insert to authenticated with check (
    exists (select 1 from public.jkt_members m where m.user_id=(select auth.uid()) and m.role='admin')
  );

-- Mark import atomically in the transaction creating the game. A duplicate
-- marker rejects stale imports, including after deletion or a visibility change.
create function jkt_private.mark_catalog_import()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.id in ('763b65ed-e0a1-4ef1-8934-5c388980f715'::uuid,'d0113f3f-4920-499b-bfaa-a31913a44560'::uuid) then
    insert into public.jkt_catalog_imports(item_id) values (new.id);
  end if;
  return new;
end;
$$;
revoke all on function jkt_private.mark_catalog_import() from public, anon, authenticated;
grant execute on function jkt_private.mark_catalog_import() to authenticated;
create trigger jkt_catalog_mark_import before insert on public.jkt_items
  for each row execute function jkt_private.mark_catalog_import();

notify pgrst, 'reload schema';
