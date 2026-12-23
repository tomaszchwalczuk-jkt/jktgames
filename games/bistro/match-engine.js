'use strict';
(function(root){
 const N=9,S=N*N,VERSION=2,base=t=>t%10,copy=s=>JSON.parse(JSON.stringify(s)),food=random=>1+Math.floor(random()*6);
 const SHAPES=[[5,7,9,9,9,9,9,7,5],[3,5,7,9,9,9,7,5,3],[5,5,9,9,9,9,9,5,5]];
 const shape=l=>SHAPES[(Math.max(1,l)-1)%SHAPES.length];
 const active=(i,l=1)=>Number.isInteger(i)&&i>=0&&i<S&&Math.abs(i%N-4)<=(shape(l)[Math.floor(i/N)]-1)/2;
 const occupied=(b,i)=>Number.isInteger(i)&&i>=0&&i<S&&b[i]>0;
 const adjacent=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<S&&b>=0&&b<S&&Math.abs(Math.floor(a/N)-Math.floor(b/N))+Math.abs(a%N-b%N)===1;
 const canSwap=(b,a,c)=>adjacent(a,c)&&occupied(b,a)&&occupied(b,c);
 function find(b){const m=new Set();for(let i=0;i<S;i++){const a=base(b[i]);if(!(a>=1&&a<=6))continue;if(i%N<=N-3&&base(b[i+1])===a&&base(b[i+2])===a){m.add(i);m.add(i+1);m.add(i+2)}if(i<S-2*N&&base(b[i+N])===a&&base(b[i+2*N])===a){m.add(i);m.add(i+N);m.add(i+2*N)}}return [...m].sort((a,b)=>a-b)}
 function swapped(b,a,c){const q=b.slice();[q[a],q[c]]=[q[c],q[a]];return q}
 function hint(b){for(let i=0;i<S;i++)for(const j of [i+1,i+N])if(canSwap(b,i,j)&&base(b[i])!==base(b[j])&&find(swapped(b,i,j)).length)return [i,j];return null}
 function board(level=1,random=Math.random){if(typeof level==='function'){random=level;level=1}for(let tries=0;tries<200;tries++){const q=Array.from({length:S},(_,i)=>active(i,level)?0:-1);for(let i=0;i<S;i++){if(q[i]===-1)continue;let choices=[1,2,3,4,5,6];if(i%N>=2&&q[i-1]===q[i-2])choices=choices.filter(t=>t!==q[i-1]);if(i>=2*N&&q[i-N]===q[i-2*N])choices=choices.filter(t=>t!==q[i-N]);q[i]=choices[Math.floor(random()*choices.length)]}if(hint(q))return q}throw Error('Nie udało się przygotować planszy')}
 function goals(l){const g=Array(6).fill(0);g[(l-1)%6]=Math.min(35,10+l);g[(l+1)%6]=Math.min(45,10+l*2);g[(l+3)%6]=Math.min(40,8+Math.floor(1.7*l));return g}
 function duration(l){return Math.min(210,135+Math.min(75,l*5))}
 // Each column is filled only inside its contiguous playable segment. Holes never move.
 function gravity(q,random=Math.random){const falls=[];for(let c=0;c<N;c++){let r=N-1;while(r>=0){while(r>=0&&q[r*N+c]===-1)r--;if(r<0)break;const bottom=r;while(r>=0&&q[r*N+c]!==-1)r--;const top=r+1;let write=bottom;for(let read=bottom;read>=top;read--){const i=read*N+c;if(q[i]>0){const j=write*N+c;q[j]=q[i];if(i!==j){q[i]=0;falls.push([i+1,j+1])}write--}}for(let fill=write;fill>=top;fill--){const j=fill*N+c;q[j]=food(random);falls.push([0,j+1])}}}return falls}
 function resolve(b,forced=[],preferred=[],random=Math.random,level=1){let q=b.slice(),hits=Array(6).fill(0),points=0,chains=0,special=0,steps=[];
  while(chains<30){const m=chains===0&&forced.length?forced.filter(i=>occupied(q,i)):find(q);if(!m.length)break;chains++;let keep=-1,keepValue=0;
   if(chains===1&&!forced.length&&m.length>=4){keep=preferred.find(i=>m.includes(i)&&q[i]<10)??-1;if(keep>=0){keepValue=base(q[keep])+(m.length>=5?20:10);special=Math.floor(keepValue/10)}}
   const z=new Set(m);for(const i of z)if(q[i]>=10){for(let j=0;j<S;j++)if(occupied(q,j)&&((q[i]<20&&Math.floor(i/N)===Math.floor(j/N))||(q[i]>=20&&Math.abs(Math.floor(i/N)-Math.floor(j/N))<=1&&Math.abs(i%N-j%N)<=1)))z.add(j)}
   if(keep>=0)z.delete(keep);for(const i of z){const v=base(q[i]);if(v>=1&&v<=6){hits[v-1]++;q[i]=0;points+=10*Math.min(chains,4)}}
   if(keep>=0)q[keep]=keepValue;
   const falls=gravity(q,random);steps.push({cleared:[...z].map(i=>i+1),kept:keep>=0?[keep+1,keepValue]:null,falls,board:q.slice()});
  }
  let reshuffled=false;if(chains&&(find(q).length||!hint(q))){q=board(level,random);reshuffled=true}
  return {board:q,hits,points,chains,special,steps,reshuffled}
 }
 const initial=()=>({version:VERSION,board:board(),goals:goals(1),orderGoals:goals(1),level:1,kitchen:1,coins:160,gems:8,moves:0,score:0,served:0,levelPoints:0,revision:0,status:'waiting',deadline:0,duration:duration(1),timeBonus:0,boosts:[2,1,1],recipes:[1,2,3,4,5,6],equip:1,bonusAt:0});
 function valid(s){return !!(s&&s.version===VERSION&&Array.isArray(s.board)&&s.board.length===S&&s.board.every((t,i)=>active(i,s.level)?Number.isInteger(t)&&base(t)>=1&&base(t)<=6&&t<30:t===-1)&&['goals','orderGoals'].every(k=>Array.isArray(s[k])&&s[k].length===6&&s[k].every(x=>Number.isSafeInteger(x)&&x>=0))&&Array.isArray(s.boosts)&&s.boosts.length===3&&s.boosts.every(x=>Number.isInteger(x)&&x>=0)&&Array.isArray(s.recipes)&&s.recipes.includes(s.equip)&&['waiting','playing','ready','lost'].includes(s.status)&&['level','kitchen','coins','gems','moves','score','served','levelPoints','revision','bonusAt','deadline','duration','timeBonus'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.level>=1&&s.kitchen>=1&&s.kitchen<=6)}
 function migrate(old,random=Math.random){if(valid(old))return copy(old);const s=initial();if(!old||!Array.isArray(old.board)||old.board.length!==49)return s;
  for(const k of ['level','kitchen','coins','gems','score','served','revision','bonusAt','equip'])if(Number.isSafeInteger(old[k])&&old[k]>=0)s[k]=old[k];
  if(Array.isArray(old.recipes)&&old.recipes.includes(s.equip))s.recipes=old.recipes.slice();else s.equip=1;
  if(Array.isArray(old.boosts)&&old.boosts.length===3&&old.boosts.every(x=>Number.isSafeInteger(x)&&x>=0))s.boosts=old.boosts.slice();
  s.board=board(s.level,random);s.orderGoals=goals(s.level);const prev=Array(6).fill(0);prev[(s.level-1)%6]=Math.min(30,10+s.level*2);prev[(s.level+1)%6]=Math.min(30,10+s.level*2);if(s.level>=5)prev[(s.level+3)%6]=Math.min(18,6+s.level);s.goals=s.orderGoals.map((v,i)=>Math.max(0,v-Math.max(0,prev[i]-(Number(old.goals?.[i])||0))));s.levelPoints=Math.max(0,Number(old.levelPoints)||0);s.duration=duration(s.level);if(old.status==='ready'||s.goals.every(x=>x===0)){s.status='ready';s.goals=Array(6).fill(0);s.levelPoints=old.levelPoints||0}s.revision++;return s;
 }
 const remaining=(s,now=Date.now())=>s.status==='waiting'?s.duration:s.status==='playing'?Math.max(0,Math.ceil((s.deadline-now)/1000)):s.status==='ready'?s.timeBonus:0;
 function act(source,action,a=0,b=0,now=Date.now(),random=Math.random){const s=copy(source);let result,msg='',reward=0,rewardGems=0;const fail=t=>{throw Error(t)},spend=c=>{if(s.coins<c)fail('Za mało monet');s.coins-=c},round=()=>{s.board=board(s.level,random);s.orderGoals=goals(s.level);s.goals=s.orderGoals.slice();s.duration=duration(s.level);s.moves=0;s.levelPoints=0;s.status='waiting';s.deadline=0;s.timeBonus=0},out=()=>({state:s,message:msg,reward,rewardGems,special:result?.special||0,chains:result?.chains||0,steps:result?.steps||[],reshuffled:result?.reshuffled||false,serverNow:now});
  const expired=s.status==='playing'&&now>=s.deadline;if(expired){s.status='lost';s.deadline=0;s.revision++;msg='Czas minął!';if(['swap','boost_use','expire','start','serve','load'].includes(action))return out()}
  switch(action){
   case 'load':return out();
   case 'start':if(s.status!=='waiting')fail('Zamówienie już rozpoczęte');s.status='playing';s.deadline=now+s.duration*1000;msg='Przyjęto zamówienie!';break;
   case 'expire':return out();
   case 'swap':if(s.status!=='playing')fail('Najpierw przyjmij zamówienie');if(!canSwap(s.board,a,b))fail('Zamień sąsiednie potrawy');result=resolve(swapped(s.board,a,b),[],[b,a],random,s.level);if(!result.chains)fail('Ułóż co najmniej trzy takie same potrawy');s.moves++;break;
   case 'boost_use':if(s.status!=='playing'||a<1||a>3||!s.boosts[a-1])fail('Brak dostępnego bonusu');if(a===3){s.board=board(s.level,random);msg='Przemieszano potrawy'}else{if(!occupied(s.board,b))fail('Wybierz pole');let forced=[b];if(a===2)forced=Array.from({length:S},(_,i)=>i).filter(i=>occupied(s.board,i)&&Math.abs(Math.floor(i/N)-Math.floor(b/N))<=1&&Math.abs(i%N-b%N)<=1);result=resolve(s.board,forced,[],random,s.level)}s.boosts[a-1]--;break;
   case 'serve':if(s.status!=='ready')fail('Najpierw zbierz składniki zamówienia');reward=100+Math.min(s.level,1000)*22+s.kitchen*10+s.equip*5;rewardGems=1+(s.timeBonus>=30?1:0);s.coins+=reward;s.gems+=rewardGems;s.score+=s.levelPoints+200*s.level+5*s.timeBonus;s.served++;s.level++;round();msg='Zamówienie podane! Kolejny klient.';break;
   case 'retry':if(s.status!=='lost')fail('Możesz powtórzyć po upływie czasu');round();msg='Nowa próba!';break;
   case 'extra':if(s.status!=='lost'||s.gems<3)fail('Potrzeba 3 gemów');s.gems-=3;s.deadline=now+45000;s.status='playing';msg='+45 sekund!';break;
   case 'upgrade':if(s.kitchen>=6)fail('Kuchnia jest już maksymalna');spend(100*s.kitchen);s.kitchen++;s.gems+=2;s.boosts[0]++;msg='Kuchnia ulepszona! +2 gemy i łyżka';break;
   case 'buy_recipe':if(a<7||a>12||s.recipes.includes(a)||a>6+s.kitchen)fail('Potrawa jeszcze niedostępna');spend(70*(a-5));s.recipes.push(a);s.equip=a;msg='Nowe danie w menu!';break;
   case 'equip':if(!s.recipes.includes(a))fail('Najpierw kup tę potrawę');s.equip=a;msg='Zmieniono danie dnia';break;
   case 'boost_buy':if(a<1||a>3)fail('Nieznany bonus');spend([45,90,60][a-1]);s.boosts[a-1]++;msg='Kupiono pomoc kuchenną!';break;
   case 'bonus':if(a<0||a>2||now<s.bonusAt+60000)fail('Niespodzianka jeszcze niegotowa');s.bonusAt=now;if(Math.floor(random()*3)===a){s.coins+=75;s.gems+=2;msg='Złota taca! +75 monet i 2 gemy'}else{s.coins+=20;msg='+20 monet'}break;
   default:fail('Nieznana akcja');
  }
  if(result){s.board=result.board;s.goals=s.goals.map((v,i)=>Math.max(0,v-result.hits[i]));s.levelPoints+=result.points;if(s.goals.every(x=>x===0)){s.timeBonus=remaining(s,now);s.deadline=0;s.status='ready';msg='Zamówienie gotowe! Podaj wypieki klientowi.'}else if(result.chains>1){msg='Combo ×'+result.chains+'!'}else if(result.special){msg='Specjalny wypiek!'}else msg='Pyszne połączenie!'}
  s.coins=Math.min(s.coins,100000000);s.gems=Math.min(s.gems,1000000);s.revision++;
  return out();
 }
 const engine={N,S,VERSION,base,active,occupied,adjacent,canSwap,find,swapped,hint,shape,board,goals,duration,remaining,gravity,resolve,initial,migrate,valid,act};if(typeof module!=='undefined')module.exports=engine;else root.BistroMatch=engine;
})(typeof window!=='undefined'?window:globalThis);
