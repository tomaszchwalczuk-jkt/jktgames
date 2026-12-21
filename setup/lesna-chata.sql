-- JKT Games / Leśna Chata / Strażnicy Kniei — isolated account saves and score history.
create table public.jkt_forest_saves (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 run_id uuid not null,
 state jsonb not null check(jsonb_typeof(state)='object' and pg_column_size(state)<=200000),
 updated_at timestamptz not null default now(),
 primary key(game_id,user_id),
 check(state->>'version'='1' and state->>'runId'=run_id::text)
);
create table public.jkt_forest_results (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 run_id uuid not null,
 player_name text not null check(char_length(player_name) between 1 and 48),
 score bigint not null check(score between 0 and 10000000),
 waves integer not null check(waves between 0 and 100),
 kills integer not null check(kills between 0 and 10000),
 seconds integer not null check(seconds between 0 and 100000000),
 finished boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(game_id,user_id,run_id)
);
create index jkt_forest_saves_user_idx on public.jkt_forest_saves(user_id);
create index jkt_forest_results_user_idx on public.jkt_forest_results(user_id);
create index jkt_forest_results_rank_idx on public.jkt_forest_results(game_id,user_id,score desc,waves desc,kills desc,seconds);
alter table public.jkt_forest_saves enable row level security;
alter table public.jkt_forest_results enable row level security;
revoke all on public.jkt_forest_saves,public.jkt_forest_results from public,anon,authenticated;
grant select,insert,update,delete on public.jkt_forest_saves to authenticated;
grant select,insert,update on public.jkt_forest_results to authenticated;
create policy forest_save_select on public.jkt_forest_saves for select to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy forest_save_insert on public.jkt_forest_saves for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy forest_save_update on public.jkt_forest_saves for update to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
) with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy forest_save_delete on public.jkt_forest_saves for delete to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy forest_result_select on public.jkt_forest_results for select to authenticated using (
 (select auth.uid()) is not null and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy forest_result_insert on public.jkt_forest_results for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy forest_result_update on public.jkt_forest_results for update to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
) with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create function public.jkt_forest_checkpoint(
 p_game_id uuid,p_run_id uuid,p_player_name text,p_score bigint,p_waves integer,
 p_kills integer,p_seconds integer,p_finished boolean,p_state jsonb
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); stamp timestamptz:=now(); changed integer; existing_stamp timestamptz;
begin
 if uid is null then raise exception 'Login required' using errcode='42501'; end if;
 if not exists(select 1 from public.jkt_items i where i.id=p_game_id and i.kind='html') then
   raise exception 'Game not accessible' using errcode='42501';
 end if;
 if p_finished is null then raise exception 'Invalid status'; end if;
 if not p_finished and (p_state is null or jsonb_typeof(p_state)<>'object' or pg_column_size(p_state)>200000 or
    p_state->>'version' is distinct from '1' or p_state->>'runId' is distinct from p_run_id::text or
    p_state->>'score' is distinct from p_score::text or p_state->>'totalKills' is distinct from p_kills::text or
    p_state->>'clearedWaves' is distinct from p_waves::text or
    floor((p_state->>'elapsed')::numeric) is distinct from p_seconds::numeric)
 then raise exception 'Invalid checkpoint'; end if;
 insert into public.jkt_forest_results as r(game_id,user_id,run_id,player_name,score,waves,kills,seconds,finished,updated_at)
 values(p_game_id,uid,p_run_id,coalesce(nullif(left(trim(p_player_name),48),''),'Gracz'),p_score,p_waves,p_kills,p_seconds,p_finished,stamp)
 on conflict(game_id,user_id,run_id) do update set
 player_name=excluded.player_name,score=excluded.score,waves=excluded.waves,kills=excluded.kills,
 seconds=excluded.seconds,finished=excluded.finished,updated_at=excluded.updated_at
 where not r.finished and excluded.seconds>=r.seconds and excluded.score>=r.score and excluded.waves>=r.waves and excluded.kills>=r.kills;
 get diagnostics changed=row_count;
 if changed=0 then
   if p_finished then
     select r.updated_at into existing_stamp from public.jkt_forest_results r where r.game_id=p_game_id and r.user_id=uid and r.run_id=p_run_id and r.finished;
     if found then return jsonb_build_object('saved',true,'updated_at',existing_stamp); end if;
   end if;
   return jsonb_build_object('saved',false);
 end if;
 if p_finished then
   delete from public.jkt_forest_saves where game_id=p_game_id and user_id=uid and run_id=p_run_id;
 else
   insert into public.jkt_forest_saves(game_id,user_id,run_id,state,updated_at)
   values(p_game_id,uid,p_run_id,p_state,stamp)
   on conflict(game_id,user_id) do update set run_id=excluded.run_id,state=excluded.state,updated_at=excluded.updated_at;
 end if;
 return jsonb_build_object('saved',true,'updated_at',stamp);
end $$;
revoke all on function public.jkt_forest_checkpoint(uuid,uuid,text,bigint,integer,integer,integer,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.jkt_forest_checkpoint(uuid,uuid,text,bigint,integer,integer,integer,boolean,jsonb) to authenticated;
create function public.jkt_forest_leaderboard(p_game_id uuid)
returns table(player_name text,score bigint,waves integer,kills integer,seconds integer,finished boolean,updated_at timestamptz,is_me boolean)
language sql stable security invoker set search_path='' as $$
 select b.player_name,b.score,b.waves,b.kills,b.seconds,b.finished,b.updated_at,b.user_id=auth.uid() as is_me
 from (
  select distinct on (r.user_id) r.*
  from public.jkt_forest_results r
  where r.game_id=p_game_id
  order by r.user_id,r.score desc,r.waves desc,r.kills desc,r.seconds asc,r.updated_at desc
 ) b
 order by b.score desc,b.waves desc,b.kills desc,b.seconds asc,b.updated_at asc
 limit 50
$$;
revoke all on function public.jkt_forest_leaderboard(uuid) from public,anon,authenticated;
grant execute on function public.jkt_forest_leaderboard(uuid) to authenticated;

-- Extend the global TOP 3 to include the new game.
-- Portal homepage: three distinct accounts with the best score per accessible game.
-- Existing table RLS remains authoritative; no additional data grants or privileges.
create or replace function public.jkt_home_leaderboard()
returns table(game_id uuid, place integer, player_name text, score bigint, is_me boolean)
language sql stable security invoker set search_path='' as $$
 with runs as (
   select r.game_id,r.user_id,r.player_name,r.score::bigint as score,
          r.wave::bigint as tie_one,r.max_level::bigint as tie_two,r.seconds,
          r.updated_at,r.run_id
   from public.jkt_tank_results r
   union all
   select r.game_id,r.user_id,r.player_name,r.score,
          r.peak_power,r.eaten::bigint,r.seconds,r.updated_at,r.run_id
   from public.jkt_ocean_results r
   union all
   select r.game_id,r.user_id,r.player_name,r.score,
          r.waves::bigint,r.kills::bigint,r.seconds,r.updated_at,r.run_id
   from public.jkt_forest_results r
 ), best as (
   select distinct on (r.game_id,r.user_id)
          r.game_id,r.user_id,r.player_name,r.score,r.tie_one,r.tie_two,r.seconds,r.updated_at
   from runs r
   join public.jkt_items i on i.id=r.game_id and i.kind='html'
   where (select auth.uid()) is not null
   order by r.game_id,r.user_id,r.score desc,r.tie_one desc,r.tie_two desc,r.seconds asc,r.updated_at asc,r.run_id
 ), ranked as (
   select b.*,row_number() over(partition by b.game_id order by
      b.score desc,b.tie_one desc,b.tie_two desc,b.seconds asc,b.updated_at asc,b.user_id) as position
   from best b
 )
 select r.game_id,r.position::integer,r.player_name,r.score,
        r.user_id=(select auth.uid())
 from ranked r
 where r.position<=3
 order by r.game_id,r.position;
$$;
revoke all on function public.jkt_home_leaderboard() from public,anon,authenticated;
grant execute on function public.jkt_home_leaderboard() to authenticated;
