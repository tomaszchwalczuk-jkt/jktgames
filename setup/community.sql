-- Community features and new game rankings, without exposing personal saves.
create schema if not exists jkt_community;
revoke all on schema jkt_community from public;
grant usage on schema jkt_community to anon, authenticated;
create table if not exists jkt_community.likes (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 primary key(game_id,user_id)
);
create table if not exists jkt_community.chat_messages (
 id uuid primary key default gen_random_uuid(),
 game_id uuid references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 player_name text not null,
 body text not null check(char_length(body) between 1 and 500),
 created_at timestamptz not null default now()
);
create index if not exists chat_room_time on jkt_community.chat_messages(game_id,created_at desc);
create index if not exists chat_author_time on jkt_community.chat_messages(user_id,created_at desc);
create index if not exists chat_expiry on jkt_community.chat_messages(created_at);
create table if not exists jkt_community.slime_levels (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 score bigint not null check(score between 1 and 1000000),
 updated_at timestamptz not null default now(),
 primary key(game_id,user_id)
);
create table if not exists jkt_community.splat_wins (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 match_id uuid not null,
 created_at timestamptz not null default now(),
 primary key(game_id,user_id,match_id)
);
alter table jkt_community.likes enable row level security;
alter table jkt_community.chat_messages enable row level security;
alter table jkt_community.slime_levels enable row level security;
alter table jkt_community.splat_wins enable row level security;
revoke all on all tables in schema jkt_community from public,anon,authenticated;

create or replace function jkt_community.can_access(p_game uuid)
returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from public.jkt_items i where i.id=p_game and
 (i.visibility='public' or exists(select 1 from public.jkt_members m where m.user_id=auth.uid() and m.role in ('member','admin'))))
$$;
create or replace function jkt_community.player_label(p_user uuid)
returns text language sql stable set search_path='' as $$
 select coalesce(nullif(left(split_part(regexp_replace(coalesce(u.raw_user_meta_data->>'given_name',u.raw_user_meta_data->>'name',u.raw_user_meta_data->>'full_name',''),'[[:cntrl:]@]','','g'),' ',1),24),''),'Gracz')||' #'||left(p_user::text,6)
 from auth.users u where u.id=p_user
$$;

create or replace function jkt_community.api(p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); gid uuid; msg text; result jsonb;
begin
 if p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>4000 then raise exception 'Invalid request'; end if;
 if p_action='likes' then
  return coalesce((select jsonb_agg(jsonb_build_object('game_id',i.id,'count',coalesce(l.n,0),'liked',coalesce(l.mine,false)))
   from public.jkt_items i left join lateral (select count(*) n,bool_or(x.user_id=uid) mine from jkt_community.likes x where x.game_id=i.id) l on true
   where jkt_community.can_access(i.id)),'[]'::jsonb);
 end if;
 if uid is null then raise exception 'Sign in required' using errcode='42501'; end if;
 gid:=nullif(p_payload->>'game_id','')::uuid;
 if gid is not null and not jkt_community.can_access(gid) then raise exception 'Access denied' using errcode='42501'; end if;
 if p_action='like_set' then
  if gid is null or jsonb_typeof(p_payload->'liked') is distinct from 'boolean' then raise exception 'Invalid like'; end if;
  if (p_payload->>'liked')::boolean then
   insert into jkt_community.likes(game_id,user_id) values(gid,uid) on conflict do nothing;
  else delete from jkt_community.likes where game_id=gid and user_id=uid;
  end if;
  return jkt_community.api('likes','{}'::jsonb);
 elsif p_action='chat_send' then
  msg:=btrim(p_payload->>'body');
  if msg is null or char_length(msg) not between 1 and 500 then raise exception 'Invalid message'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,12675));
  if exists(select 1 from jkt_community.chat_messages where user_id=uid and created_at>now()-interval '2 seconds')
    or (select count(*) from jkt_community.chat_messages where user_id=uid and created_at>now()-interval '10 minutes')>=60
  then raise exception 'Rate limit'; end if;
  insert into jkt_community.chat_messages(game_id,user_id,player_name,body)
  values(gid,uid,jkt_community.player_label(uid),msg);
  return jsonb_build_object('ok',true);
 elsif p_action='chat_list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'player_name',q.player_name,'body',q.body,'created_at',q.created_at,'is_me',q.user_id=uid) order by q.created_at,q.id),'[]'::jsonb) into result
  from (select * from jkt_community.chat_messages where game_id is not distinct from gid and created_at>now()-interval '24 hours' order by created_at desc,id desc limit 100) q;
  return result;
 elsif p_action='splat_win' then
  if gid is distinct from '66a8f4cb-a680-4671-a33c-3af81a5c9b76'::uuid then raise exception 'Invalid game'; end if;
  insert into jkt_community.splat_wins(game_id,user_id,match_id) values(gid,uid,(p_payload->>'match_id')::uuid) on conflict do nothing;
  return jsonb_build_object('ok',true);
 end if;
 raise exception 'Unknown action';
end $$;

-- Only the validating entry point is callable by portal users. It lives in a non-exposed schema.
revoke execute on all functions in schema jkt_community from public,anon,authenticated;
grant execute on function jkt_community.api(text,jsonb) to anon,authenticated;
create or replace function public.jkt_community_api(p_action text,p_payload jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select jkt_community.api(p_action,p_payload)
$$;
revoke all on function public.jkt_community_api(text,jsonb) from public;
grant execute on function public.jkt_community_api(text,jsonb) to anon,authenticated;

-- Exactly the in-game level formula, bounded for malformed input.
create or replace function jkt_community.counter(p_value jsonb)
returns numeric language sql immutable set search_path='' as $$
 select case when jsonb_typeof(p_value)='number' and p_value::text ~ '^[0-9]{1,12}$' then p_value::text::numeric else 0 end
$$;
create or replace function jkt_community.slime_level(s jsonb)
returns bigint language sql immutable set search_path='' as $$
 select least(1000000,floor(sqrt((jkt_community.counter(s->'prod')+3*jkt_community.counter(s->'merges')+25*jkt_community.counter(s->'best')+5*case when jsonb_typeof(s->'disc')='array' then jsonb_array_length(s->'disc') else 0 end)/4))+1)::bigint
$$;
create or replace function jkt_community.save_slime_level()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.game_id='efde5e90-2b3c-4da7-a664-d69347b29fd5'::uuid then
  insert into jkt_community.slime_levels(game_id,user_id,score) values(new.game_id,new.user_id,jkt_community.slime_level(new.state))
  on conflict(game_id,user_id) do update set score=greatest(jkt_community.slime_levels.score,excluded.score),updated_at=now()
  where jkt_community.slime_levels.score<excluded.score;
 end if;
 return new;
end $$;
drop trigger if exists jkt_community_slime_level on public.jkt_slime_saves;
create trigger jkt_community_slime_level after insert or update of state on public.jkt_slime_saves
for each row execute function jkt_community.save_slime_level();
insert into jkt_community.slime_levels(game_id,user_id,score)
select game_id,user_id,jkt_community.slime_level(state) from public.jkt_slime_saves
where game_id='efde5e90-2b3c-4da7-a664-d69347b29fd5'::uuid
on conflict(game_id,user_id) do update set score=greatest(jkt_community.slime_levels.score,excluded.score);

create or replace function jkt_community.arcade_top()
returns table(game_id uuid,place integer,player_name text,score bigint,is_me boolean)
language sql stable security definer set search_path='' as $$
 with totals as (
  select l.game_id,l.user_id,l.score,l.updated_at from jkt_community.slime_levels l
  union all
  select w.game_id,w.user_id,count(*)::bigint,max(w.created_at) from jkt_community.splat_wins w group by w.game_id,w.user_id
 ), ranked as (
  select t.*,row_number() over(partition by t.game_id order by t.score desc,t.updated_at,t.user_id) as pos
  from totals t where auth.uid() is not null and jkt_community.can_access(t.game_id)
 )
 select r.game_id,r.pos::integer,jkt_community.player_label(r.user_id),r.score,r.user_id=auth.uid() from ranked r where r.pos<=3
$$;
revoke execute on all functions in schema jkt_community from public,anon,authenticated;
grant execute on function jkt_community.api(text,jsonb) to anon,authenticated;
grant execute on function jkt_community.arcade_top() to authenticated;

-- Preserve all existing leaderboard games.
create or replace function public.jkt_home_leaderboard()
returns table(game_id uuid,place integer,player_name text,score bigint,is_me boolean)
language sql stable set search_path='' as $$
 with runs as (
   select r.game_id,r.user_id,r.player_name,r.score::bigint as score,r.wave::bigint as tie_one,r.max_level::bigint as tie_two,r.seconds,r.updated_at,r.run_id from public.jkt_tank_results r
   union all select r.game_id,r.user_id,r.player_name,r.score,r.peak_power,r.eaten::bigint,r.seconds,r.updated_at,r.run_id from public.jkt_ocean_results r
   union all select r.game_id,r.user_id,r.player_name,r.score,r.waves::bigint,r.kills::bigint,r.seconds,r.updated_at,r.run_id from public.jkt_forest_results r
 ),best as (
   select distinct on (r.game_id,r.user_id) r.game_id,r.user_id,r.player_name,r.score,r.tie_one,r.tie_two,r.seconds,r.updated_at
   from runs r join public.jkt_items i on i.id=r.game_id and i.kind='html'
   where (select auth.uid()) is not null
   order by r.game_id,r.user_id,r.score desc,r.tie_one desc,r.tie_two desc,r.seconds asc,r.updated_at asc,r.run_id
 ),ranked as (
   select b.*,row_number() over(partition by b.game_id order by b.score desc,b.tie_one desc,b.tie_two desc,b.seconds asc,b.updated_at asc,b.user_id) as position from best b
 )
 select r.game_id,r.position::integer,r.player_name,r.score,r.user_id=(select auth.uid()) from ranked r where r.position<=3
 union all select a.game_id,a.place,a.player_name,a.score,a.is_me from jkt_community.arcade_top() a
 order by 1,2
$$;
revoke all on function public.jkt_home_leaderboard() from public,anon;
grant execute on function public.jkt_home_leaderboard() to authenticated;

create extension if not exists pg_cron;
select cron.schedule('jkt-chat-retention','* * * * *',$$delete from jkt_community.chat_messages where created_at<=now()-interval '24 hours'$$);
