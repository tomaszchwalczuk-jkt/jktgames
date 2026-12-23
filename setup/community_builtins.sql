-- A built-in game can be visible even before it is imported into jkt_items.
-- Keep foreign-key integrity via a private room registry, synchronized with the catalog.
create table jkt_community.rooms (
 game_id uuid primary key
);
alter table jkt_community.rooms enable row level security;
revoke all on jkt_community.rooms from public,anon,authenticated;
insert into jkt_community.rooms select id from public.jkt_items on conflict do nothing;
insert into jkt_community.rooms values ('d0113f3f-4920-499b-bfaa-a31913a44560') on conflict do nothing;
alter table jkt_community.likes drop constraint likes_game_id_fkey,
 add constraint likes_game_id_fkey foreign key(game_id) references jkt_community.rooms(game_id) on delete cascade;
alter table jkt_community.chat_messages drop constraint chat_messages_game_id_fkey,
 add constraint chat_messages_game_id_fkey foreign key(game_id) references jkt_community.rooms(game_id) on delete cascade;
create or replace function jkt_community.sync_room()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='DELETE' then
  delete from jkt_community.rooms where game_id=old.id;
  return old;
 end if;
 insert into jkt_community.rooms values(new.id) on conflict do nothing;
 return new;
end $$;
revoke execute on function jkt_community.sync_room() from public,anon,authenticated;
create trigger jkt_community_sync_room after insert or delete on public.jkt_items for each row execute function jkt_community.sync_room();
create or replace function jkt_community.can_access(p_game uuid)
returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from public.jkt_items i where i.id=p_game and
 (i.visibility='public' or exists(select 1 from public.jkt_members m where m.user_id=auth.uid() and m.role in ('member','admin'))))
 or (p_game='d0113f3f-4920-499b-bfaa-a31913a44560'::uuid
 and not exists(select 1 from public.jkt_items i where i.id=p_game)
 and not exists(select 1 from public.jkt_catalog_imports x where x.item_id=p_game))
$$;

create or replace function jkt_community.api(p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); gid uuid; msg text; result jsonb;
begin
 if p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>4000 then raise exception 'Invalid request'; end if;
 if p_action='likes' then
  return coalesce((select jsonb_agg(jsonb_build_object('game_id',i.game_id,'count',coalesce(l.n,0),'liked',coalesce(l.mine,false)))
   from jkt_community.rooms i left join lateral (select count(*) n,bool_or(x.user_id=uid) mine from jkt_community.likes x where x.game_id=i.game_id) l on true
   where jkt_community.can_access(i.game_id)),'[]'::jsonb);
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

