-- Bistro timed bakery orders / v2. Same protected account table and ranking;
-- new RPC keeps old clients isolated while the frontend deploys.
begin;
create or replace function jkt_bistro.match2_active(i integer,l integer)
returns boolean language sql immutable set search_path='' as $$
 select i between 1 and 81 and abs((i-1)%9-4)<=
 (case (greatest(l,1)-1)%3
   when 0 then (array[5,7,9,9,9,9,9,7,5])[(i-1)/9+1]
   when 1 then (array[3,5,7,9,9,9,7,5,3])[(i-1)/9+1]
   else (array[5,5,9,9,9,9,9,5,5])[(i-1)/9+1] end-1)/2
$$;
create or replace function jkt_bistro.match2_find(b integer[])
returns integer[] language plpgsql immutable set search_path='' as $$
declare i integer; a integer; m integer[]:='{}';
begin
 for i in 1..81 loop
  a:=b[i]%10;if a not between 1 and 6 then continue;end if;
  if (i-1)%9<=6 and b[i+1]%10=a and b[i+2]%10=a then m:=m||array[i,i+1,i+2];end if;
  if i<=63 and b[i+9]%10=a and b[i+18]%10=a then m:=m||array[i,i+9,i+18];end if;
 end loop;
 return coalesce((select array_agg(distinct x order by x) from unnest(m) x),'{}'::integer[]);
end $$;
create or replace function jkt_bistro.match2_has_move(b integer[])
returns boolean language plpgsql immutable set search_path='' as $$
declare i integer; j integer; v integer; q integer[];
begin
 for i in 1..81 loop
  if b[i]<=0 then continue;end if;
  foreach j in array array[i+1,i+9] loop
   if j>81 or (j=i+1 and i%9=0) or b[j]<=0 or b[i]%10=b[j]%10 then continue;end if;
   q:=b;v:=q[i];q[i]:=q[j];q[j]:=v;
   if cardinality(jkt_bistro.match2_find(q))>0 then return true;end if;
  end loop;
 end loop;return false;
end $$;
create or replace function jkt_bistro.match2_board(l integer)
returns integer[] language plpgsql volatile set search_path='' as $$
declare b integer[];i integer;v integer;
begin
 loop
  b:=array_fill(-1,array[81]);
  for i in 1..81 loop
   if not jkt_bistro.match2_active(i,l) then continue;end if;
   loop
    v:=1+floor(random()*6)::integer;
    exit when not ((i-1)%9>=2 and b[i-1]=v and b[i-2]=v) and not (i>18 and b[i-9]=v and b[i-18]=v);
   end loop;
   b[i]:=v;
  end loop;
  exit when jkt_bistro.match2_has_move(b);
 end loop;return b;
end $$;
create or replace function jkt_bistro.match2_goals(l integer)
returns integer[] language plpgsql immutable set search_path='' as $$
declare g integer[]:=array_fill(0,array[6]);
begin
 g[1+(l-1)%6]:=least(35,10+l);g[1+(l+1)%6]:=least(45,10+l*2);g[1+(l+3)%6]:=least(40,8+floor(1.7*l)::integer);
 return g;
end $$;
create or replace function jkt_bistro.match2_duration(l integer)
returns integer language sql immutable set search_path='' as $$select least(210,135+least(75,l*5))$$;
create or replace function jkt_bistro.match2_resolve(b integer[], forced integer[], preferred integer[], l integer)
returns jsonb language plpgsql volatile set search_path='' as $$
declare q integer[]:=b; m integer[]; z integer[]; expanded integer[]; hit integer[]:=array_fill(0,array[6]);
 i integer;j integer;r integer;c integer;write_row integer;top_row integer;bottom_row integer;read_row integer;v integer;chains integer:=0;pts integer:=0;keep integer;keep_value integer;special integer:=0;steps jsonb:='[]';falls jsonb;is_forced boolean:=cardinality(forced)>0;reshuffled boolean:=false;
begin
 loop
  if chains=0 and is_forced then select coalesce(array_agg(x),'{}'::integer[]) into m from unnest(forced) x where x between 1 and 81 and q[x]>0;else m:=jkt_bistro.match2_find(q);end if;
  exit when cardinality(m)=0 or chains>=30;
  chains:=chains+1;z:=m;keep:=0;keep_value:=0;
  if chains=1 and not is_forced and cardinality(m)>=4 then
   foreach i in array preferred loop if i=any(m) and q[i]<10 then keep:=i;exit;end if;end loop;
   if keep>0 then keep_value:=q[keep]%10+case when cardinality(m)>=5 then 20 else 10 end;special:=keep_value/10;end if;
  end if;
  loop
   expanded:=z;
   foreach i in array z loop
    if q[i]>=10 then
     for j in 1..81 loop
      if q[j]>0 and ((q[i]<20 and (i-1)/9=(j-1)/9) or (q[i]>=20 and abs((i-1)/9-(j-1)/9)<=1 and abs((i-1)%9-(j-1)%9)<=1)) then expanded:=expanded||j;end if;
     end loop;
    end if;
   end loop;
   select coalesce(array_agg(distinct x order by x),'{}'::integer[]) into expanded from unnest(expanded) x;
   exit when cardinality(expanded)=cardinality(z);z:=expanded;
  end loop;
  if keep>0 then z:=array_remove(z,keep);end if;
  foreach i in array z loop
   v:=q[i]%10;if v between 1 and 6 then hit[v]:=hit[v]+1;q[i]:=0;pts:=pts+10*least(chains,4);end if;
  end loop;
  if keep>0 then q[keep]:=keep_value;end if;
  falls:='[]';
  for c in 1..9 loop
   r:=9;
   while r>=1 loop
    while r>=1 and q[(r-1)*9+c]=-1 loop r:=r-1;end loop;
    exit when r<1;
    bottom_row:=r;while r>=1 and q[(r-1)*9+c]<>-1 loop r:=r-1;end loop;top_row:=r+1;write_row:=bottom_row;
    for read_row in reverse bottom_row..top_row loop
     i:=(read_row-1)*9+c;
     if q[i]>0 then j:=(write_row-1)*9+c;q[j]:=q[i];if i<>j then q[i]:=0;falls:=falls||jsonb_build_array(jsonb_build_array(i,j));end if;write_row:=write_row-1;end if;
    end loop;
    if write_row>=top_row then for read_row in reverse write_row..top_row loop j:=(read_row-1)*9+c;q[j]:=1+floor(random()*6)::integer;falls:=falls||jsonb_build_array(jsonb_build_array(0,j));end loop;end if;
   end loop;
  end loop;
  steps:=steps||jsonb_build_array(jsonb_build_object('cleared',to_jsonb(z),'kept',case when keep>0 then jsonb_build_array(keep,keep_value) else 'null'::jsonb end,'falls',falls,'board',to_jsonb(q)));
 end loop;
 if chains>0 and (cardinality(jkt_bistro.match2_find(q))>0 or not jkt_bistro.match2_has_move(q)) then q:=jkt_bistro.match2_board(l);reshuffled:=true;end if;
 return jsonb_build_object('board',q,'hits',hit,'points',pts,'chains',chains,'special',special,'steps',steps,'reshuffled',reshuffled);
end $$;
-- Public calls come through an invoker wrapper, account ownership is checked in the private function.
create or replace function jkt_bistro.match2_act(p_action text,p_a integer default 0,p_b integer default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();s jsonb;b integer[];g integer[];orderg integer[];hits integer[];boosts integer[];recipes integer[];result jsonb;
 l integer;k integer;coins integer;gems integer;moves integer;score bigint;served integer;lp integer;rev integer;equip integer;status text;msg text:='';pname text;rawname text;cost integer;i integer;j integer;v integer;idx integer;nonce bigint;nowms bigint;deadline bigint;dur integer;timebonus integer;reward integer:=0;reward_gems integer:=0;special integer:=0;steps jsonb:='[]';forced integer[]:='{}';chain integer:=0;reshuffled boolean:=false;expired boolean:=false;round_new boolean:=false;oldgoals integer[];old_initial integer[];migrated boolean:=false;
begin
 if uid is null then raise exception 'Zaloguj się do JKT Games';end if;
 rawname:=split_part(coalesce(nullif(auth.jwt()->'user_metadata'->>'given_name',''),nullif(auth.jwt()->'user_metadata'->>'full_name',''),'Gracz'),' ',1);
 pname:=left(case when rawname like '%@%' or rawname='' then 'Gracz' else regexp_replace(rawname,'[[:cntrl:]]','','g') end,27)||' · '||upper(left(uid::text,4));
 if not exists(select 1 from jkt_bistro.match_players where user_id=uid) then
  insert into jkt_bistro.match_players(user_id,player_name,state) values(uid,pname,jsonb_build_object('version',2,'board',jkt_bistro.match2_board(1),'goals',jkt_bistro.match2_goals(1),'orderGoals',jkt_bistro.match2_goals(1),'level',1,'kitchen',1,'coins',160,'gems',8,'moves',0,'score',0,'served',0,'levelPoints',0,'revision',0,'status','waiting','deadline',0,'duration',jkt_bistro.match2_duration(1),'timeBonus',0,'boosts',array[2,1,1],'recipes',array[1,2,3,4,5,6],'equip',1,'bonusAt',0)) on conflict do nothing;
 end if;
 select state into s from jkt_bistro.match_players where user_id=uid for update;
 nowms:=floor(extract(epoch from clock_timestamp())*1000);
 select array(select jsonb_array_elements_text(s->'board')::integer),array(select jsonb_array_elements_text(s->'goals')::integer),array(select jsonb_array_elements_text(s->'boosts')::integer),array(select jsonb_array_elements_text(s->'recipes')::integer) into b,g,boosts,recipes;
 l:=(s->>'level')::integer;k:=(s->>'kitchen')::integer;coins:=(s->>'coins')::integer;gems:=(s->>'gems')::integer;moves:=(s->>'moves')::integer;score:=(s->>'score')::bigint;served:=(s->>'served')::integer;lp:=(s->>'levelPoints')::integer;rev:=(s->>'revision')::integer;status:=s->>'status';equip:=(s->>'equip')::integer;nonce:=(s->>'bonusAt')::bigint;
 if coalesce((s->>'version')::integer,0)<>2 then
  migrated:=true;oldgoals:=g;old_initial:=jkt_bistro.match_goals(l);b:=jkt_bistro.match2_board(l);orderg:=jkt_bistro.match2_goals(l);g:=orderg;
  for i in 1..6 loop g[i]:=greatest(0,g[i]-greatest(0,old_initial[i]-oldgoals[i]));end loop;
  if status='ready' or not exists(select 1 from unnest(g) x where x>0) then status:='ready';g:=array_fill(0,array[6]);else status:='waiting';end if;
  moves:=0;deadline:=0;dur:=jkt_bistro.match2_duration(l);timebonus:=0;
 else
  orderg:=array(select jsonb_array_elements_text(s->'orderGoals')::integer);
  deadline:=(s->>'deadline')::bigint;dur:=(s->>'duration')::integer;timebonus:=(s->>'timeBonus')::integer;
 end if;
 if status='playing' and nowms>=deadline then status:='lost';deadline:=0;msg:='Czas minął!';expired:=true;end if;
 if p_action in ('load','expire') and not expired and not migrated then return jsonb_build_object('state',s,'name',pname,'message','','serverNow',nowms,'steps','[]'::jsonb);end if;
 if expired and p_action in ('swap','boost_use','expire','start','serve','load') then null;
 elsif p_action in ('load','expire') then null;
 elsif p_action='start' then
  if status<>'waiting' then raise exception 'Zamówienie już rozpoczęte';end if;status:='playing';deadline:=nowms+dur::bigint*1000;msg:='Przyjęto zamówienie!';
 elsif p_action='swap' then
  if status<>'playing' then raise exception 'Najpierw przyjmij zamówienie';end if;
  if p_a is null or p_b is null or p_a not between 0 and 80 or p_b not between 0 and 80 or abs(p_a/9-p_b/9)+abs(p_a%9-p_b%9)<>1 or b[p_a+1]<=0 or b[p_b+1]<=0 then raise exception 'Zamień sąsiednie potrawy';end if;
  i:=p_a+1;j:=p_b+1;v:=b[i];b[i]:=b[j];b[j]:=v;
  result:=jkt_bistro.match2_resolve(b,'{}',array[j,i],l);
  if (result->>'chains')::integer=0 then raise exception 'Ułóż co najmniej trzy takie same potrawy';end if;moves:=moves+1;
 elsif p_action='boost_use' then
  if status<>'playing' or p_a is null or p_a not between 1 and 3 or boosts[p_a]<=0 then raise exception 'Brak dostępnego bonusu';end if;
  if p_a=3 then b:=jkt_bistro.match2_board(l);msg:='Przemieszano potrawy';
  else
   if p_b is null or p_b not between 0 and 80 or b[p_b+1]<=0 then raise exception 'Wybierz pole';end if;idx:=p_b+1;
   if p_a=1 then forced:=array[idx];else
    for i in 1..81 loop if b[i]>0 and abs((idx-1)/9-(i-1)/9)<=1 and abs((idx-1)%9-(i-1)%9)<=1 then forced:=forced||i;end if;end loop;
   end if;
   result:=jkt_bistro.match2_resolve(b,forced,'{}',l);
  end if;boosts[p_a]:=boosts[p_a]-1;
 elsif p_action='serve' then
  if status<>'ready' then raise exception 'Najpierw zbierz składniki zamówienia';end if;
  reward:=100+least(l,1000)*22+k*10+equip*5;reward_gems:=1+case when timebonus>=30 then 1 else 0 end;coins:=coins+reward;gems:=gems+reward_gems;
  score:=score+lp+200::bigint*l+5*timebonus;served:=served+1;l:=l+1;round_new:=true;msg:='Zamówienie podane! Kolejny klient.';
 elsif p_action='retry' then
  if status<>'lost' then raise exception 'Możesz powtórzyć po upływie czasu';end if;round_new:=true;msg:='Nowa próba!';
 elsif p_action='extra' then
  if status<>'lost' or gems<3 then raise exception 'Potrzeba 3 gemów';end if;gems:=gems-3;deadline:=nowms+45000;status:='playing';msg:='+45 sekund!';
 elsif p_action='upgrade' then
  if k>=6 then raise exception 'Kuchnia jest już maksymalna';end if;cost:=100*k;if coins<cost then raise exception 'Za mało monet';end if;
  coins:=coins-cost;k:=k+1;gems:=gems+2;boosts[1]:=boosts[1]+1;msg:='Kuchnia ulepszona! +2 gemy i łyżka';
 elsif p_action='buy_recipe' then
  if p_a is null or p_a not between 7 and 12 or p_a=any(recipes) or p_a>6+k then raise exception 'Potrawa jeszcze niedostępna';end if;
  cost:=70*(p_a-5);if coins<cost then raise exception 'Za mało monet';end if;coins:=coins-cost;recipes:=recipes||p_a;equip:=p_a;msg:='Nowe danie w menu!';
 elsif p_action='equip' then
  if p_a is null or not p_a=any(recipes) then raise exception 'Najpierw kup tę potrawę';end if;equip:=p_a;msg:='Zmieniono danie dnia';
 elsif p_action='boost_buy' then
  if p_a is null or p_a not between 1 and 3 then raise exception 'Nieznany bonus';end if;
  cost:=case p_a when 1 then 45 when 2 then 90 else 60 end;if coins<cost then raise exception 'Za mało monet';end if;coins:=coins-cost;boosts[p_a]:=boosts[p_a]+1;msg:='Kupiono pomoc kuchenną!';
 elsif p_action='bonus' then
  if p_a is null or p_a not between 0 and 2 or nowms<nonce+60000 then raise exception 'Niespodzianka jeszcze niegotowa';end if;nonce:=nowms;if floor(random()*3)::integer=p_a then coins:=coins+75;gems:=gems+2;msg:='Złota taca! +75 monet i 2 gemy';else coins:=coins+20;msg:='+20 monet';end if;
 else raise exception 'Nieznana akcja';end if;
 if round_new then b:=jkt_bistro.match2_board(l);orderg:=jkt_bistro.match2_goals(l);g:=orderg;moves:=0;lp:=0;status:='waiting';deadline:=0;dur:=jkt_bistro.match2_duration(l);timebonus:=0;end if;
 if result is not null then
  b:=array(select jsonb_array_elements_text(result->'board')::integer);hits:=array(select jsonb_array_elements_text(result->'hits')::integer);
  for i in 1..6 loop g[i]:=greatest(0,g[i]-hits[i]);end loop;
  lp:=lp+(result->>'points')::integer;special:=(result->>'special')::integer;steps:=result->'steps';chain:=(result->>'chains')::integer;reshuffled:=(result->>'reshuffled')::boolean;
  if not exists(select 1 from unnest(g) x where x>0) then status:='ready';timebonus:=greatest(0,ceil((deadline-nowms)/1000.0)::integer);deadline:=0;msg:='Zamówienie gotowe! Podaj wypieki klientowi.';
  elsif chain>1 then msg:='Combo ×'||chain||'!';
  elsif special>0 then msg:='Specjalny wypiek!';
  else msg:='Pyszne połączenie!';end if;
 end if;
 s:=jsonb_build_object('version',2,'board',b,'goals',g,'orderGoals',orderg,'level',l,'kitchen',k,'coins',least(coins,100000000),'gems',least(gems,1000000),'moves',moves,'score',score,'served',served,'levelPoints',lp,'revision',rev+1,'status',status,'deadline',deadline,'duration',dur,'timeBonus',timebonus,'boosts',boosts,'recipes',recipes,'equip',equip,'bonusAt',nonce);
 update jkt_bistro.match_players set state=s,player_name=pname,updated_at=now() where user_id=uid;
 return jsonb_build_object('state',s,'name',pname,'message',msg,'reward',reward,'rewardGems',reward_gems,'special',special,'chains',chain,'steps',steps,'reshuffled',reshuffled,'serverNow',floor(extract(epoch from clock_timestamp())*1000)::bigint);
end $$;
revoke all on function jkt_bistro.match2_active(integer,integer),jkt_bistro.match2_find(integer[]),jkt_bistro.match2_has_move(integer[]),jkt_bistro.match2_board(integer),jkt_bistro.match2_goals(integer),jkt_bistro.match2_duration(integer),jkt_bistro.match2_resolve(integer[],integer[],integer[],integer) from public,anon,authenticated;
revoke all on function jkt_bistro.match2_act(text,integer,integer) from public,anon,authenticated;
grant execute on function jkt_bistro.match2_act(text,integer,integer) to authenticated;
create or replace function public.jkt_bistro_match_action_v2(p_action text,p_a integer default 0,p_b integer default 0)
returns jsonb language sql security invoker set search_path='' as $$select jkt_bistro.match2_act(p_action,p_a,p_b)$$;
revoke all on function public.jkt_bistro_match_action_v2(text,integer,integer) from public,anon,authenticated;
grant execute on function public.jkt_bistro_match_action_v2(text,integer,integer) to authenticated;

-- Protect migrated saves from older open clients.
create or replace function jkt_bistro.match_act(p_action text, p_a integer default 0,p_b integer default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();s jsonb;b integer[];g integer[];hits integer[];boosts integer[];recipes integer[];result jsonb;
 l integer;k integer;coins integer;gems integer;moves integer;earned bigint;score bigint;served integer;lp integer;rev integer;equip integer;status text;msg text:='';pname text;rawname text;cost integer;i integer;j integer;v integer;idx integer;nonce bigint;nowms bigint:=floor(extract(epoch from clock_timestamp())*1000);reward integer:=0;reward_gems integer:=0;special integer:=0;steps jsonb:='[]';forced integer[]:='{}';oldb integer[];newgoals integer[];chain integer:=0;
begin
 if uid is null then raise exception 'Zaloguj się do JKT Games';end if;
 rawname:=split_part(coalesce(nullif(auth.jwt()->'user_metadata'->>'given_name',''),nullif(auth.jwt()->'user_metadata'->>'full_name',''),'Gracz'),' ',1);
 pname:=left(case when rawname like '%@%' or rawname='' then 'Gracz' else regexp_replace(rawname,'[[:cntrl:]]','','g') end,27)||' · '||upper(left(uid::text,4));
 if not exists(select 1 from jkt_bistro.match_players where user_id=uid) then
  insert into jkt_bistro.match_players(user_id,player_name,state) values(uid,pname,jsonb_build_object('board',jkt_bistro.match_board(),'goals',jkt_bistro.match_goals(1),'level',1,'kitchen',1,'coins',160,'gems',8,'moves',24,'score',0,'served',0,'levelPoints',0,'revision',0,'status','playing','boosts',array[2,1,1],'recipes',array[1,2,3,4,5,6],'equip',1,'bonusAt',0)) on conflict do nothing;
 end if;
 select state into s from jkt_bistro.match_players where user_id=uid for update;
 if coalesce((s->>'version')::integer,0)>=2 then raise exception 'Nowa wersja Bistro jest dostępna. Odśwież grę.';end if;
 if p_action='load' then return jsonb_build_object('state',s,'name',pname,'message','');end if;
 select array(select jsonb_array_elements_text(s->'board')::integer),array(select jsonb_array_elements_text(s->'goals')::integer),array(select jsonb_array_elements_text(s->'boosts')::integer),array(select jsonb_array_elements_text(s->'recipes')::integer) into b,g,boosts,recipes;
 l:=(s->>'level')::integer;k:=(s->>'kitchen')::integer;coins:=(s->>'coins')::integer;gems:=(s->>'gems')::integer;moves:=(s->>'moves')::integer;score:=(s->>'score')::bigint;served:=(s->>'served')::integer;lp:=(s->>'levelPoints')::integer;rev:=(s->>'revision')::integer;status:=s->>'status';equip:=(s->>'equip')::integer;nonce:=(s->>'bonusAt')::bigint;
 if p_action='swap' then
  if status<>'playing' or moves<=0 then raise exception 'Zakończ ten poziom';end if;
  if p_a is null or p_b is null or p_a not between 0 and 48 or p_b not between 0 and 48 or abs(p_a/7-p_b/7)+abs(p_a%7-p_b%7)<>1 then raise exception 'Zamień sąsiednie potrawy';end if;
  i:=p_a+1;j:=p_b+1;v:=b[i];b[i]:=b[j];b[j]:=v;
  result:=jkt_bistro.match_resolve(b,'{}',array[j,i]);
  if (result->>'chains')::integer=0 then raise exception 'Ułóż co najmniej trzy takie same potrawy';end if;
  moves:=moves-1;
 elsif p_action='boost_use' then
  if status<>'playing' or p_a is null or p_a not between 1 and 3 or boosts[p_a]<=0 then raise exception 'Brak dostępnego bonusu';end if;
  if p_a=3 then b:=jkt_bistro.match_board();msg:='Przemieszano potrawy';
  else
   if p_b is null or p_b not between 0 and 48 then raise exception 'Wybierz pole';end if;
   idx:=p_b+1;
   if p_a=1 then forced:=array[idx];else
    for i in 1..49 loop if abs((idx-1)/7-(i-1)/7)<=1 and abs((idx-1)%7-(i-1)%7)<=1 then forced:=forced||i;end if;end loop;
   end if;
   result:=jkt_bistro.match_resolve(b,forced,'{}');
  end if;
  boosts[p_a]:=boosts[p_a]-1;
 elsif p_action='serve' then
  if status<>'ready' then raise exception 'Najpierw zbierz składniki zamówienia';end if;
  reward:=100+least(l,1000)*22+k*10+equip*5;reward_gems:=1+case when moves>=5 then 1 else 0 end;coins:=coins+reward;gems:=gems+reward_gems;
  score:=score+lp+200::bigint*l+15*moves;served:=served+1;l:=l+1;lp:=0;moves:=greatest(20,25-least(5,l/4));status:='playing';b:=jkt_bistro.match_board();g:=jkt_bistro.match_goals(l);msg:='Zamówienie podane! Kolejny poziom.';
 elsif p_action='retry' then
  if status<>'lost' then raise exception 'Możesz powtórzyć po wyczerpaniu ruchów';end if;
  b:=jkt_bistro.match_board();g:=jkt_bistro.match_goals(l);moves:=greatest(20,25-least(5,l/4));lp:=0;status:='playing';msg:='Nowa próba!';
 elsif p_action='extra' then
  if status<>'lost' or gems<3 then raise exception 'Potrzeba 3 gemów';end if;gems:=gems-3;moves:=5;status:='playing';msg:='+5 ruchów!';
 elsif p_action='upgrade' then
  if k>=6 then raise exception 'Kuchnia jest już maksymalna';end if;cost:=100*k;if coins<cost then raise exception 'Za mało monet';end if;
  coins:=coins-cost;k:=k+1;gems:=gems+2;boosts[1]:=boosts[1]+1;msg:='Kuchnia ulepszona! +2 gemy i łyżka';
 elsif p_action='buy_recipe' then
  if p_a is null or p_a not between 7 and 12 or p_a=any(recipes) or p_a>6+k then raise exception 'Potrawa jeszcze niedostępna';end if;
  cost:=70*(p_a-5);if coins<cost then raise exception 'Za mało monet';end if;coins:=coins-cost;recipes:=recipes||p_a;equip:=p_a;msg:='Nowe danie w menu!';
 elsif p_action='equip' then
  if p_a is null or not p_a=any(recipes) then raise exception 'Najpierw kup tę potrawę';end if; equip:=p_a;msg:='Zmieniono danie dnia';
 elsif p_action='boost_buy' then
  if p_a is null or p_a not between 1 and 3 then raise exception 'Nieznany bonus';end if;
  cost:=case p_a when 1 then 45 when 2 then 90 else 60 end;if coins<cost then raise exception 'Za mało monet';end if;coins:=coins-cost;boosts[p_a]:=boosts[p_a]+1;msg:='Kupiono pomoc kuchenną!';
 elsif p_action='bonus' then
  if p_a is null or p_a not between 0 and 2 or nowms<nonce+60000 then raise exception 'Niespodzianka jeszcze niegotowa';end if;nonce:=nowms;if floor(random()*3)::integer=p_a then coins:=coins+75;gems:=gems+2;msg:='Złota taca! +75 monet i 2 gemy';else coins:=coins+20;msg:='+20 monet';end if;
 else raise exception 'Nieznana akcja';end if;
 if result is not null then
  b:=array(select jsonb_array_elements_text(result->'board')::integer);hits:=array(select jsonb_array_elements_text(result->'hits')::integer);
  for i in 1..6 loop g[i]:=greatest(0,g[i]-hits[i]);end loop;
  lp:=lp+(result->>'points')::integer;special:=(result->>'special')::integer;steps:=result->'steps';chain:=(result->>'chains')::integer;
  if not exists(select 1 from unnest(g) x where x>0) then status:='ready';msg:='Składniki gotowe! Podaj zamówienie.';
  elsif moves<=0 then status:='lost';msg:='Koniec ruchów!';
  elsif chain>1 then msg:='Combo ×'||chain||'!';
  elsif special>0 then msg:='Specjalny składnik!';
  else msg:='Pyszne połączenie!';end if;
 end if;
 s:=jsonb_build_object('board',b,'goals',g,'level',l,'kitchen',k,'coins',least(coins,100000000),'gems',least(gems,1000000),'moves',moves,'score',score,'served',served,'levelPoints',lp,'revision',rev+1,'status',status,'boosts',boosts,'recipes',recipes,'equip',equip,'bonusAt',nonce);
 update jkt_bistro.match_players set state=s,player_name=pname,updated_at=now() where user_id=uid;
 return jsonb_build_object('state',s,'name',pname,'message',msg,'reward',reward,'rewardGems',reward_gems,'special',special,'chains',chain,'steps',steps);
end $$;

commit;
