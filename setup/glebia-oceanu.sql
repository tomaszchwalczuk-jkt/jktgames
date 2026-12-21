-- JKT Games / Głębia Oceanu — isolated account saves and score history.
create table public.jkt_ocean_saves (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 run_id uuid not null,
 state jsonb not null check(jsonb_typeof(state)='object' and pg_column_size(state)<=200000),
 updated_at timestamptz not null default now(),
 primary key(game_id,user_id),
 check(state->>'version'='1' and state->>'runId'=run_id::text)
);
create table public.jkt_ocean_results (
 game_id uuid not null references public.jkt_items(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 run_id uuid not null,
 player_name text not null check(char_length(player_name) between 1 and 48),
 score bigint not null check(score between 0 and 9007199254740991),
 peak_power bigint not null check(peak_power between 1 and 1000000000000000),
 eaten integer not null check(eaten between 0 and 100000000),
 seconds integer not null check(seconds between 0 and 100000000),
 finished boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(game_id,user_id,run_id)
);
create index jkt_ocean_saves_user_idx on public.jkt_ocean_saves(user_id);
create index jkt_ocean_results_user_idx on public.jkt_ocean_results(user_id);
create index jkt_ocean_results_rank_idx on public.jkt_ocean_results(game_id,user_id,score desc,peak_power desc,eaten desc,seconds);
alter table public.jkt_ocean_saves enable row level security;
alter table public.jkt_ocean_results enable row level security;
revoke all on public.jkt_ocean_saves,public.jkt_ocean_results from public,anon,authenticated;
grant select,insert,update,delete on public.jkt_ocean_saves to authenticated;
grant select,insert,update on public.jkt_ocean_results to authenticated;
create policy ocean_save_select on public.jkt_ocean_saves for select to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy ocean_save_insert on public.jkt_ocean_saves for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy ocean_save_update on public.jkt_ocean_saves for update to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
) with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy ocean_save_delete on public.jkt_ocean_saves for delete to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy ocean_result_select on public.jkt_ocean_results for select to authenticated using (
 (select auth.uid()) is not null and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy ocean_result_insert on public.jkt_ocean_results for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create policy ocean_result_update on public.jkt_ocean_results for update to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
) with check (
 user_id=(select auth.uid()) and exists(select 1 from public.jkt_items i where i.id=game_id and i.kind='html')
);
create function public.jkt_ocean_checkpoint(
 p_game_id uuid,p_run_id uuid,p_player_name text,p_score bigint,p_peak_power bigint,
 p_eaten integer,p_seconds integer,p_finished boolean,p_state jsonb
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
    p_state->>'score' is distinct from p_score::text or p_state->>'eaten' is distinct from p_eaten::text or
    floor((p_state->>'peak')::numeric) is distinct from p_peak_power::numeric or
    floor((p_state->>'clock')::numeric) is distinct from p_seconds::numeric)
 then raise exception 'Invalid checkpoint'; end if;
 insert into public.jkt_ocean_results as r(game_id,user_id,run_id,player_name,score,peak_power,eaten,seconds,finished,updated_at)
 values(p_game_id,uid,p_run_id,coalesce(nullif(left(trim(p_player_name),48),''),'Gracz'),p_score,p_peak_power,p_eaten,p_seconds,p_finished,stamp)
 on conflict(game_id,user_id,run_id) do update set
 player_name=excluded.player_name,score=excluded.score,peak_power=excluded.peak_power,eaten=excluded.eaten,
 seconds=excluded.seconds,finished=excluded.finished,updated_at=excluded.updated_at
 where not r.finished and excluded.seconds>=r.seconds and excluded.score>=r.score and excluded.peak_power>=r.peak_power and excluded.eaten>=r.eaten;
 get diagnostics changed=row_count;
 if changed=0 then
   if p_finished then
     select r.updated_at into existing_stamp from public.jkt_ocean_results r where r.game_id=p_game_id and r.user_id=uid and r.run_id=p_run_id and r.finished;
     if found then return jsonb_build_object('saved',true,'updated_at',existing_stamp); end if;
   end if;
   return jsonb_build_object('saved',false);
 end if;
 if p_finished then
   delete from public.jkt_ocean_saves where game_id=p_game_id and user_id=uid and run_id=p_run_id;
 else
   insert into public.jkt_ocean_saves(game_id,user_id,run_id,state,updated_at)
   values(p_game_id,uid,p_run_id,p_state,stamp)
   on conflict(game_id,user_id) do update set run_id=excluded.run_id,state=excluded.state,updated_at=excluded.updated_at;
 end if;
 return jsonb_build_object('saved',true,'updated_at',stamp);
end $$;
revoke all on function public.jkt_ocean_checkpoint(uuid,uuid,text,bigint,bigint,integer,integer,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.jkt_ocean_checkpoint(uuid,uuid,text,bigint,bigint,integer,integer,boolean,jsonb) to authenticated;
create function public.jkt_ocean_leaderboard(p_game_id uuid)
returns table(player_name text,score bigint,peak_power bigint,eaten integer,seconds integer,finished boolean,updated_at timestamptz,is_me boolean)
language sql stable security invoker set search_path='' as $$
 select b.player_name,b.score,b.peak_power,b.eaten,b.seconds,b.finished,b.updated_at,b.user_id=auth.uid() as is_me
 from (
  select distinct on (r.user_id) r.*
  from public.jkt_ocean_results r
  where r.game_id=p_game_id
  order by r.user_id,r.score desc,r.peak_power desc,r.eaten desc,r.seconds asc,r.updated_at desc
 ) b
 order by b.score desc,b.peak_power desc,b.eaten desc,b.seconds asc,b.updated_at asc
 limit 50
$$;
revoke all on function public.jkt_ocean_leaderboard(uuid) from public,anon,authenticated;
grant execute on function public.jkt_ocean_leaderboard(uuid) to authenticated;
