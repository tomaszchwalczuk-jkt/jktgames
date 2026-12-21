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
