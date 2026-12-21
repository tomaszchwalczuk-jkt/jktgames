-- Apply once after setup/supabase.sql. Existing memberships remain unchanged.
-- Add authenticated administrator-only access management. Private privileged
-- functions are not exposed through the Data API; the public RPC wrappers
-- run as the calling role and delegate to guarded internal operations.
create schema jkt_private;
revoke all on schema jkt_private from public, anon, authenticated;
grant usage on schema jkt_private to authenticated;

create function jkt_private.admin_accounts()
returns table (user_id uuid, email text, access_role text, last_sign_in_at timestamptz, is_self boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or not exists (
    select 1 from public.jkt_members m where m.user_id=actor and m.role='admin'
  ) then
    raise exception 'Administrator access required' using errcode='42501';
  end if;
  return query
    select u.id, u.email::text, coalesce(m.role,'none'), u.last_sign_in_at, u.id=actor
    from auth.users u
    left join public.jkt_members m on m.user_id=u.id
    where u.email is not null and u.email_confirmed_at is not null
      and u.last_sign_in_at is not null
      and exists (select 1 from auth.identities i where i.user_id=u.id and i.provider='google')
    order by case coalesce(m.role,'none') when 'admin' then 0 when 'member' then 1 else 2 end,
      lower(u.email);
end;
$$;
revoke all on function jkt_private.admin_accounts() from public, anon, authenticated;
grant execute on function jkt_private.admin_accounts() to authenticated;

create function jkt_private.admin_set_access(p_user_id uuid, p_role text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  -- Serializes role changes so simultaneous administrators cannot lock each
  -- other out. Recheck the actor's current role AFTER acquiring the lock.
  perform pg_catalog.pg_advisory_xact_lock(1743012901, 20261221);
  if actor is null or not exists (
    select 1 from public.jkt_members m where m.user_id=actor and m.role='admin'
  ) then
    raise exception 'Administrator access required' using errcode='42501';
  end if;
  if p_user_id is null or p_role is null or p_role not in ('admin','member','none') then
    raise exception 'Invalid account or access role' using errcode='22023';
  end if;
  if p_user_id=actor then
    raise exception 'Cannot change your own access' using errcode='22023';
  end if;
  if not exists (
    select 1 from auth.users u
    where u.id=p_user_id and u.email is not null
      and u.email_confirmed_at is not null and u.last_sign_in_at is not null
      and exists (select 1 from auth.identities i where i.user_id=u.id and i.provider='google')
  ) then
    raise exception 'Account has not signed in with verified Google identity' using errcode='22023';
  end if;
  if p_role='none' then
    delete from public.jkt_members m where m.user_id=p_user_id;
  else
    insert into public.jkt_members(user_id,role) values(p_user_id,p_role)
    on conflict (user_id) do update set role=excluded.role;
  end if;
  return p_role;
end;
$$;
revoke all on function jkt_private.admin_set_access(uuid,text) from public, anon, authenticated;
grant execute on function jkt_private.admin_set_access(uuid,text) to authenticated;

create function public.jkt_admin_accounts()
returns table (user_id uuid, email text, access_role text, last_sign_in_at timestamptz, is_self boolean)
language sql
security invoker
set search_path = ''
as $$ select * from jkt_private.admin_accounts(); $$;
revoke all on function public.jkt_admin_accounts() from public, anon, authenticated;
grant execute on function public.jkt_admin_accounts() to authenticated;

create function public.jkt_admin_set_access(p_user_id uuid, p_role text)
returns text
language sql
security invoker
set search_path = ''
as $$ select jkt_private.admin_set_access(p_user_id,p_role); $$;
revoke all on function public.jkt_admin_set_access(uuid,text) from public, anon, authenticated;
grant execute on function public.jkt_admin_set_access(uuid,text) to authenticated;

-- Existing jkt_members RLS remains self-read-only and direct writes remain
-- revoked. No additional auth user columns or credentials are exposed.
notify pgrst, 'reload schema';
