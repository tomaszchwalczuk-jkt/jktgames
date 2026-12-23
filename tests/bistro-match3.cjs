const assert=require('node:assert/strict'),E=require('../games/bistro/match-engine.js');
const counts=new Set(),masks=new Set(),now=12345678;
for(let level=1;level<=3;level++){
 const mask=Array.from({length:81},(_,i)=>E.active(i,level));masks.add(mask.join(''));counts.add(mask.filter(Boolean).length);
 for(let i=0;i<81;i++)assert.equal(mask[i],mask[80-i],'180 degree symmetry');
 for(let i=0;i<81;i++)assert.equal(mask[i],mask[Math.floor(i/9)*9+8-i%9],'horizontal symmetry');
 for(let test=0;test<100;test++){
  let s=E.initial();s.level=level;s.board=E.board(level);s.goals=E.goals(level);s.orderGoals=s.goals.slice();
  assert.equal(s.board.length,81);assert.equal(E.find(s.board).length,0);assert.ok(E.hint(s.board));assert.ok(E.valid(s));
  s=E.act(s,'start',0,0,now).state;assert.ok(s.deadline>now);const [a,b]=E.hint(s.board);const result=E.act(s,'swap',a,b,now+1000);assert.equal(result.state.moves,1);assert.ok(result.state.levelPoints>0);assert.ok(E.valid(result.state));assert.equal(E.find(result.state.board).length,0);assert.ok(E.hint(result.state.board));assert.equal(result.state.deadline,s.deadline);
  let visual=E.swapped(s.board,a,b);
  for(const step of result.steps){
   const old=visual.slice(),working=old.slice(),cleared=new Set(step.cleared.map(x=>x-1));for(const i of cleared){assert.ok(old[i]>0);working[i]=0}
   if(step.kept)working[step.kept[0]-1]=step.kept[1];
   const before=working.slice(),ends=new Set(),starts=new Set();
   for(const [from,to] of step.falls){assert.ok(mask[to-1]);assert.ok(!ends.has(to));ends.add(to);if(from){assert.ok(before[from-1]>0);assert.equal((from-1)%9,(to-1)%9);assert.ok(to>from);assert.ok(!starts.has(from));starts.add(from);working[from-1]=0}}
   for(const [from,to] of step.falls)working[to-1]=from?before[from-1]:step.board[to-1];
   assert.deepEqual(working,step.board,'every frame exactly reproducible with removed/moved/new tiles, no stationary change');
   for(let i=0;i<81;i++)if(!mask[i])assert.equal(step.board[i],-1);
   visual=step.board;
  }
  if(!result.reshuffled)assert.deepEqual(visual,result.state.board);
 }
}
assert.equal(masks.size,3);assert.ok([...counts].every(x=>x>49));assert.equal(E.goals(10).filter(Boolean).join(','),'25,20,30'); // rotated three types, 75 total
let s=E.initial();assert.equal(s.status,'waiting');assert.equal(E.remaining(s,now),s.duration);assert.throws(()=>E.act(s,'swap',0,80,now),/przyjmij/);
s=E.act(s,'start',0,0,now).state;assert.throws(()=>E.act(s,'swap',0,1,now),/sąsiednie/);assert.throws(()=>E.act(s,'serve',0,0,now),/składniki/);
let q=E.board(1);const middle=4*9;q.splice(middle,5,1,1,1,1,1);const combo=E.resolve(q,[],[middle+2],Math.random,1);assert.equal(combo.special,2);assert.ok(combo.hits[0]>=4);
q=E.board(1);q[40]=11;const stripe=E.resolve(q,[40],[],Math.random,1);assert.ok(stripe.hits.reduce((a,b)=>a+b)>=9);
const booster=E.act(s,'boost_use',1,40,now);assert.equal(booster.state.boosts[0],1);assert.equal(booster.state.moves,s.moves);
s=E.act(s,'upgrade',0,0,now).state;assert.equal(s.kitchen,2);assert.equal(s.coins,60);
s.coins=1000;s=E.act(s,'buy_recipe',7,0,now).state;assert.equal(s.equip,7);assert.ok(s.recipes.includes(7));
const expired=E.act(s,'swap',...E.hint(s.board),s.deadline+1);assert.equal(expired.state.status,'lost');assert.deepEqual(expired.state.board,s.board);assert.equal(expired.state.moves,s.moves);
const extra=E.act(expired.state,'extra',0,0,s.deadline+1);assert.equal(extra.state.deadline,s.deadline+45001);assert.equal(extra.state.gems,s.gems-3);assert.deepEqual(extra.state.goals,s.goals);
const retry=E.act(expired.state,'retry',0,0,now);assert.equal(retry.state.status,'waiting');assert.deepEqual(retry.state.goals,E.goals(s.level));
s.status='ready';s.goals=Array(6).fill(0);s.levelPoints=500;s.timeBonus=50;const win=E.act(s,'serve',0,0,now);assert.equal(win.state.level,2);assert.equal(win.state.served,1);assert.ok(win.state.score>0);assert.ok(win.reward>0);assert.equal(win.state.status,'waiting');assert.ok(E.valid(win.state));assert.equal(win.rewardGems,2);
const legacy={...s,board:Array(49).fill(1),level:5,version:undefined,coins:900,score:4000,served:4,status:'playing',goals:[0,0,0,0,15,0],levelPoints:84};
const migrated=E.migrate(legacy);assert.ok(E.valid(migrated));assert.equal(migrated.level,5);assert.equal(migrated.coins,900);assert.equal(migrated.score,4000);assert.equal(migrated.served,4);assert.equal(migrated.levelPoints,84);assert.equal(migrated.status,'waiting');
const ready=E.migrate({...legacy,status:'ready'});assert.equal(ready.status,'ready');assert.ok(ready.goals.every(x=>x===0));
console.log('PASS: 300 boards, symmetric masks, legal moves, exact tile movement replay, gravity, timed start/expiry/extension, order counts, reward progression, special tiles, old save migration.');
