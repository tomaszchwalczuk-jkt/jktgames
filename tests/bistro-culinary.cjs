const assert=require('node:assert/strict'),E=require('../games/bistro/match-engine.js');
const now=12345678, center=40;
const grid=()=>Array.from({length:81},(_,i)=>E.active(i,1)?1+(Math.floor(i/9)+i%9)%6:-1);
function pair(a,b,from=39,to=40){
 let q=grid();q[from]=a;q[to]=b;assert.ok(E.specialPair(q,from,to));assert.ok(E.legal(q,from,to));
 const s=E.swapped(q,from,to),p=E.pairArea(s,from,to);
 const res=E.resolve(s,[],[to,from],Math.random,1,[from,to]);assert.deepEqual(new Set(res.steps[0].cleared.map(x=>x-1)),new Set(p.forced));assert.equal(res.combo,p.combo);
 return {p,res};
}
for(const [a,b,area,combo] of [[11,22,27,'bomb-horizontal'],[31,22,27,'bomb-vertical'],[21,22,25,'bomb-bomb'],[11,32,17,'cross'],[11,12,17,'cross']]){
 const {p}=pair(a,b);assert.equal(p.forced.length,area);assert.equal(p.combo,combo)
}
const vertical=grid();for(const i of [13,22,31,40])vertical[i]=4;vertical[4]=2;vertical[49]=2;vertical[30]=2;vertical[32]=2;assert.equal(E.runKind(vertical,31),3);
const horizontal=grid();for(const i of [39,40,41,42])horizontal[i]=5;horizontal[38]=2;horizontal[43]=2;horizontal[31]=2;horizontal[49]=2;assert.equal(E.runKind(horizontal,40),1);
const v=grid();v[40]=31;const rr=E.resolve(v,[40],[],Math.random,1);assert.deepEqual(new Set(rr.steps[0].cleared.map(x=>x-1)),new Set([4,13,22,31,40,49,58,67,76]));
let s=E.initial();s.served=3;s.level=4;s.board=E.board(4);s.status='ready';s.goals=Array(6).fill(0);s.timeBonus=100;
const before=E.orderReward(s),win=E.act(s,'serve',0,0,now);assert.equal(win.reward,before.total);assert.ok(win.client>0&&win.tip>0);assert.equal(win.state.critic,true);
s=E.act(win.state,'start',0,0,now).state;assert.equal(s.deadline,0);assert.equal(E.remaining(s,now+1e10),30);
let a=E.act(s,'swap',...E.hint(s.board),now+1e10);assert.equal(a.state.moves,1);assert.equal(a.state.status,'playing');s=a.state;
s.moves=29;s.goals=[100,100,100,100,100,100];a=E.act(s,'boost_use',3,0,now+1e10);assert.equal(a.state.status,'lost');assert.equal(a.state.moves,30);assert.throws(()=>E.act(a.state,'house',0,0,now),/Przedłużenie/);
s.status='ready';s.goals=Array(6).fill(0);a=E.act(s,'serve',0,0,now);assert.equal(a.star,1);assert.equal(a.state.stars,1);assert.equal(a.state.critic,false);assert.equal(a.tip,0);assert.ok(a.client>0);assert.equal(E.orderReward(a.state).base,Math.floor((100+a.state.level*22+a.state.kitchen*10+a.state.equip*5)*1.1));
s=E.act(E.initial(),'start',0,0,now).state;assert.throws(()=>E.act(s,'house',0,0,now),/Przedłużenie/);
s.deadline=now+10000;const savedGoals=s.goals.slice();a=E.act(s,'house',0,0,now);assert.equal(a.state.deadline,now+40000);assert.equal(a.state.onHouse,true);assert.deepEqual(a.state.goals,savedGoals);assert.throws(()=>E.act(a.state,'house',0,0,now+40001),/Przedłużenie/);
s=a.state;s.status='ready';s.goals=Array(6).fill(0);s.timeBonus=99;a=E.act(s,'serve',0,0,now);assert.equal(a.client,0);assert.equal(a.tip,0);assert.equal(a.reward,a.baseReward);assert.equal(a.state.onHouse,false);
s=E.act(E.initial(),'start',0,0,now).state;s.deadline=now-1;a=E.act(s,'house',0,0,now);assert.equal(a.state.deadline,now+30000);
const v2={...E.initial(),version:2,coins:99,score:200,served:4,level:5,board:E.board(5)};delete v2.stars;delete v2.critic;delete v2.onHouse;
const migrated=E.migrate(v2);assert.equal(migrated.critic,true);assert.equal(migrated.coins,99);assert.deepEqual(migrated.board,v2.board);assert.equal(migrated.score,200);assert.equal(E.migrate({...v2,status:'playing',deadline:now+10000}).critic,false);
console.log('PASS: 5 special combinations, exact area, vertical stripe, critic 30 actions, permanent star, extra payment and tip, one-use company extension, v2 preservation.');
