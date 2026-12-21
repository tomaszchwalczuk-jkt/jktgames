-- JKT Games / Stalowa Twierdza. Additive migration; existing catalog and Auth unchanged.
-- Save slots are private, scores are visible to signed-in users who can access that catalog item.
create table public.jkt_tank_saves (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 mode smallint not null check(mode in (1,2)),
 run_id uuid not null,
 state jsonb not null check(jsonb_typeof(state)='object' and pg_column_size(state)<=200000),
 updated_at timestamptz not null default now(),
 primary key(game_id,user_id,mode),
 check(state->>'version'='1' and state->>'runId'=run_id::text and state->>'mode'=mode::text)
);
create table public.jkt_tank_results (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 run_id uuid not null,
 mode smallint not null check(mode in (1,2)),
 player_name text not null check(char_length(player_name) between 1 and 48),
 score integer not null check(score between 0 and 3600000),
 wave integer not null check(wave between 1 and 100000),
 max_level integer not null check(max_level between 1 and 100000),
 seconds integer not null check(seconds between 0 and 100000000),
 finished boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(game_id,user_id,run_id)
);
create index jkt_tank_saves_user_idx on public.jkt_tank_saves(user_id);
create index jkt_tank_results_user_idx on public.jkt_tank_results(user_id);
create index jkt_tank_results_rank_idx on public.jkt_tank_results(game_id,mode,user_id,score desc,wave desc,max_level desc,seconds);
alter table public.jkt_tank_saves enable row level security;
alter table public.jkt_tank_results enable row level security;
revoke all on public.jkt_tank_saves,public.jkt_tank_results from public,anon,authenticated;
grant select,insert,update,delete on public.jkt_tank_saves to authenticated;
grant select,insert,update on public.jkt_tank_results to authenticated;
create policy tank_save_select on public.jkt_tank_saves for select to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy tank_save_insert on public.jkt_tank_saves for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy tank_save_update on public.jkt_tank_saves for update to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
) with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy tank_save_delete on public.jkt_tank_saves for delete to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy tank_result_select on public.jkt_tank_results for select to authenticated using (
 (select auth.uid()) is not null and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy tank_result_insert on public.jkt_tank_results for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy tank_result_update on public.jkt_tank_results for update to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
) with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
-- A checkpoint and result are committed in the same transaction. No privileged function.
create function public.jkt_tank_checkpoint(
 p_game_id uuid, p_run_id uuid, p_mode smallint, p_player_name text,
 p_score integer, p_wave integer,p_max_level integer,p_seconds integer,
 p_finished boolean,p_state jsonb
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); stamp timestamptz:=now(); changed integer; existing_stamp timestamptz;
begin
 if uid is null then raise exception 'Login required' using errcode='42501'; end if;
 if not exists(select 1 from public.jkt_items i where i.id=p_game_id and i.kind='html') then
   raise exception 'Game not accessible' using errcode='42501';
 end if;
 if p_finished is null or p_mode not in (1,2) then raise exception 'Invalid mode'; end if;
 if not p_finished and (p_state is null or pg_column_size(p_state)>200000 or
    p_state->>'version' is distinct from '1' or p_state->>'runId' is distinct from p_run_id::text or
    p_state->>'mode' is distinct from p_mode::text or p_state->>'wave' is distinct from p_wave::text or
    p_state->>'score' is distinct from p_score::text) then raise exception 'Invalid checkpoint'; end if;
 insert into public.jkt_tank_results as r(game_id,user_id,run_id,mode,player_name,score,wave,max_level,seconds,finished,updated_at)
 values(p_game_id,uid,p_run_id,p_mode,coalesce(nullif(left(trim(p_player_name),48),''),'Gracz'),p_score,p_wave,p_max_level,p_seconds,p_finished,stamp)
 on conflict(game_id,user_id,run_id) do update set
 player_name=excluded.player_name,score=excluded.score,wave=excluded.wave,max_level=excluded.max_level,
 seconds=excluded.seconds,finished=excluded.finished,updated_at=excluded.updated_at
 where not r.finished and r.mode=excluded.mode and excluded.seconds>=r.seconds and excluded.score>=r.score and excluded.wave>=r.wave;
 get diagnostics changed=row_count;
 if changed=0 then
   if p_finished then
     select r.updated_at into existing_stamp from public.jkt_tank_results r where r.game_id=p_game_id and r.user_id=uid and r.run_id=p_run_id and r.finished;
     if found then return jsonb_build_object('saved',true,'updated_at',existing_stamp); end if;
   end if;
   return jsonb_build_object('saved',false);
 end if;
 if p_finished then
   delete from public.jkt_tank_saves where game_id=p_game_id and user_id=uid and mode=p_mode and run_id=p_run_id;
 else
   insert into public.jkt_tank_saves(game_id,user_id,mode,run_id,state,updated_at)
   values(p_game_id,uid,p_mode,p_run_id,p_state,stamp)
   on conflict(game_id,user_id,mode) do update set run_id=excluded.run_id,state=excluded.state,updated_at=excluded.updated_at;
 end if;
 return jsonb_build_object('saved',true,'updated_at',stamp);
end $$;
revoke all on function public.jkt_tank_checkpoint(uuid,uuid,smallint,text,integer,integer,integer,integer,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.jkt_tank_checkpoint(uuid,uuid,smallint,text,integer,integer,integer,integer,boolean,jsonb) to authenticated;
-- One best result per Google account, separately for solo and local co-op.
create function public.jkt_tank_leaderboard(p_game_id uuid,p_mode smallint)
returns table(player_name text,score integer,wave integer,max_level integer,seconds integer,finished boolean,updated_at timestamptz,is_me boolean)
language sql stable security invoker set search_path='' as $$
 select b.player_name,b.score,b.wave,b.max_level,b.seconds,b.finished,b.updated_at,b.user_id=auth.uid() as is_me
 from (
  select distinct on (r.user_id) r.*
  from public.jkt_tank_results r
  where r.game_id=p_game_id and r.mode=p_mode
  order by r.user_id,r.score desc,r.wave desc,r.max_level desc,r.seconds asc,r.updated_at desc
 ) b
 order by b.score desc,b.wave desc,b.max_level desc,b.seconds asc,b.updated_at asc
 limit 50
$$;
revoke all on function public.jkt_tank_leaderboard(uuid,smallint) from public,anon,authenticated;
grant execute on function public.jkt_tank_leaderboard(uuid,smallint) to authenticated;
