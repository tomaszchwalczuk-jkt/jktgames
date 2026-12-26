"use strict";
const regionalConfigs={
 ghost:{r:15,hp:53,speed:82,damage:12,col:"#b5e8e3",label:"Duch",art:"wisp"},
 boar:{r:22,hp:92,speed:76,damage:19,col:"#b39871",label:"Dziki szarżownik",art:"brute"},
 spider:{r:17,hp:56,speed:86,damage:12,col:"#cab7a2",label:"Pająk",art:"stalker"},
 silver:{r:17,hp:65,speed:72,damage:14,col:"#d5e7f2",label:"Dusza Srebra",art:"wisp"},
 mercury:{r:17,hp:72,speed:82,damage:13,col:"#9cbcb7",label:"Rtęciowy Gnom",art:"stalker"},
 fumes:{r:16,hp:55,speed:52,damage:12,col:"#a2db62",label:"Toksyczne Wyziewy",art:"wisp"},
 magma:{r:23,hp:115,speed:52,damage:19,col:"#ff7338",label:"Magmowy Golem",art:"brute"},
 hound:{r:19,hp:72,speed:108,damage:16,col:"#f2a04c",label:"Ognisty Ogar",art:"stalker"},
 phoenix:{r:19,hp:79,speed:96,damage:16,col:"#ffc751",label:"Feniks",art:"wisp"},
 skeleton:{r:20,hp:105,speed:83,damage:18,col:"#b8b2f3",label:"Kryształowy Szkielet",art:"stalker"},
 shard:{r:13,hp:42,speed:108,damage:10,col:"#d2c8ff",label:"Odłamek szkieletu",art:"stalker"},
 spikes:{r:20,hp:95,speed:0,damage:18,col:"#bd8efb",label:"Stalagmity i stalaktyty",art:"brute"},
 diamond:{r:23,hp:148,speed:63,damage:23,col:"#9deaff",label:"Diamentowy Rycerz",art:"brute"},
 necromancer:{r:19,hp:102,speed:67,damage:19,col:"#b19cdd",label:"Nekromanta",art:"spitter"},
 tormented:{r:16,hp:74,speed:104,damage:17,col:"#a6dde6",label:"Zgnębiona Dusza",art:"wisp"},
 vampire:{r:20,hp:110,speed:96,damage:21,col:"#e47b9a",label:"Wampir",art:"stalker"},
 imp:{r:17,hp:108,speed:125,damage:20,col:"#fa855d",label:"Diablik",art:"stalker"},
 devil:{r:23,hp:150,speed:0,damage:26,col:"#ff654f",label:"Diabeł",art:"brute"},
 thorn:{r:20,hp:116,speed:49,damage:22,col:"#ce96e0",label:"Cierniowa Dusza",art:"wisp"}
};
const regionPools=[["ghost","boar","spider"],["silver","mercury","fumes"],["magma","hound","phoenix"],["skeleton","spikes","diamond"],["necromancer","tormented","vampire"],["imp","devil","thorn"]];
const lateFoes=[
 ["legion","Legionista","brute","#ffda86",155,65,215,3.8,"🛡"],
 ["pilum","Oszczepnik","spitter","#ffb065",98,78,485,3.2,"➶"],
 ["oracle","Wyrocznia","wisp","#79ffe1",85,69,420,5,"✚"],
 ["ram","Piekielny Taran","brute","#ff5936",148,86,315,4,"♈"],
 ["cinder","Siewca Popiołu","spitter","#ffc560",104,73,495,4.6,"♨"],
 ["ember","Żarłacz Iskier","stalker","#ff9950",96,101,255,3.7,"✹"],
 ["eclipse","Zaćmienie","wisp","#bc98ff",102,71,390,5,"☾"],
 ["weaver","Tkacz Nocy","spitter","#799fff",110,82,450,4,"✧"],
 ["reaper","Żniwiarz","stalker","#edabff",118,94,340,3.6,"❯"],
 ["warden","Bastion","brute","#80e8ff",168,59,335,5,"♜"],
 ["ballista","Kusznik Cytadeli","spitter","#ff87af",115,76,540,3.9,"➳"],
 ["regent","Czarny Regent","wisp","#ffe394",136,77,460,4.5,"♛"]
];
for(const [type,label,art,col,hp,speed,range,period,sigil] of lateFoes){
 regionalConfigs[type]={label,art,col,hp,speed,range,period,sigil,r:art==="brute"?23:18,damage:art==="brute"?24:19};
}
for(let i=0;i<lateFoes.length;i+=3)regionPools.push(lateFoes.slice(i,i+3).map(row=>row[0]));
function regionalPool(stage){return regionPools[stage<120?stageBiome(stage):Math.floor(stage/CHAPTER_SIZE)]??null}

function lateAttack(e,p,dt,d,a,factor){
 if(e.charge>0){e.charge=Math.max(0,e.charge-dt);return {angle:e.chargeAngle,mult:3.7}}
 if(e.windup>0){
  e.windup=Math.max(0,e.windup-dt);
  const ang=e.chargeAngle;
  if(e.windup>0)return {angle:ang,mult:0};
  e.cd=e.period*factor;
  const shot=(offset,speed,r=6,opts={})=>fireEnemy(e,ang+offset,speed,r,{color:e.col,...opts});
  switch(e.type){
   case "legion":for(const i of [-1,0,1])shot(i*.36,295,8,{life:.52,spear:true});break;
   case "pilum":shot(0,365,6,{spear:true});shot(0,205,6,{spear:true});break;
   case "oracle":{
    const ally=enemies.filter(o=>o!==e&&o.hp>0&&!o.spawn&&o.hp<o.max&&regionalConfigs[o.type]&&o.type!=="oracle"&&distance(o,e)<235&&!lineBlocked(e,o)).sort((u,v)=>u.hp/u.max-v.hp/v.max)[0];
    if(ally)healEnemy(ally,ally.max*.12);else shot(0,225);break;
   }
   case "ram":addHazard("flame",e.x,e.y,43,e.damage,{life:3});e.charge=.58;break;
   case "cinder":for(const i of [-1,0,1])addHazard("flame",e.mark.x+Math.sin(ang)*i*73,e.mark.y-Math.cos(ang)*i*73,34,e.damage,{life:2.6});break;
   case "ember":for(let i=0;i<8;i++)shot(i*tau/8,184,5,{life:1.55,fire:true});break;
   case "eclipse":addHazard("gas",e.mark.x,e.mark.y,55,e.damage,{life:.15,effect:"confuse"});break;
   case "weaver":addHazard("web",e.mark.x,e.mark.y,49,0,{life:3});shot(0,200);break;
   case "reaper":for(const side of [-1,1])fireCurved(e,e.mark,side,245);break;
   case "warden":addCrystalWall(e,e.mark);shot(0,210,10);break;
   case "ballista":for(const i of [-1,0,1])shot(i*.15,370,5,{spear:true});break;
   case "regent":addHazard("thornRing",e.x,e.y,28,e.damage,{life:1.35,maxR:225,oldR:28});break;
  }
  return {angle:ang,mult:0};
 }
 if(e.cd<=0&&d<=e.range&&!lineBlocked(e,p)){
  e.mark={x:p.x,y:p.y};e.chargeAngle=a;e.windup=.9;
  return {angle:a,mult:0};
 }
 if(e.art==="brute"||e.type==="ember")return null;
 return {angle:a+(d<175?2.45:d<295?e.flank*1.35:0),mult:d<295?.72:1};
}
function drawLateSign(e){
 ctx.save();
 const {x,y,r,col}=e;
 ctx.fillStyle=col;ctx.textAlign="center";ctx.font="bold 17px system-ui";
 ctx.fillText(e.sigil,x,y-r*1.8-3);
 if(e.windup>0){
  const a=e.chargeAngle,m=e.mark,c="#ff4559";
  ctx.globalAlpha=.72+.22*Math.sin(clock*10);
  if(["cinder","eclipse","weaver"].includes(e.type)){
   const n=e.type==="cinder"?1:0;
   for(let i=-n;i<=n;i++)ellipse(ctx,m.x+Math.sin(a)*i*73,m.y-Math.cos(a)*i*73,n?34:e.type==="weaver"?49:55,n?34:e.type==="weaver"?49:55,"#ff334433",c,3);
  }else if(["ember","regent","oracle"].includes(e.type))ellipse(ctx,x,y,r+12,r+12,null,e.type==="oracle"?col:c,3);
  else{
   const spread=e.type==="ballista"?.15:e.type==="legion"?.36:0;
   for(const offset of spread?[-spread,0,spread]:[0]){
    const len=e.type==="ram"?e.speed*3.7*.58:e.range;
    line(ctx,x,y,x+Math.cos(a+offset)*len,y+Math.sin(a+offset)*len,c,2);
   }
  }
 }
 ctx.restore();
}
function hazards(){return run.hazards||(run.hazards=[])}
function addHazard(type,x,y,r,damage,extra={}){
 const list=hazards();if(list.length>=100)return;
 const h={type,x,y,r,damage,life:10,delay:0,...extra};list.push(h);return h
}
function worldObstacles(){return run?.crystalWalls?.length?obstacles.concat(run.crystalWalls):obstacles}
function addCrystalWall(e,p){
 const a=Math.atan2(p.y-e.y,p.x-e.x),cx=e.x+Math.cos(a)*95,cy=e.y+Math.sin(a)*95;
 let remaining=24-hazards().filter(h=>h.type==="barrier").length;if(remaining<=0)return;
 const existing=worldObstacles().slice();
 for(let j=-1;j<=1&&remaining>0;j++){
  const h={x:cx-Math.sin(a)*j*37,y:cy+Math.cos(a)*j*37,r:22};
  if(h.x<45||h.x>W-45||h.y<65||h.y>H-45||distance(h,p)<h.r+p.r+12||enemies.some(o=>o.hp>0&&distance(h,o)<h.r+o.r+5)||existing.some(o=>distance(h,o)<h.r+o.r+3))continue;
  const wall=addHazard("barrier",h.x,h.y,h.r,0,{life:8});if(wall){(run.crystalWalls||(run.crystalWalls=[])).push(wall);remaining--}
 }
}
function randomHazardPoint(){return {x:random(55,W-55),y:random(75,H-55)}}
function healEnemy(e,amount){if(e&&e.hp>0&&amount>0){e.hp=Math.min(e.max,e.hp+amount);burst(e.x,e.y,"#e45b91",5,40)}}
function stealHealth(e,damage){const actual=hurt(damage);if(actual>0){healEnemy(e,actual);run.p.drained=.8}return actual}
function splitSkeleton(e){
 if(e.type!=="skeleton")return false;
 for(const side of [-1,1]){
  const c=regionalConfigs.shard,r=c.r,a=(e.a||0)+side*Math.PI/2;
  const max=e.max*.42,child={...e,...c,type:"shard",x:e.x+Math.cos(a)*(r+7),y:e.y+Math.sin(a)*(r+7),max,hp:max,damage:e.damage*.58,speed:e.speed*1.25,spawn:.5,cd:1,windup:0,charge:0,burn:0,burnTick:0,rewardFactor:(e.rewardFactor??1)*.5};
  collide(child);enemies.push(child);
 }
 burst(e.x,e.y,e.col,20,115);return true
}
function callMinion(e){
 if(enemies.length>=96||enemies.filter(x=>x.hp>0&&x.summoner===e).length>=3)return false;
 const type=pick(regionPools.slice(0,4).flat());
 if(!spawnEnemy(type))return false;
 const child=enemies[enemies.length-1];child.summoner=e;child.rewardFactor=0;child.hp=child.max*=.65;child.damage*=.75;return true
}
function tickRegional(dt){
 const p=run.p;
 for(const k of ["stun","confuse","poison","drained","burningZone"])p[k]=Math.max(0,(p[k]||0)-dt);
 p.webbed=false;
 for(const h of hazards()){
  h.life-=dt;if(h.life<=0)continue;
  if(h.delay>0){h.delay-=dt;if(h.delay>0)continue}
  const d=distance(h,p);
  if(h.type==="barrier"||h.type==="telegraph")continue;
  if(h.type==="thornRing"){
   h.oldR=h.r;h.r=Math.min(h.maxR,h.r+dt*155);
   if(!h.hitPlayer&&d+p.r>=h.oldR-8&&d-p.r<=h.r+8){if(hurt(h.damage)>0)h.hitPlayer=true}
  }else if(h.type==="crystalSpike"){
   if(d<h.r+p.r&&p.dash<=0&&!run.mods.god){p.stun=Math.max(p.stun||0,2);p.dash=0;hurt(h.damage)}
   burst(h.x,h.y,"#c4b8ff",16,110);h.type="spentSpike";h.life=.55
  }else if(h.type==="gas"){
   if(d<h.r+p.r&&!run.mods.god&&p.dash<=0){if(h.effect==="stun"){p.stun=Math.max(p.stun,1.5);p.dash=0}else p.confuse=Math.max(p.confuse,3);hurt(h.damage)}
   burst(h.x,h.y,"#b5eb62",22,150);h.life=0;
  }else if(d<h.r+p.r){
   if(h.type==="web")p.webbed=true;
   if(h.type==="slime"){p.poison=.8;hurt(h.damage*.65)}
   if(h.type==="flame"){p.burningZone=.8;hurt(h.damage*.65)}
  }
  if(state==="ended")break;
 }
 run.hazards=hazards().filter(h=>h.life>0);run.crystalWalls=run.hazards.filter(h=>h.type==="barrier");
}
function regionalAttack(e,p,dt){
 if(!regionalConfigs[e.type])return undefined;
 e.cd-=dt;const d=distance(e,p),a=Math.atan2(p.y-e.y,p.x-e.x),factor=e.attackFactor||1;
 if(e.sigil)return lateAttack(e,p,dt,d,a,factor);
 if(e.type==="devil"&&!e.initialFlame){e.initialFlame=true;addHazard("flame",e.x,e.y,54,e.damage)}
 if(e.type==="necromancer"){
  e.summonCd=(e.summonCd??8)-dt;if(e.summonCd<=0){callMinion(e);e.summonCd=8}
 }
 if(e.type==="thorn"){
  e.thornCd=(e.thornCd??4)-dt;if(e.thornCd<=0){addHazard("thornRing",e.x,e.y,e.r+8,e.damage,{life:1.55,delay:0,maxR:225,oldR:e.r+8});e.thornCd=4}
 }
 if(e.type==="boar"&&e.charge>0){e.charge=Math.max(0,e.charge-dt);return {angle:e.chargeAngle,mult:4.2}}
 if(e.windup>0){
  e.windup=Math.max(0,e.windup-dt);
  if(e.windup===0){
   const ang=e.chargeAngle;
   switch(e.type){
    case "boar":e.charge=.65;e.chargeHit=false;e.cd=3.1*factor;return {angle:ang,mult:4.2};
    case "silver":for(let i=-2;i<=2;i++)fireEnemy(e,ang+i*.24,235,5,{color:"#d5f1ff"});break;
    case "magma":fireEnemy(e,ang,175,13,{fire:true,split:1,color:"#ffc563"});break;
    case "hound":for(let i=-2;i<=2;i++)fireEnemy(e,ang+i*.19,260,8,{fire:true,life:.65,damage:e.damage*.72});break;
    case "diamond":fireEnemy(e,ang,350,6,{spear:true,color:"#beefff"});addCrystalWall(e,p);break;
    case "necromancer":fireEnemy(e,ang,235,7,{color:"#bca3ff"});break;
    case "tormented":fireEnemy(e,ang,260,6,{color:"#96e8e0"});break;
    case "vampire":for(let j of [-1,1])fireEnemy(e,ang+j*.35,220,7,{bat:true,owner:e,life:2.6,color:"#df719e"});break;
    case "imp":fireCurved(e,{x:p.x,y:p.y},e.flank||1,270);break;
    case "devil":if(e.teleport){e.x=e.teleport.x;e.y=e.teleport.y;e.teleport=null;collide(e);addHazard("flame",e.x,e.y,54,e.damage);burst(e.x,e.y,"#fc6036",20,110)}fireCurved(e,p,e.flank||1,245);break;
    case "thorn":fireEnemy(e,ang,228,7,{color:"#d5a5fa"});break;
   }
   e.cd=(e.type==="devil"?3.8:e.type==="imp"?1.8:2.6)*factor;
  }
  return {angle:e.chargeAngle,mult:0};
 }
 if(e.cd<=0){
  if(e.type==="spikes"){for(let j=0;j<2;j++){const h=randomHazardPoint();addHazard("crystalSpike",h.x,h.y,37,e.damage,{life:1.9,delay:1.1})}e.cd=3.1*factor}
  else if(e.type==="devil"){const point=findSpawnPoint(e,run.spawnIndex||0);if(point){e.teleport=point;e.chargeAngle=a;e.windup=.85;addHazard("telegraph",point.x,point.y,54,0,{life:.85});return {angle:a,mult:0}}e.cd=.6}
  else if(e.type==="spider"){addHazard("web",e.x,e.y,36,0);e.cd=2.8*factor}
  else if(e.type==="mercury"){addHazard("slime",e.x,e.y,29,e.damage);e.cd=1.6*factor}
  else if(e.type==="fumes"){addHazard("gas",random(50,W-50),random(70,H-40),58,e.damage,{life:1.25,delay:1.1,effect:Math.random()<.5?"stun":"confuse"});e.cd=2.8*factor}
  else if(["boar","silver","magma","hound","diamond","necromancer","tormented","vampire","imp","thorn"].includes(e.type)&&d<({boar:330,silver:440,magma:480,hound:210,diamond:480,necromancer:520,tormented:400,vampire:450,imp:520,thorn:460}[e.type])&&!lineBlocked(e,p)){
   e.chargeAngle=a;e.windup=e.type==="boar"?.7:.55;return {angle:a,mult:0}
  }
 }
 if(e.type==="spikes"||e.type==="devil")return {angle:a,mult:0};
 if(["silver","magma","fumes","necromancer","diamond","thorn"].includes(e.type))return {angle:a+(d<190?Math.PI*.75:0),mult:d<190?.65:1};
 return null;
}
function regionalDamage(e,dmg,dot,magic){return e.type==="ghost"&&!dot&&!magic?dmg*.5:["imp","devil"].includes(e.type)?dmg*.8:dmg}
function revivePhoenix(e,rng=Math.random){
 if(e.type!=="phoenix"||e.revived||rng()>=.3)return false;
 e.revived=true;e.hp=e.max;e.burn=0;e.burnTick=0;e.spawn=1.5;e.cd=1.5;burst(e.x,e.y,"#ffd76c",25,130);return true
}
// The incoming bolt meets the swept annulus; no reflection of bolts entirely
// inside its inner radius. Reflected shots are hostile once only.
function thornImpact(b,x1,y1,x2,y2){
 let best=null;
 for(const h of hazards()){
  if(h.type!=="thornRing"||h.life<=0)continue;
  const outer=h.r+8+b.r,inner=Math.max(0,(h.oldR??h.r)-8-b.r),d=Math.hypot(x1-h.x,y1-h.y);
  let t=Infinity;
  if(d>=inner)t=segmentCircleTime(x1,y1,x2,y2,h.x,h.y,outer);
  else{
   const dx=x2-x1,dy=y2-y1,fx=x1-h.x,fy=y1-h.y,A=dx*dx+dy*dy,B=2*(fx*dx+fy*dy),C=fx*fx+fy*fy-inner*inner,D=B*B-4*A*C;
   if(A>0&&D>=0){const u=(-B+Math.sqrt(D))/(2*A);if(u>=0&&u<=1)t=u}
  }
  if(Number.isFinite(t)&&(!best||t<best.t))best={t,thorn:h};
 }
 return best
}
function reflectThorn(b,h,x,y){
 const d=Math.hypot(x-h.x,y-h.y)||1,nx=(x-h.x)/d,ny=(y-h.y)/d,dot=b.vx*nx+b.vy*ny;
 const a=Math.atan2(b.vy-2*dot*ny,b.vx-2*dot*nx);
 if(enemyShots.length<360)enemyShots.push({x,y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,r:5,life:1.5,damage:Math.min(b.damage*.35,h.damage),color:"#ff97ac",reflected:true});
 b.life=0;burst(x,y,"#ff97ac",8,80)
}
function drawHazards(){
 for(const h of hazards()){
  const dangerous=h.type!=="web"&&h.type!=="barrier",blink=.78+.22*Math.sin(clock*5);
  const col=dangerous?"#ff4e55":h.type==="web"?"#dce4e4":"#9deaff";
  ctx.save();ctx.globalAlpha=dangerous?blink:1;
  if(h.type==="barrier"||h.type==="spentSpike"){
   for(let j=-1;j<=1;j++)poly(ctx,[[h.x+j*11-8,h.y+8],[h.x+j*11,h.y-26-8*(1-Math.abs(j))],[h.x+j*11+8,h.y+8]],h.type==="barrier"?"#79cce5":"#bc9dff",col,2)
  }else if(h.type==="thornRing"){
   ellipse(ctx,h.x,h.y,h.r,h.r,null,col,4);
   const count=24;for(let j=0;j<count;j++){let a=j*tau/count;const pt=(r,b)=>[h.x+Math.cos(b)*r,h.y+Math.sin(b)*r];poly(ctx,[pt(h.r-5,a-.05),pt(h.r+12,a),pt(h.r-5,a+.05)],"#bd567d",col,1.3)}
  }else{
   ellipse(ctx,h.x,h.y,h.r,h.r,h.type==="web"?"#dce4e42b":"#d52e3b52",col,dangerous?3:1.5);
   if(h.type==="web"){for(let j=0;j<8;j++){const a=j*tau/8;line(ctx,h.x,h.y,h.x+Math.cos(a)*h.r,h.y+Math.sin(a)*h.r,col,1)}for(let f of [.33,.66])ellipse(ctx,h.x,h.y,h.r*f,h.r*f,null,col,1)}
   if(h.type==="gas"||h.type==="crystalSpike")ellipse(ctx,h.x,h.y,h.r*Math.max(.1,h.delay/1.1),h.r*Math.max(.1,h.delay/1.1),null,"#ffc5a0",3);
   if(h.type==="flame")for(let j=0;j<5;j++){const a=j*tau/5+h.life*.3,x=h.x+Math.cos(a)*h.r*.56,y=h.y+Math.sin(a)*h.r*.56;poly(ctx,[[x-5,y+5],[x,y-12-Math.sin(clock*7+j)*5],[x+5,y+5]],"#ff9b40")}
  }
  ctx.restore();
 }
}
function drawRegionalEnemy(e){
 const conf=regionalConfigs[e.type];if(!conf)return false;
 ctx.save();if(e.type==="ghost")ctx.globalAlpha=.65;
 // Existing character renderer supplies consistent depth/detail; distinct silhouettes below.
 if(["spider","boar","hound","phoenix"].includes(e.type)){
  ctx.translate(e.x,e.y);ctx.rotate(e.a||0);const r=e.r, t=e.t||0;
  if(e.type==="spider"){for(let i=0;i<4;i++)for(let side of [-1,1]){let x=(i-1.5)*r*.45,y=side*r*.5;line(ctx,x,y,x-r*.35+Math.sin(t*8+i)*3,side*r*1.35,"#c0ada4",3)}ellipse(ctx,-r*.25,0,r*.8,r*.62,"#564340",e.col,2);ellipse(ctx,r*.55,0,r*.5,r*.45,"#776052");ellipse(ctx,r*.83,-4,2,2,"#f44");ellipse(ctx,r*.83,4,2,2,"#f44")}
  else if(e.type==="phoenix"){light(ctx,0,0,r*2,"#ff862b",.45);let w=r*(1.2+.3*Math.sin(t*8));for(let side of [-1,1])poly(ctx,[[r*.4,0],[-r*.5,side*w],[-r*1.4,side*w*.7],[-r*.6,side*r*.25]],"#ff9b24","#ffe58c",2);ellipse(ctx,0,0,r*.8,r*.36,"#f75b25");poly(ctx,[[-r*.5,0],[-r*1.7,-r*.5],[-r*1.4,0],[-r*1.7,r*.5]],"#ffbb39");ellipse(ctx,r*.65,0,r*.4,r*.3,"#ffe09b")}
  else{ellipse(ctx,-r*.35,0,r,r*.65,e.type==="boar"?"#795d42":"#a83f22",e.col,2);for(let i of [-1,1])for(let j of [-1,1])line(ctx,i*r*.5,j*r*.45,i*r*.5+Math.sin(t*8+i*j)*5,j*r*.85,"#432d29",5);ellipse(ctx,r*.65,0,r*.58,r*.46,e.type==="boar"?"#a28258":"#e2602c");for(let j of [-1,1])poly(ctx,[[r*.75,j*r*.26],[r*1.3,j*r*.53],[r*1.1,j*r*.13]],e.type==="boar"?"#f1dfb8":"#ffbd42");ellipse(ctx,r*.9,-r*.15,2,2,"#ffe466")}
  ctx.restore();
 }else{drawMonsterThreeQuarter({...e,type:conf.art});ctx.restore()}
 if(["skeleton","shard","diamond","spikes","necromancer","vampire","imp","devil","thorn","tormented"].includes(e.type)){
  const r=e.r,x=e.x,y=e.y;ctx.save();
  if(["skeleton","shard","spikes","diamond"].includes(e.type)){for(let j=-1;j<=1;j++){let xx=x+j*r*.53;poly(ctx,[[xx-5,y-r*.4],[xx,y-r*1.85+Math.abs(j)*8],[xx+6,y-r*.4]],e.col,"#e7ebff",1.3)}}
  if(e.type==="necromancer")line(ctx,x-r,y-r*.1,x-r,y-r*2.15,"#be94ff",4);
  if(e.type==="vampire"){poly(ctx,[[x-r*.5,y-r],[x-r*1.7,y+r*.3],[x,y+r*.1],[x+r*1.7,y+r*.3],[x+r*.5,y-r]],"#661e3d",e.col,1)}
  if(["imp","devil"].includes(e.type)){for(let i of [-1,1])poly(ctx,[[x+i*r*.3,y-r],[x+i*r*.85,y-r*2],[x+i*r*.8,y-r*.7]],"#f6664e","#ffbd88",1)}
  if(e.type==="thorn"){for(let j=0;j<8;j++){let a=j*tau/8;line(ctx,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,x+Math.cos(a)*r*1.35,y+Math.sin(a)*r*1.35,e.col,2)}}
  if(e.type==="tormented")ellipse(ctx,x,y-r*.6,r*.36,r*.47,null,"#d4f4ff",2);
  ctx.restore();
 }
 if(e.sigil)drawLateSign(e);
 if(e.hp<e.max){ctx.fillStyle="#151918";ctx.fillRect(e.x-e.r,e.y-e.r*1.8,e.r*2,4);ctx.fillStyle=e.col;ctx.fillRect(e.x-e.r,e.y-e.r*1.8,e.r*2*clamp(e.hp/e.max,0,1),4)}
 ctx.fillStyle=e.col;ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText(conf.label,e.x,e.y+e.r+15);
 return true
}
