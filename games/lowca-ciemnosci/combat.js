"use strict";
// Campaign termination and projectile simulation. All delays use the game clock.
const FINAL_WAVE=20, MINI_WAVE=10;
const WAVE_CLEAR_DELAY=1.35;
function salvoPattern(count,delay=.10){
 count=Math.max(1,Math.floor(count));
 // Odd: one centre arrow. Even: two staggered centre arrows.
 let pattern=[{offset:0,delay:0}],sidePairs=Math.floor((count-1)/2);
 if(count%2===0)pattern.push({offset:0,delay});
 for(let i=1;i<=sidePairs;i++){let offset=Math.min(.68,.19*i);pattern.push({offset:-offset,delay:0},{offset,delay:0})}
 return pattern;
}
function makeBolt(angle,target){
 let p=run.p,w=run.weapon,kind=weaponId,spd=w.speed;
 let b={x:p.x+Math.cos(angle)*19,y:p.y+Math.sin(angle)*19,vx:Math.cos(angle)*spd,vy:Math.sin(angle)*spd,
  speed:spd,r:kind==="staff"?7:4,life:1.55+(p.homing?1.05:0)+(p.bounces||0)*.88,damage:p.damage,color:w.color,pierce:p.pierce,
  hit:new Set(),kind,homing:p.homing||0,bounces:p.bounces||0,target:target||null,trail:[],trailClock:0,ricochet:false};
 bullets.push(b);p.fired=.15;
 burst(b.x,b.y,w.color,3,32);return b
}
function shootSalvo(target){
 let p=run.p,a=Math.atan2(target.y-p.y,target.x-p.x);p.a=a;
 let count=(weaponId==="twin"?2:1)+p.extra,delay=Math.min(.115,Math.max(.06,.40/p.rate));
 let pattern=salvoPattern(count,delay);
 for(let shot of pattern){
  if(shot.delay===0)makeBolt(a+shot.offset,target);
  else run.salvos.push({left:shot.delay,a:a+shot.offset,offset:shot.offset,target});
 }
 return count%2===0?delay:0
}
function updateSalvos(dt){
 for(let q of run.salvos){q.left-=dt;if(q.left<=0&&!q.done){
  // The committed follow-up retains the same central aim. Correct only for
  // a still-living original target that has moved between the two releases.
  let target=q.target;
  let a=q.a;
  if(target&&target.hp>0&&!lineBlocked(run.p,target))a=Math.atan2(target.y-run.p.y,target.x-run.p.x)+q.offset;
  makeBolt(a,target);q.done=true
 }}
 run.salvos=run.salvos.filter(s=>!s.done)
}
function validBoltTarget(b,e){return !!e&&e.hp>0&&e.spawn<=0&&!b.hit.has(e)}
function seekTarget(b){
 let near=null,nearD=Infinity,visible=null,visD=Infinity;
 for(let e of enemies){if(!validBoltTarget(b,e))continue;let d=distance(b,e);if(d<nearD){nearD=d;near=e}if(d<visD&&!lineBlocked(b,e)){visD=d;visible=e}}
 return visible||near;
}
function turnBolt(b,dt){
 if(!b.homing)return;
 if(!validBoltTarget(b,b.target))b.target=seekTarget(b);
 if(!b.target)return;
 let angle=Math.atan2(b.vy,b.vx),want=Math.atan2(b.target.y-b.y,b.target.x-b.x);
 let diff=Math.atan2(Math.sin(want-angle),Math.cos(want-angle));
 // Stronger attraction at short distance prevents circles around a target.
 let distanceToTarget=distance(b,b.target),speed=b.speed||Math.hypot(b.vx,b.vy),maxTurn=(6.3+2.7*b.homing+Math.min(10,95/Math.max(8,distanceToTarget)))*dt;
 angle+=clamp(diff,-maxTurn,maxTurn);b.vx=Math.cos(angle)*speed;b.vy=Math.sin(angle)*speed
}
// Earliest point of intersection along a segment with a circle, or Infinity.
function segmentCircleTime(x1,y1,x2,y2,cx,cy,r){
 let dx=x2-x1,dy=y2-y1,fx=x1-cx,fy=y1-cy,A=dx*dx+dy*dy,C=fx*fx+fy*fy-r*r;
 if(C<=0)return 0;if(A<1e-8)return Infinity;
 let B=2*(fx*dx+fy*dy),D=B*B-4*A*C;if(D<0)return Infinity;
 let t=(-B-Math.sqrt(D))/(2*A);return t>=0&&t<=1?t:Infinity
}
function stepBolt(b,dt){
 if(b.life<=0)return;
 b.life-=dt;if(b.life<=0)return;
 turnBolt(b,dt);
 b.trailClock+=dt;if((b.homing||b.bounces||b.ricochet)&&b.trailClock>=.018){b.trail.push({x:b.x,y:b.y});if(b.trail.length>11)b.trail.shift();b.trailClock=0}
 const left=23+b.r,right=W-23-b.r,top=39+b.r,bottom=H-17-b.r;
 let x1=b.x=clamp(b.x,left,right),y1=b.y=clamp(b.y,top,bottom),dx=b.vx*dt,dy=b.vy*dt;
 let tx=dx>0?(right-x1)/dx:dx<0?(left-x1)/dx:Infinity,ty=dy>0?(bottom-y1)/dy:dy<0?(top-y1)/dy:Infinity;
 let wallTime=Math.min(tx,ty),hasWall=wallTime>=0&&wallTime<=1,t=hasWall?wallTime:1;
 let x2=x1+dx*t,y2=y1+dy*t;
 let events=[];
 for(let o of worldObstacles()){let hit=segmentCircleTime(x1,y1,x2,y2,o.x,o.y,o.r+b.r*.55);if(Number.isFinite(hit))events.push({t:hit,obstacle:o})}
 for(let e of enemies){if(!validBoltTarget(b,e))continue;let hit=segmentCircleTime(x1,y1,x2,y2,e.x,e.y,e.r+b.r);if(Number.isFinite(hit))events.push({t:hit,e})}
 const thorn=thornImpact(b,x1,y1,x2,y2);if(thorn)events.push(thorn);
 events.sort((a,c)=>a.t-c.t||(a.obstacle?-1:1));
 for(let hit of events){
  let x=x1+(x2-x1)*hit.t,y=y1+(y2-y1)*hit.t;b.x=x;b.y=y;
  if(hit.thorn){reflectThorn(b,hit.thorn,x,y);return}
  if(hit.obstacle){b.life=0;burst(x,y,"#c1bba4",5,65);return}
  let e=hit.e;if(!validBoltTarget(b,e))continue;
  b.hit.add(e);let crit=Math.random()<run.p.crit;strike(e,b.damage*(crit?2:1),crit);
  if(b.kind==="staff")for(let o of enemies){if(o!==e&&o.hp>0&&distance(e,o)<75)strike(o,b.damage*.35)}
  if(b.pierce<=0){b.life=0;return}
  b.pierce--;
  if(b.homing){b.target=seekTarget(b);if(b.target)b.life=Math.max(b.life,1.55);}
 }
 b.x=x2;b.y=y2;
 if(hasWall){
  if(b.bounces<=0){b.life=0;return}
  // A corner is one bounce, with both axes reflected.
  if(Math.abs(tx-wallTime)<.00001)b.vx=-b.vx;
  if(Math.abs(ty-wallTime)<.00001)b.vy=-b.vy;
  b.bounces--;b.ricochet=true;
  b.x=clamp(b.x,left+.05,right-.05);b.y=clamp(b.y,top+.05,bottom-.05);
  b.trail.push({x:b.x,y:b.y});burst(b.x,b.y,"#a0e9fa",8,100);
 }
}
function finalBossDefeated(){
 return run.finalBossExpected>0&&run.finalBossKills>=run.finalBossExpected;
}
function finishCampaignStage(){
 if(!run||run.settled||state!=="playing"||!finalBossDefeated()||run.pending.length||enemies.some(e=>e.hp>0))return false;
 run.wave=FINAL_WAVE;run.clearedWaves=run.testOnly?Math.min(FINAL_WAVE,run.clearedWaves+1):FINAL_WAVE;
 run.salvos=[];bullets=[];enemyShots=[];for(const d of drops)collectCrystal(d,run.p);drops=[];run.victory=true;
 updateHud();endRun();return true
}
function advanceWave(){
 if(!run||run.settled||state!=="playing"||run.pending.length||enemies.some(e=>e.hp>0))return;
 // Never increment beyond the cap. A completed final wave settles exactly once.
 if(run.wave>=FINAL_WAVE){
  run.wave=FINAL_WAVE;
  if(finishCampaignStage())return;
  // Defensive recovery if a final boss was lost without a recorded kill.
  spawnWave();return;
 }
 run.clearedWaves=Math.min(FINAL_WAVE-1,run.clearedWaves+1);
 run.wave=Math.min(FINAL_WAVE,run.wave+1);
 run.salvos=[];bullets=[];enemyShots=[];spawnWave();saveWaveCheckpoint();
}

