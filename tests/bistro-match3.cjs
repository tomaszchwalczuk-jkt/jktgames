const assert=require('node:assert/strict'),E=require('../games/bistro/match-engine.js');
for(let i=0;i<200;i++){
 const s=E.initial();assert.equal(s.board.length,49);assert.equal(E.find(s.board).length,0);assert.ok(E.hint(s.board));assert.ok(E.valid(s));
 const [a,b]=E.hint(s.board),r=E.act(s,'swap',a,b);assert.equal(r.state.moves,23);assert.ok(r.state.levelPoints>0);assert.ok(E.valid(r.state));assert.equal(E.find(r.state.board).length,0);assert.ok(E.hint(r.state.board));
}
let s=E.initial();assert.throws(()=>E.act(s,'swap',0,48),/sąsiednie/);assert.throws(()=>E.act(s,'serve'),/składniki/);
let q=E.board();q.splice(0,5,1,1,1,1,1);const combo=E.resolve(q,[],[2]);assert.equal(combo.special,2);assert.ok(combo.hits[0]>=4);
q=E.board();q[0]=11;const stripe=E.resolve(q,[0]);assert.ok(stripe.hits.reduce((a,b)=>a+b)>=7);
const booster=E.act(s,'boost_use',1,0);assert.equal(booster.state.boosts[0],1);assert.equal(booster.state.moves,s.moves);
s=E.act(s,'upgrade').state;assert.equal(s.kitchen,2);assert.equal(s.coins,60);
s.coins=1000;s=E.act(s,'buy_recipe',7).state;assert.equal(s.equip,7);assert.ok(s.recipes.includes(7));
s.status='ready';s.goals=Array(6).fill(0);s.levelPoints=500;const win=E.act(s,'serve');assert.equal(win.state.level,2);assert.equal(win.state.served,1);assert.ok(win.state.score>0);assert.ok(win.reward>0);
s=win.state;s.status='lost';s.moves=0;assert.equal(E.act(s,'extra').state.moves,5);assert.equal(E.act(s,'retry').state.level,2);
console.log('PASS: 200 initial boards, legal swaps, cascades, special tiles, boosts, recipes, upgrade, level rewards, retry and invalid actions.');
