'use strict';
(function(root){
 const N=7,S=N*N,base=t=>t%10,copy=s=>JSON.parse(JSON.stringify(s));
 const adjacent=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<S&&b>=0&&b<S&&Math.abs(Math.floor(a/N)-Math.floor(b/N))+Math.abs(a%N-b%N)===1;
 function find(b){const m=new Set();for(let i=0;i<S;i++){const a=base(b[i]);if(!a)continue;if(i%N<=N-3&&base(b[i+1])===a&&base(b[i+2])===a){m.add(i);m.add(i+1);m.add(i+2)}if(i<S-2*N&&base(b[i+N])===a&&base(b[i+2*N])===a){m.add(i);m.add(i+N);m.add(i+2*N)}}return [...m].sort((a,b)=>a-b)}
 function swapped(b,a,c){const q=b.slice();[q[a],q[c]]=[q[c],q[a]];return q}
 function hint(b){for(let i=0;i<S;i++)for(const j of [i+1,i+N])if(adjacent(i,j)&&base(b[i])!==base(b[j])&&find(swapped(b,i,j)).length)return [i,j];return null}
 const food=random=>1+Math.floor(random()*6);
 function board(random=Math.random){for(let tries=0;tries<200;tries++){const q=Array(S).fill(0);for(let i=0;i<S;i++){let choices=[1,2,3,4,5,6];if(i%N>=2&&q[i-1]===q[i-2])choices=choices.filter(t=>t!==q[i-1]);if(i>=2*N&&q[i-N]===q[i-2*N])choices=choices.filter(t=>t!==q[i-N]);q[i]=choices[Math.floor(random()*choices.length)]}if(hint(q))return q}throw Error('Nie udało się przygotować planszy')}
 function goals(l){const g=Array(6).fill(0);g[(l-1)%6]=Math.min(30,10+l*2);g[(l+1)%6]=Math.min(30,10+l*2);if(l>=5)g[(l+3)%6]=Math.min(18,6+l);return g}
 function resolve(b,forced=[],preferred=[],random=Math.random){let q=b.slice(),hits=Array(6).fill(0),points=0,chains=0,special=0,steps=[];
  while(chains<20){const m=chains===0&&forced.length?forced:find(q);if(!m.length)break;chains++;let keep=-1,keepValue=0;
   if(chains===1&&!forced.length&&m.length>=4){keep=preferred.find(i=>m.includes(i)&&q[i]<10)??-1;if(keep>=0){keepValue=base(q[keep])+(m.length>=5?20:10);special=Math.floor(keepValue/10)}}
   const z=new Set(m);for(const i of z)if(q[i]>=10){for(let j=0;j<S;j++)if(q[i]<20&&Math.floor(i/N)===Math.floor(j/N)||q[i]>=20&&Math.abs(Math.floor(i/N)-Math.floor(j/N))<=1&&Math.abs(i%N-j%N)<=1)z.add(j)}
   if(keep>=0)z.delete(keep);for(const i of z){const v=base(q[i]);if(v>=1&&v<=6)hits[v-1]++;q[i]=0;points+=10*Math.min(chains,4)}
   if(keep>=0)q[keep]=keepValue;
   for(let c=0;c<N;c++){let write=N-1;for(let r=N-1;r>=0;r--){const i=r*N+c;if(q[i]){const j=write*N+c;q[j]=q[i];if(i!==j)q[i]=0;write--}}for(let r=0;r<=write;r++)q[r*N+c]=food(random)}
   steps.push({cleared:[...z].map(i=>i+1),board:q.slice()});
  }
  if(chains&&(find(q).length||!hint(q)))q=board(random);
  return {board:q,hits,points,chains,special,steps}
 }
 const initial=()=>({board:board(),goals:goals(1),level:1,kitchen:1,coins:160,gems:8,moves:24,score:0,served:0,levelPoints:0,revision:0,status:'playing',boosts:[2,1,1],recipes:[1,2,3,4,5,6],equip:1,bonusAt:0});
 function valid(s){return !!(s&&Array.isArray(s.board)&&s.board.length===S&&s.board.every(t=>Number.isInteger(t)&&base(t)>=1&&base(t)<=6&&t<30)&&Array.isArray(s.goals)&&s.goals.length===6&&s.goals.every(x=>Number.isInteger(x)&&x>=0)&&Array.isArray(s.boosts)&&s.boosts.length===3&&s.boosts.every(x=>Number.isInteger(x)&&x>=0)&&Array.isArray(s.recipes)&&s.recipes.includes(s.equip)&&['playing','ready','lost'].includes(s.status)&&['level','kitchen','coins','gems','moves','score','served','levelPoints','revision','bonusAt'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.level>=1&&s.kitchen>=1&&s.kitchen<=6)}
 function act(source,action,a=0,b=0,now=Date.now(),random=Math.random){const s=copy(source);let result,msg='',reward=0,rewardGems=0;const fail=t=>{throw Error(t)},spend=c=>{if(s.coins<c)fail('Za mało monet');s.coins-=c},round=()=>{s.board=board(random);s.goals=goals(s.level);s.moves=Math.max(20,25-Math.min(5,Math.floor(s.level/4)));s.levelPoints=0;s.status='playing'};
  switch(action){
   case 'swap':if(s.status!=='playing'||s.moves<=0)fail('Zakończ ten poziom');if(!adjacent(a,b))fail('Zamień sąsiednie potrawy');result=resolve(swapped(s.board,a,b),[],[b,a],random);if(!result.chains)fail('Ułóż co najmniej trzy takie same potrawy');s.moves--;break;
   case 'boost_use':if(s.status!=='playing'||a<1||a>3||!s.boosts[a-1])fail('Brak dostępnego bonusu');if(a===3){s.board=board(random);msg='Przemieszano potrawy'}else{if(!Number.isInteger(b)||b<0||b>=S)fail('Wybierz pole');let forced=[b];if(a===2)forced=Array.from({length:S},(_,i)=>i).filter(i=>Math.abs(Math.floor(i/N)-Math.floor(b/N))<=1&&Math.abs(i%N-b%N)<=1);result=resolve(s.board,forced,[],random)}s.boosts[a-1]--;break;
   case 'serve':if(s.status!=='ready')fail('Najpierw zbierz składniki zamówienia');reward=100+Math.min(s.level,1000)*22+s.kitchen*10+s.equip*5;rewardGems=1+(s.moves>=5?1:0);s.coins+=reward;s.gems+=rewardGems;s.score+=s.levelPoints+200*s.level+15*s.moves;s.served++;s.level++;round();msg='Zamówienie podane! Kolejny poziom.';break;
   case 'retry':if(s.status!=='lost')fail('Możesz powtórzyć po wyczerpaniu ruchów');round();msg='Nowa próba!';break;
   case 'extra':if(s.status!=='lost'||s.gems<3)fail('Potrzeba 3 gemów');s.gems-=3;s.moves=5;s.status='playing';msg='+5 ruchów!';break;
   case 'upgrade':if(s.kitchen>=6)fail('Kuchnia jest już maksymalna');spend(100*s.kitchen);s.kitchen++;s.gems+=2;s.boosts[0]++;msg='Kuchnia ulepszona! +2 gemy i łyżka';break;
   case 'buy_recipe':if(a<7||a>12||s.recipes.includes(a)||a>6+s.kitchen)fail('Potrawa jeszcze niedostępna');spend(70*(a-5));s.recipes.push(a);s.equip=a;msg='Nowe danie w menu!';break;
   case 'equip':if(!s.recipes.includes(a))fail('Najpierw kup tę potrawę');s.equip=a;msg='Zmieniono danie dnia';break;
   case 'boost_buy':if(a<1||a>3)fail('Nieznany bonus');spend([45,90,60][a-1]);s.boosts[a-1]++;msg='Kupiono pomoc kuchenną!';break;
   case 'bonus':if(a<0||a>2||now<s.bonusAt+60000)fail('Niespodzianka jeszcze niegotowa');s.bonusAt=now;if(Math.floor(random()*3)===a){s.coins+=75;s.gems+=2;msg='Złota taca! +75 monet i 2 gemy'}else{ s.coins+=20;msg='+20 monet'}break;
   default:fail('Nieznana akcja');
  }
  if(result){s.board=result.board;s.goals=s.goals.map((v,i)=>Math.max(0,v-result.hits[i]));s.levelPoints+=result.points;if(s.goals.every(x=>x===0)){s.status='ready';msg='Składniki gotowe! Podaj zamówienie.'}else if(s.moves<=0){s.status='lost';msg='Koniec ruchów!'}else if(result.chains>1){msg='Combo ×'+result.chains+'!'}else if(result.special){msg='Specjalny składnik!'}else msg='Pyszne połączenie!'}
  s.coins=Math.min(s.coins,100000000);s.gems=Math.min(s.gems,1000000);s.revision++;
  return {state:s,message:msg,reward,rewardGems,special:result?.special||0,chains:result?.chains||0,steps:result?.steps||[]};
 }
 const engine={N,S,base,adjacent,find,swapped,hint,board,goals,resolve,initial,valid,act};if(typeof module!=='undefined')module.exports=engine;else root.BistroMatch=engine;
})(typeof window!=='undefined'?window:globalThis);
