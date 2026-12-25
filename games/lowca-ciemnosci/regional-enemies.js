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
 phoenix:{r:19,hp:79,speed:96,damage:16,col:"#ffc751",label:"Feniks",art:"wisp"}
};
const regionPools=[["ghost","boar","spider"],["silver","mercury","fumes"],["magma","hound","phoenix"]];
function regionalPool(stage){const b=stageBiome(stage);return (stage<60&&b<3)?regionPools[b]:null}
function hazards(){return run.hazards||(run.hazards=[])}
function addHazard(type,x,y,r,damage,extra={}){
 const list=hazards();if(list.length>=100)return;
 list.push({type,x,y,r,damage,life:10,delay:0,...extra})
}
function tickRegional(dt){
 const p=run.p;
 for(const k of ["stun","confuse","poison"])p[k]=Math.max(0,(p[k]||0)-dt);
 p.webbed=false;
 for(const h of hazards()){
  h.life-=dt;if(h.life<=0)continue;
  if(h.delay>0){h.delay-=dt;if(h.delay>0)continue}
  const d=distance(h,p);
  if(h.type==="gas"){
   if(d<h.r+p.r&&!run.mods.god&&p.dash<=0){if(h.effect==="stun"){p.stun=Math.max(p.stun,1.5);p.dash=0}else p.confuse=Math.max(p.confuse,3);hurt(h.damage)}
   burst(h.x,h.y,"#b5eb62",22,150);h.life=0;
  }else if(d<h.r+p.r){
   if(h.type==="web")p.webbed=true;
   if(h.type==="slime"){p.poison=.8;hurt(h.damage*.65)}
  }
  if(state==="ended")break;
 }
 run.hazards=hazards().filter(h=>h.life>0);
}
function regionalAttack(e,p,dt){
 if(!regionalConfigs[e.type])return undefined;
 e.cd-=dt;const d=distance(e,p),a=Math.atan2(p.y-e.y,p.x-e.x),factor=e.attackFactor||1;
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
   }
   e.cd=2.6*factor;
  }
  return {angle:e.chargeAngle,mult:0};
 }
 if(e.cd<=0){
  if(e.type==="spider"){addHazard("web",e.x,e.y,36,0);e.cd=2.8*factor}
  else if(e.type==="mercury"){addHazard("slime",e.x,e.y,29,e.damage);e.cd=1.6*factor}
  else if(e.type==="fumes"){addHazard("gas",random(50,W-50),random(70,H-40),58,e.damage,{life:1.25,delay:1.1,effect:Math.random()<.5?"stun":"confuse"});e.cd=2.8*factor}
  else if(["boar","silver","magma","hound"].includes(e.type)&&d<({boar:330,silver:440,magma:480,hound:210}[e.type])&&!lineBlocked(e,p)){
   e.chargeAngle=a;e.windup=e.type==="boar"?.7:.55;return {angle:a,mult:0}
  }
 }
 if(e.type==="silver"||e.type==="magma"||e.type==="fumes")return {angle:a+(d<190?Math.PI*.75:0),mult:d<190?.65:1};
 return null;
}
function regionalDamage(e,dmg,dot,magic){return e.type==="ghost"&&!dot&&!magic?dmg*.5:dmg}
function revivePhoenix(e,rng=Math.random){
 if(e.type!=="phoenix"||e.revived||rng()>=.3)return false;
 e.revived=true;e.hp=e.max;e.burn=0;e.burnTick=0;e.spawn=1.5;e.cd=1.5;burst(e.x,e.y,"#ffd76c",25,130);return true
}
function drawHazards(){
 for(const h of hazards()){
  const col=h.type==="web"?"#dce4e4":h.type==="slime"?"#8bdb74":"#e6f67d";
  ellipse(ctx,h.x,h.y,h.r,h.r,h.type==="web"?"#dce4e42b":h.type==="slime"?"#70933d66":"#b9d23b44",col,h.type==="gas"?3:1.5);
  if(h.type==="web"){for(let j=0;j<8;j++){const a=j*tau/8;line(ctx,h.x,h.y,h.x+Math.cos(a)*h.r,h.y+Math.sin(a)*h.r,col,1)}for(let f of [.33,.66])ellipse(ctx,h.x,h.y,h.r*f,h.r*f,null,col,1)}
  if(h.type==="gas")ellipse(ctx,h.x,h.y,h.r*Math.max(.1,h.delay/1.1),h.r*Math.max(.1,h.delay/1.1),null,"#ffdf67",3)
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
 if(e.hp<e.max){ctx.fillStyle="#151918";ctx.fillRect(e.x-e.r,e.y-e.r*1.8,e.r*2,4);ctx.fillStyle=e.col;ctx.fillRect(e.x-e.r,e.y-e.r*1.8,e.r*2*clamp(e.hp/e.max,0,1),4)}
 ctx.fillStyle=e.col;ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText(conf.label,e.x,e.y+e.r+15);
 return true
}
