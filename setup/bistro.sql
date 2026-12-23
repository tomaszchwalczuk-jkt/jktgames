-- Bistro Bon Appetit: server-authoritative game state and ranking.
begin;
create schema if not exists jkt_bistro;
revoke all on schema jkt_bistro from public, anon, authenticated;
grant usage on schema jkt_bistro to authenticated;
create table if not exists jkt_bistro.players (
 user_id uuid primary key references auth.users(id) on delete cascade,
 player_name text not null check (char_length(player_name) between 1 and 48),
 state jsonb not null check (jsonb_typeof(state)='object'),
 updated_at timestamptz not null default now()
);
alter table jkt_bistro.players enable row level security;
revoke all on jkt_bistro.players from public, anon, authenticated;
create or replace function jkt_bistro.act(p_action text, p_a integer default 0, p_b integer default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 uid uuid := auth.uid(); s jsonb; board jsonb; c integer; g integer; k integer; sc bigint; served integer; disc integer; m integer; n integer; t integer; cost integer; cell integer; active integer; target integer; nonce integer; r integer; nowms bigint := floor(extract(epoch from clock_timestamp())*1000); lastbonus bigint; pname text; msg text := '';
begin
 if uid is null then raise exception 'Zaloguj się do JKT Games'; end if;
 pname := left(regexp_replace(split_part(coalesce(nullif(auth.jwt()->'user_metadata'->>'given_name',''), nullif(auth.jwt()->'user_metadata'->>'full_name',''), 'Gracz'),' ',1),'[[:cntrl:]@]','','g'),27) || ' · ' || upper(left(uid::text,4));
 insert into jkt_bistro.players(user_id,player_name,state) values(uid,pname,'{"board":[1,1,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"coins":160,"gems":8,"kitchen":1,"score":0,"served":0,"discovered":2,"merges":0,"target":2,"bonusAt":0,"revision":0}'::jsonb) on conflict do nothing;
 select state into s from jkt_bistro.players where user_id=uid for update;
 if p_action='load' then return jsonb_build_object('state',s,'name',pname,'message',''); end if;
 board:=s->'board'; c:=(s->>'coins')::integer; g:=(s->>'gems')::integer; k:=(s->>'kitchen')::integer; sc:=(s->>'score')::bigint; served:=(s->>'served')::integer; disc:=(s->>'discovered')::integer; m:=(s->>'merges')::integer; target:=(s->>'target')::integer; lastbonus:=(s->>'bonusAt')::bigint; nonce:=(s->>'revision')::integer;
 active:=least(25,14+k*2);
 if p_action='buy' or p_action='gemBuy' then
  t:=p_a;
  if t<1 or t>least(disc,k+1,10) then raise exception 'Ten przepis jest jeszcze zablokowany'; end if;
  select i into cell from generate_series(0,active-1) i where (board->>i)::integer=0 order by i limit 1;
  if cell is null then raise exception 'Brakuje miejsca na blacie'; end if;
  cost:=10*power(2,t-1)::integer;
  if p_action='gemBuy' then if g<t then raise exception 'Za mało gemów'; end if; g:=g-t;
  else if c<cost then raise exception 'Za mało monet'; end if; c:=c-cost; end if;
  board:=jsonb_set(board,array[cell::text],to_jsonb(t)); msg:='Produkt na blacie!';
 elsif p_action='merge' then
  if p_a<0 or p_b<0 or p_a>=active or p_b>=active or p_a=p_b then raise exception 'Wybierz dwa pola'; end if;
  t:=(board->>p_a)::integer; n:=(board->>p_b)::integer;
  if t<1 then raise exception 'Wybierz potrawę'; end if;
  if n=0 then board:=jsonb_set(jsonb_set(board,array[p_a::text],'0'),array[p_b::text],to_jsonb(t)); msg:='Przeniesiono';
  elsif t=n and t<12 then
   t:=t+1; board:=jsonb_set(jsonb_set(board,array[p_a::text],'0'),array[p_b::text],to_jsonb(t)); m:=m+1; sc:=sc+5*t;
   if t>disc then disc:=t; g:=g+2; msg:='Nowy przepis! +2 gemy'; else msg:='Połączono!'; end if;
  else raise exception 'Połącz dwie identyczne potrawy'; end if;
 elsif p_action='serve' then
  if p_a<0 or p_a>=active or (board->>p_a)::integer<>target then raise exception 'To nie jest zamówiona potrawa'; end if;
  board:=jsonb_set(board,array[p_a::text],'0'); c:=c+28+18*target*target; sc:=sc+50*target; served:=served+1;
  if served%3=0 then g:=g+1; end if;
  target:=1+((served*7+1)%greatest(2,least(disc,k+2,12))); msg:='Zamówienie gotowe!';
 elsif p_action='sell' then
  if p_a<0 or p_a>=active then raise exception 'Wybierz potrawę'; end if;
  t:=(board->>p_a)::integer; if t<1 then raise exception 'Puste pole'; end if;
  board:=jsonb_set(board,array[p_a::text],'0'); c:=c+5*power(2,t-1)::integer; msg:='Sprzedano';
 elsif p_action='upgrade' then
  if k>=6 then raise exception 'Kuchnia jest już maksymalna'; end if;
  cost:=100*k; if c<cost then raise exception 'Za mało monet'; end if;
  c:=c-cost;k:=k+1;sc:=sc+100*k;g:=g+2;msg:='Ulepszono kuchnię! +2 gemy';
 elsif p_action='bonus' then
  if p_a not between 0 and 2 or nowms<lastbonus+60000 then raise exception 'Danie niespodzianka jeszcze niegotowe'; end if;
  r:=floor(random()*3)::integer;lastbonus:=nowms;
  if r=p_a then c:=c+75;g:=g+2;msg:='Złota taca! +75 monet i 2 gemy';
  else c:=c+20;msg:='Smakowita nagroda! +20 monet'; end if;
 else raise exception 'Nieznana akcja'; end if;
 s:=jsonb_build_object('board',board,'coins',least(c,100000000),'gems',least(g,1000000),'kitchen',k,'score',sc,'served',served,'discovered',disc,'merges',m,'target',target,'bonusAt',lastbonus,'revision',nonce+1);
 update jkt_bistro.players set state=s,player_name=pname,updated_at=now() where user_id=uid;
 return jsonb_build_object('state',s,'name',pname,'message',msg);
end $$;
revoke all on function jkt_bistro.act(text,integer,integer) from public, anon, authenticated;
grant execute on function jkt_bistro.act(text,integer,integer) to authenticated;
create or replace function public.jkt_bistro_action(p_action text,p_a integer default 0,p_b integer default 0)
returns jsonb language sql security invoker set search_path='' as $$select jkt_bistro.act(p_action,p_a,p_b)$$;
revoke all on function public.jkt_bistro_action(text,integer,integer) from public, anon, authenticated;
grant execute on function public.jkt_bistro_action(text,integer,integer) to authenticated;
create or replace function jkt_bistro.ranking(p_limit integer default 50)
returns table(place bigint,player_name text,score bigint,served integer,kitchen integer,is_me boolean)
language sql stable security definer set search_path='' as $$
 select row_number() over(order by (p.state->>'score')::bigint desc, p.updated_at asc,p.user_id),
 p.player_name,(p.state->>'score')::bigint,(p.state->>'served')::integer,(p.state->>'kitchen')::integer,p.user_id=auth.uid()
 from jkt_bistro.players p where auth.uid() is not null and (p.state->>'score')::bigint>0
 order by 1 limit least(100,greatest(1,coalesce(p_limit,50)))
$$;
revoke all on function jkt_bistro.ranking(integer) from public, anon, authenticated;
grant execute on function jkt_bistro.ranking(integer) to authenticated;
create or replace function public.jkt_bistro_ranking(p_limit integer default 50)
returns table(place bigint,player_name text,score bigint,served integer,kitchen integer,is_me boolean)
language sql stable security invoker set search_path='' as $$select * from jkt_bistro.ranking(p_limit)$$;
revoke all on function public.jkt_bistro_ranking(integer) from public, anon, authenticated;
grant execute on function public.jkt_bistro_ranking(integer) to authenticated;
commit;
