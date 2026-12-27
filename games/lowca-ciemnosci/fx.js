"use strict";
// Efekty walki: trafienia, krytyki, śmierć przeciwników, obrażenia bohatera. Nie zmienia obrażeń ani nagród.
(()=>{
const LEVELS=["Efekty: pełne","Efekty: słabe","Efekty: wyłączone"];
let level=load("dh.fx.v1",matchMedia("(prefers-reduced-motion: reduce)").matches?1:0);
let list=[],stains=[],shake=0,freeze=0,white=0,red=0,owner=null;
const rnd=(a,b)=>a+Math.random()*(b-a);
const add=o=>{if(list.length<420)list.push({t:0,...o})};
const reset=()=>{list=[];stains=[];shake=freeze=white=red=0};

function sparks(x,y,col,n,angle,spread,speed){
 for(let i=0;i<n;i++){const a=angle+rnd(-spread,spread),s=rnd(speed*.3,speed);add({k:"spark",x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.16,.42),col,w:rnd(1.2,3)})}
}
function hit(e,dmg,crit){
 const x=e.x,y=e.y-e.r*.6,from=Math.atan2(e.y-run.p.y,e.x-run.p.x),col=weaponId==="staff"?"#bfe4ff":"#fff0c2";
 add({k:"slash",x,y,a:from+rnd(-.9,.9)+1.57,r:e.r*(crit?2.1:1.4),life:.16,col:crit?"#ffd45e":col});
 sparks(x,y,crit?"#ffd45e":col,crit?14:6,from,.8,crit?420:260);
 if(crit){add({k:"text",x,y:y-e.r,life:.8,text:Math.round(dmg)+"!",col:"#ffd45e"});add({k:"ring",x,y,r:e.r*2.4,life:.25,col:"#ffd45e"});if(!level){shake=Math.max(shake,4);freeze=Math.max(freeze,.035)}}
}
function death(e){
 const big=e.type==="boss",mid=e.type==="mini",power=big?3:mid?2:1,x=e.x,y=e.y-e.r*.6,col=e.col||"#b9d59a";
 const from=Math.atan2(e.y-run.p.y,e.x-run.p.x);
 const art=paintedCast[e.type];
 if(art)add({k:"corpse",x,y:e.y+e.r*.66,art,size:e.r*(big?2.9:mid?3.1:3.34),side:Math.cos(from)<0?-1:1,vx:Math.cos(from)*(big?20:90),vy:Math.sin(from)*(big?20:90),life:big?1.1:.55});
 sparks(x,y,col,10*power,from,1.3,330);sparks(x,y,"#fff3d0",5*power,0,Math.PI,220);
 for(let i=0;i<6*power;i++){const a=rnd(0,6.28),s=rnd(50,190);add({k:"shard",x,y,z:rnd(5,25),vz:rnd(90,230),vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,life:rnd(.5,.9),col,r:rnd(3,6),a,spin:rnd(-12,12)})}
 add({k:"ring",x,y:e.y,r:e.r*(2.2+power),life:.35+power*.08,col,flat:true});
 add({k:"soul",x,y,life:.9+power*.2,col:"#bff8e4",r:3+power*2});
 if(stains.length>40)stains.shift();
 stains.push({x,y:e.y+e.r*.4,r:e.r*1.15,col,t:0,dots:Array.from({length:6},()=>[rnd(-1.5,1.5),rnd(-.6,.6),rnd(.1,.3)])});
 if(!level){
  shake=Math.max(shake,power===1?2.5:power*5);
  if(power>1){freeze=Math.max(freeze,big?.5:.18);white=big?.75:.4;for(let i=1;i<4;i++)add({k:"ring",x,y,r:90*i*(power-1),life:.3+i*.18,col:i%2?"#ffe2a0":col});if(run.wave>=FINAL_WAVE&&big)freeze=1.1}
 }
}
const strike0=strike;
strike=function(e,dmg,crit=false,dot=false,magic){
 const hp=e.hp,texts=floating.length;
 strike0(e,dmg,crit,dot,magic);
 if(level===2||!run||e.hp>=hp)return;
 const dealt=hp-e.hp;
 if(!dot){if(crit&&floating.length>texts)floating.splice(texts,1);hit(e,dealt,crit)}
 if(hp>0&&e.hp<=0)death(e);
};
const hurt0=hurt;
hurt=function(d){const lost=hurt0(d);if(lost>0&&level<2){red=.45;if(!level)shake=Math.max(shake,8)}return lost};
const update0=update;
update=function(dt){
 if(freeze>0&&state==="playing"){freeze-=dt;return}
 update0(dt);
};
// Ostatni boss: daj wybrzmieć animacji, zanim pojawi się ekran zwycięstwa.
const finish0=finishCampaignStage;
finishCampaignStage=function(){return freeze>0&&finalBossDefeated()?true:finish0()};

// Plamy rysowane na ziemi, pod postaciami.
const atmosphere0=drawAtmosphere;
drawAtmosphere=function(b){
 atmosphere0(b);
 if(!run||level===2)return;
 ctx.save();
 for(const s of stains){ctx.globalAlpha=.34*Math.max(0,1-Math.max(0,s.t-6)/3);ellipse(ctx,s.x,s.y,s.r,s.r*.45,s.col);for(const [dx,dy,k] of s.dots)ellipse(ctx,s.x+dx*s.r,s.y+dy*s.r,s.r*k,s.r*k*.55,s.col)}
 ctx.restore();
};
function paint(q){
 const u=q.t/q.life,a=1-u;
 ctx.save();ctx.globalAlpha=a;
 if(q.k==="spark"){ctx.globalCompositeOperation="lighter";line(ctx,q.x-q.vx*.035,q.y-q.vy*.035,q.x,q.y,q.col,q.w)}
 else if(q.k==="slash"){ctx.globalCompositeOperation="lighter";ctx.translate(q.x,q.y);ctx.rotate(q.a);const r=q.r*(.6+u*.8);poly(ctx,[[-r,0],[0,-r*.16*a],[r,0],[0,r*.16*a]],q.col);light(ctx,0,0,r,q.col,.5*a)}
 else if(q.k==="ring"){const r=q.r*(1-a*a*a);ctx.globalCompositeOperation="lighter";ellipse(ctx,q.x,q.y,r,r*(q.flat?.5:1),null,q.col,1+5*a)}
 else if(q.k==="corpse"){ctx.translate(q.x,q.y);ctx.rotate(q.side*u*1.35);ctx.scale(1+u*.15,1-u*.55);paintActor(ctx,q.art,q.size,Math.max(0,.2-q.t))}
 else if(q.k==="shard"){ctx.translate(q.x,q.y-q.z);ctx.rotate(q.a+q.spin*q.t);ctx.globalAlpha=Math.min(1,a*2);poly(ctx,[[-q.r,0],[0,-q.r*.7],[q.r,q.r*.4]],q.col,"#10201b",1)}
 else if(q.k==="soul"){ctx.globalCompositeOperation="lighter";const x=q.x+Math.sin(q.t*9)*7,y=q.y-u*70;light(ctx,x,y,q.r*5,q.col,.7*a);ellipse(ctx,x,y,q.r*a,q.r*1.5*a,"#fff")}
 else if(q.k==="text"){const s=u<.2?14+u*60:26;ctx.globalAlpha=Math.min(1,a*2.5);ctx.font="900 "+s+"px system-ui";ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="#3a1b08";ctx.strokeText(q.text,q.x,q.y-u*34);ctx.fillStyle=q.col;ctx.fillText(q.text,q.x,q.y-u*34)}
 ctx.restore();
}
function step(dt){
 for(const q of list){q.t+=dt;
  if(q.k==="spark"){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.9;q.vy*=.9}
  if(q.k==="corpse"){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.92;q.vy*=.92}
  if(q.k==="shard"){q.vz-=600*dt;q.z+=q.vz*dt;if(q.z<0){q.z=0;q.vz*=-.4;q.vx*=.7;q.vy*=.7}q.x+=q.vx*dt;q.y+=q.vy*dt}
 }
 list=list.filter(q=>q.t<q.life);
 for(const s of stains)s.t+=dt;stains=stains.filter(s=>s.t<9);
 shake*=Math.pow(.002,dt);white=Math.max(0,white-dt*3);red=Math.max(0,red-dt*1.4);
}
const render0=render;
render=function(dt){
 if(run!==owner){reset();owner=run}
 const moving=run&&(state==="playing"||state==="ended");
 ctx.save();
 if(shake>.3&&state==="playing"&&!terrainDirty){ctx.translate(W/2+rnd(-shake,shake),H/2+rnd(-shake,shake));ctx.scale(1.025,1.025);ctx.translate(-W/2,-H/2)}
 render0(dt);
 if(run){if(moving)step(dt);for(const q of list)paint(q)}
 ctx.restore();
 if(!run)return;
 if(white>0){ctx.save();ctx.globalAlpha=white*.6;ctx.fillStyle="#fff6dd";ctx.fillRect(0,0,W,H);ctx.restore()}
 if(red>0){ctx.save();ctx.globalAlpha=red;const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.65);g.addColorStop(0,"rgba(190,20,30,0)");g.addColorStop(1,"rgb(190,20,30)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}
};
const button=document.createElement("button");button.type="button";button.id="fxLevel";
const label=()=>{button.textContent="✨";button.title=LEVELS[level]+" (kliknij, aby zmienić)";button.setAttribute("aria-label",LEVELS[level]);button.style.opacity=level===2?".4":level===1?".7":"1"};
button.onclick=()=>{level=(level+1)%3;save("dh.fx.v1",level);if(level)reset();label();toast(LEVELS[level].toUpperCase());button.blur()};
label();$("gameframe").append(button);
})();
