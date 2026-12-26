"use strict";
const paintedCast = Object.create(null);
const castNames = "portrait stalker brute spitter wisp boss mini ghost boar spider silver mercury fumes magma hound phoenix skeleton spikes diamond necromancer tormented vampire imp devil thorn staff twin bow".split(" ");
const castSizes = [[156,151],[146,156],[156,139],[156,120],[146,156],[156,147],[156,150],[156,148],[156,124],[156,131],[156,136],[156,131],[156,152],[156,124],[156,124],[150,156],[156,127],[156,142],[156,115],[156,134],[146,156],[156,145],[144,156],[156,139],[156,150],[149,156],[156,131],[156,149]];
const castAtlas = new Image();
castAtlas.onload = () => {
 castNames.forEach((name,i)=>{
  const [w,h]=castSizes[i], sprite=document.createElement("canvas");
  sprite.width=w;sprite.height=h;
  const g=sprite.getContext("2d");
  g.drawImage(castAtlas,i%7*160+2,Math.floor(i/7)*160+2,w,h,0,0,w,h);
  const flash=document.createElement("canvas");
  flash.width=w;flash.height=h;
  const f=flash.getContext("2d");
  f.drawImage(sprite,0,0);f.globalCompositeOperation="source-in";f.fillStyle="#fff0d6";f.fillRect(0,0,w,h);
  paintedCast[name]={sprite,flash,w,h};
 });
 paintedCast.shard=paintedCast.skeleton;
 const portrait=document.getElementById("portrait").getContext("2d");
 portrait.clearRect(0,0,100,100);
 portrait.drawImage(paintedCast.portrait.sprite,-31,-3,152,148);
};
window.addEventListener("DOMContentLoaded",()=>{castAtlas.src="cast.webp?v=15"});
const floatingCast=new Set(["ghost","silver","wisp","fumes","phoenix","tormented","imp"]);
function paintActor(c,s,size,hit){
 const k=size/Math.max(s.w,s.h),w=k*s.w,h=k*s.h;
 c.drawImage(s.sprite,-w/2,-h,w,h);
 if(hit>0){c.save();c.globalAlpha*=Math.min(.7,hit*5);c.drawImage(s.flash,-w/2,-h,w,h);c.restore()}
 return h;
}
function paintRanger(c,p,scale,flip,bob,step){
 if(movingRanger(c,p,flip))return true;
 const s=paintedCast[weaponId];if(!s)return false;
 const release=(p.fired||0)/.15;
 c.save();c.scale(flip,1);c.translate(-release*2,15-bob*1.6);
 c.rotate(step*.009-release*.045+(p.dash>0?.14:0));
 if(gearTint.armor)light(c,-5,-34,40,gearTint.armor,.28);
 if(gearTint.helmet)light(c,0,-53,18,gearTint.helmet,.25);
 paintActor(c,s,70,p.hit);
 const tone=gearTint.weapon||getWeapon().color;
 if(gearTint.weapon||release)light(c,23,-38,18,tone,.22+release*.38);
 c.restore();
 if(release){
  const x=Math.cos(p.a),y=Math.sin(p.a);
  light(c,30*x,-18+25*y,20,tone,.5*release);
  line(c,20*x,-18+17*y,39*x,-18+33*y,tone,1.8*release);
 }
 return true;
}
function paintCreature(e,flip){
 const s=paintedCast[e.type];if(!s)return false;
 const {x,y,r,type}=e,t=e.t||clock,air=floatingCast.has(type);
 const moving=state==="playing"&&e.speed>0&&!e.windup;
 const stride=moving?Math.sin(t*(6+e.speed*.035)):0;
 const size=r*(type==="boss"?2.9:type==="mini"?3.1:3.34);
 const base=y+r*.66-(air?7+Math.sin(t*4)*3:Math.abs(stride)*2);
 ctx.save();ctx.translate(x,base);ctx.scale(flip,1);
 if(type==="ghost")ctx.globalAlpha*=.78;
 if(type!=="spikes")ctx.rotate(e.windup>0?-.12:e.hit>0?-.08:stride*.046);
 if(air||e.windup>0)light(ctx,0,-r,2*r,e.windup>0?"#ff8b38":e.col,.24);
 const h=paintActor(ctx,s,size,e.hit);
 ctx.restore();
 if(e.hp<e.max&&type!=="boss"&&type!=="mini"){
  const top=base-h-6;
  ctx.fillStyle="#101b18";ctx.fillRect(x-r,top,r*2,4);
  ctx.fillStyle=e.col;ctx.fillRect(x-r,top,r*2*clamp(e.hp/e.max,0,1),4);
 }
 return true;
}
