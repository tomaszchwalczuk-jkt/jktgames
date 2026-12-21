-- Additive two-player rooms for Stalowa Twierdza. No existing save or ranking schema is changed.
create schema if not exists jkt_tank_net;
revoke all on schema jkt_tank_net from public,anon,authenticated;
grant usage on schema jkt_tank_net to authenticated;
create table jkt_tank_net.rooms (
 id uuid primary key default gen_random_uuid(),
 code text not null unique check(code ~ '^[0-9A-F]{12}$'),
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 host_id uuid not null references auth.users(id) on delete cascade,
 guest_id uuid references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '6 hours',
 check(guest_id is null or guest_id <> host_id)
);
create index jkt_tank_net_host on jkt_tank_net.rooms(host_id,game_id);
create index jkt_tank_net_expiry on jkt_tank_net.rooms(expires_at);
create index jkt_tank_net_guest on jkt_tank_net.rooms(guest_id);
alter table jkt_tank_net.rooms enable row level security;
revoke all on jkt_tank_net.rooms from public,anon,authenticated;
-- Explicitly match the portal's catalog read policy even in a privileged helper.
create function jkt_tank_net.can_access(g uuid,u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select u is not null and u=auth.uid() and exists(select 1 from public.jkt_items i where i.id=g and i.kind='html'
 and (i.visibility='public' or exists(select 1 from public.jkt_members m where m.user_id=u)))
$$;
revoke all on function jkt_tank_net.can_access(uuid,uuid) from public,anon,authenticated;
create function jkt_tank_net.open_room(g uuid,invite text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r jkt_tank_net.rooms%rowtype;
begin
 if not jkt_tank_net.can_access(g,u) then raise exception 'No game access' using errcode='42501'; end if;
 if invite is null then
   -- Keep at most one live hosted room per user and title.
   perform pg_advisory_xact_lock(hashtextextended(u::text||g::text,0));
   delete from jkt_tank_net.rooms where expires_at<now();
   update jkt_tank_net.rooms set expires_at=now() where host_id=u and game_id=g and expires_at>now();
   insert into jkt_tank_net.rooms(code,game_id,host_id) values(upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),g,u) returning * into r;
 else
   if invite !~ '^[0-9A-F]{12}$' then raise exception 'Invalid invitation'; end if;
   select * into r from jkt_tank_net.rooms where code=invite and game_id=g and expires_at>now() for update;
   if not found or r.host_id=u or (r.guest_id is not null and r.guest_id<>u) then raise exception 'Room unavailable' using errcode='42501'; end if;
   update jkt_tank_net.rooms set guest_id=u where id=r.id returning * into r;
 end if;
 return jsonb_build_object('id',r.id,'code',r.code,'role',case when r.host_id=u then 'host' else 'guest' end);
end $$;
revoke all on function jkt_tank_net.open_room(uuid,text) from public,anon,authenticated;
grant execute on function jkt_tank_net.open_room(uuid,text) to authenticated;
create function public.jkt_tank_open_room(p_game_id uuid,p_code text default null)
returns jsonb language sql security invoker set search_path='' as $$select jkt_tank_net.open_room(p_game_id,p_code)$$;
revoke all on function public.jkt_tank_open_room(uuid,text) from public,anon,authenticated;
grant execute on function public.jkt_tank_open_room(uuid,text) to authenticated;

-- Private Realtime channels. A participant may read both directions, but write only their own.
-- Separate topics make the sender role enforceable instead of trusting a user-supplied label.
create function jkt_tank_net.channel_ok(topic text,writing boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(
  select 1 from jkt_tank_net.rooms r
  where r.id=case when topic ~ '^jkt-tank:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:(host|guest)$'
                  then split_part(topic,':',2)::uuid else null end
  and r.expires_at>now() and jkt_tank_net.can_access(r.game_id,auth.uid())
  and (case when writing then
      (split_part(topic,':',3)='host' and r.host_id=auth.uid()) or (split_part(topic,':',3)='guest' and r.guest_id=auth.uid())
     else auth.uid() in (r.host_id,r.guest_id) end))
$$;
revoke all on function jkt_tank_net.channel_ok(text,boolean) from public,anon,authenticated;
grant execute on function jkt_tank_net.channel_ok(text,boolean) to authenticated;
create policy jkt_tank_net_read on realtime.messages for select to authenticated
 using (extension='broadcast' and (select jkt_tank_net.channel_ok(realtime.topic(),false)));
create policy jkt_tank_net_write on realtime.messages for insert to authenticated
 with check (extension='broadcast' and (select jkt_tank_net.channel_ok(realtime.topic(),true)));

create function jkt_tank_net.close_room(g uuid,rid uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then return false; end if;
 update jkt_tank_net.rooms set expires_at=now() where id=rid and game_id=g and host_id=auth.uid() and expires_at>now();
 return found;
end $$;
revoke all on function jkt_tank_net.close_room(uuid,uuid) from public,anon,authenticated;
grant execute on function jkt_tank_net.close_room(uuid,uuid) to authenticated;
create function public.jkt_tank_close_room(p_game_id uuid,p_room_id uuid) returns boolean language sql security invoker set search_path='' as $$ select jkt_tank_net.close_room(p_game_id,p_room_id) $$;
revoke all on function public.jkt_tank_close_room(uuid,uuid) from public,anon,authenticated;
grant execute on function public.jkt_tank_close_room(uuid,uuid) to authenticated;

-- Guest obtains their own result without overwriting their personal co-op save.
create function jkt_tank_net.guest_in_room(g uuid,rid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from jkt_tank_net.rooms r where r.id=rid and r.game_id=g and r.guest_id=auth.uid()
 and r.expires_at>now() and jkt_tank_net.can_access(g,auth.uid()))
$$;
revoke all on function jkt_tank_net.guest_in_room(uuid,uuid) from public,anon,authenticated;
grant execute on function jkt_tank_net.guest_in_room(uuid,uuid) to authenticated;
create function public.jkt_tank_guest_result(p_game_id uuid,p_room_id uuid,p_run_id uuid,p_player_name text,
 p_score integer,p_wave integer,p_max_level integer,p_seconds integer,p_finished boolean)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare changed integer; stamp timestamptz:=now();
begin
 if not jkt_tank_net.guest_in_room(p_game_id,p_room_id) then raise exception 'Not a guest in this room' using errcode='42501'; end if;
 insert into public.jkt_tank_results as r(game_id,user_id,run_id,mode,player_name,score,wave,max_level,seconds,finished,updated_at)
 values(p_game_id,auth.uid(),p_run_id,2,coalesce(nullif(left(trim(p_player_name),48),''),'Gracz'),p_score,p_wave,p_max_level,p_seconds,p_finished,stamp)
 on conflict(game_id,user_id,run_id) do update set player_name=excluded.player_name,score=excluded.score,wave=excluded.wave,
 max_level=excluded.max_level,seconds=excluded.seconds,finished=excluded.finished,updated_at=stamp
 where not r.finished and r.mode=2 and excluded.seconds>=r.seconds and excluded.score>=r.score and excluded.wave>=r.wave;
 get diagnostics changed=row_count;
 return jsonb_build_object('saved',changed>0 or exists(select 1 from public.jkt_tank_results where game_id=p_game_id and user_id=auth.uid() and run_id=p_run_id and finished),'updated_at',stamp);
end $$;
revoke all on function public.jkt_tank_guest_result(uuid,uuid,uuid,text,integer,integer,integer,integer,boolean) from public,anon,authenticated;
grant execute on function public.jkt_tank_guest_result(uuid,uuid,uuid,text,integer,integer,integer,integer,boolean) to authenticated;
