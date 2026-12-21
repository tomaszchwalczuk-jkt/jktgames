create schema if not exists jkt_splat_private;
revoke all on schema jkt_splat_private from public, anon, authenticated;
grant usage on schema jkt_splat_private to authenticated;
create table jkt_splat_private.rooms(code text primary key check(code ~ '^[A-Z0-9]{7}$'),created timestamptz not null default now());
create table jkt_splat_private.players(room text not null references jkt_splat_private.rooms(code) on delete cascade,id text not null,user_id uuid not null references auth.users(id) on delete cascade,state jsonb not null,seen timestamptz not null default now(),primary key(room,id));
create table jkt_splat_private.events(id bigint generated always as identity primary key, room text not null references jkt_splat_private.rooms(code) on delete cascade,sender text not null,target text not null,data jsonb not null,created timestamptz not null default now());
create index splat_room_event on jkt_splat_private.events(room,id);
create index splat_player_user on jkt_splat_private.players(user_id);
create table jkt_splat_private.profiles(user_id uuid primary key references auth.users(id) on delete cascade,profile jsonb not null,updated timestamptz not null default now());
alter table jkt_splat_private.rooms enable row level security;
alter table jkt_splat_private.players enable row level security;
alter table jkt_splat_private.events enable row level security;
alter table jkt_splat_private.profiles enable row level security;
revoke all on all tables in schema jkt_splat_private from public,anon,authenticated;

create or replace function jkt_splat_private.api(action text,p jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); rid text:=upper(coalesce(p->>'room','')); pid text:=coalesce(p->>'id',''); st jsonb:=coalesce(p->'state','{}'::jsonb); e jsonb; target text; ev jsonb; curs bigint:=0; outcur bigint:=0; ps jsonb; evs jsonb; letters text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; 
begin
 if uid is null or not exists(select 1 from public.jkt_members where user_id=uid and role in ('member','admin')) then raise exception 'Brak dostępu do strefy rodzinnej' using errcode='42501';end if;
 if p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>70000 then raise exception 'Nieprawidłowe dane';end if;
 if action='profile_get' then
   return coalesce((select profile from jkt_splat_private.profiles where user_id=uid),'{}'::jsonb);
 elsif action='profile_save' then
   if jsonb_typeof(p->'profile')<>'object' or octet_length((p->'profile')::text)>4000 then raise exception 'Nieprawidłowy profil';end if;
   insert into jkt_splat_private.profiles(user_id,profile) values(uid,p->'profile') on conflict(user_id) do update set profile=excluded.profile,updated=now();
   return '{"ok":true}'::jsonb;
 end if;
 if pid !~ '^[A-Za-z0-9-]{12,64}$' then raise exception 'Nieprawidłowy gracz';end if;
 if jsonb_typeof(st)<>'object' or octet_length(st::text)>1500 then raise exception 'Nieprawidłowy stan';end if;
 if action='create' then
   loop
    select string_agg(substr(letters,1+floor(random()*length(letters))::integer,1),'') into rid from generate_series(1,7);
    insert into jkt_splat_private.rooms(code) values(rid) on conflict do nothing;
    if found then exit;end if;
   end loop;
   insert into jkt_splat_private.players(room,id,user_id,state) values(rid,pid,uid,st);
   return jsonb_build_object('room',rid,'cursor',0);
 end if;
 if rid !~ '^[A-Z0-9]{7}$' or not exists(select 1 from jkt_splat_private.rooms where code=rid) then raise exception 'Nie ma takiego pokoju';end if;
 if action='join' then
   perform 1 from jkt_splat_private.rooms where code=rid for update;
   if (select count(*) from jkt_splat_private.players where room=rid and seen>now()-interval '15 seconds')>=8 then raise exception 'Pokój jest pełny';end if;
   insert into jkt_splat_private.players(room,id,user_id,state) values(rid,pid,uid,st) on conflict do nothing;
   if not exists(select 1 from jkt_splat_private.players where room=rid and id=pid and user_id=uid) then raise exception 'Nieprawidłowy gracz';end if;
   select coalesce(max(id),0) into curs from jkt_splat_private.events where room=rid;
   return jsonb_build_object('room',rid,'cursor',curs);
 end if;
 if not exists(select 1 from jkt_splat_private.players where room=rid and id=pid and user_id=uid) then raise exception 'Dołącz ponownie do pokoju' using errcode='42501';end if;
 if action='leave' then delete from jkt_splat_private.players where room=rid and id=pid and user_id=uid;return '{"ok":true}'::jsonb;end if;
 if action<>'sync' then raise exception 'Nieznana operacja';end if;
 update jkt_splat_private.players set state=st,seen=now() where room=rid and id=pid and user_id=uid;
 if coalesce(p->>'cursor','0') ~ '^[0-9]{1,16}$' then curs:=coalesce(p->>'cursor','0')::bigint;end if;
 if jsonb_typeof(p->'events')='array' then
 for e in select value from jsonb_array_elements(p->'events') limit 16 loop
   if jsonb_typeof(e)<>'object' or octet_length(e::text)>35000 or coalesce(e->>'type','') not in ('hit','shot','signal','kill') then continue;end if;
   target:=coalesce(e->>'target','*');
   if target='*' and e->>'type'<>'shot' then continue;end if;
   if target<>'*' and not exists(select 1 from jkt_splat_private.players where room=rid and id=target and seen>now()-interval '15 seconds') then continue;end if;
   if e->>'type'='hit' then 
    if coalesce(e->>'damage','') !~ '^[0-9]{1,2}$' then continue;end if;
    if (e->>'damage')::int not between 1 and 55 then continue;end if;
   end if;
   insert into jkt_splat_private.events(room,sender,target,data) values(rid,pid,target,e-'id'-'sender');
 end loop;
 end if;
 select coalesce(jsonb_agg(state||jsonb_build_object('id',id)),'[]'::jsonb) into ps from jkt_splat_private.players where room=rid and id<>pid and seen>now()-interval '15 seconds';
 select coalesce(jsonb_agg(data||jsonb_build_object('id',id,'sender',sender) order by id),'[]'::jsonb),coalesce(max(id),curs) into evs,outcur from (select id,sender,data from jkt_splat_private.events where room=rid and id>curs and sender<>pid and jkt_splat_private.events.target in (pid,'*') order by id limit 100) q;
 if random()<.02 then
  delete from jkt_splat_private.events where created<now()-interval '2 minutes';
  delete from jkt_splat_private.players where seen<now()-interval '1 hour';
  delete from jkt_splat_private.rooms r where r.created<now()-interval '1 day' and not exists(select 1 from jkt_splat_private.players m where m.room=r.code);
 end if;
 return jsonb_build_object('players',ps,'events',evs,'cursor',outcur);
end $$;
revoke all on function jkt_splat_private.api(text,jsonb) from public,anon,authenticated;
grant execute on function jkt_splat_private.api(text,jsonb) to authenticated;
create or replace function public.jkt_splat_api(p_action text,p_payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$select jkt_splat_private.api(p_action,p_payload)$$;
revoke all on function public.jkt_splat_api(text,jsonb) from public,anon,authenticated;
grant execute on function public.jkt_splat_api(text,jsonb) to authenticated;