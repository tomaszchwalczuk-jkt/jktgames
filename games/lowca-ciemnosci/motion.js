"use strict";
// Keep transient animation data out of profiles and wave checkpoints.
const poses=new WeakMap(),frames=[],sheet=new Image();
const frameSizes=[[124,116],[102,124],[113,124],[124,107],[101,124],[109,124],[93,124],[92,124],[91,124],[90,124],[88,124],[88,124],[91,124],[83,124],[81,124],[100,124],[83,124],[80,124],[124,79],[124,96],[124,103],[123,124],[124,120],[112,124],[100,124],[124,86],[112,124],[108,124],[110,124],[100,124]];
sheet.onload=()=>{
 frameSizes.forEach(([w,h],i)=>{
  const sprite=document.createElement("canvas"),flash=document.createElement("canvas");
  sprite.width=flash.width=w;sprite.height=flash.height=h;
  sprite.getContext("2d").drawImage(sheet,i%6*128+2,Math.floor(i/6)*128+2,w,h,0,0,w,h);
  const c=flash.getContext("2d");c.drawImage(sprite,0,0);c.globalCompositeOperation="source-in";
  c.fillStyle="#ffead2";c.fillRect(0,0,w,h);
  frames.push({sprite,flash,w,h});
 });
};
sheet.src="motion.webp?v=16";
function trackRanger(p,x,y,m,dt){
 let a=poses.get(p);
 if(!a){a={phase:0,dx:1,dy:0,travel:0,slide:0};poses.set(p,a)}
 const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);
 a.running=(m.moving||p.dash>0)&&d>.01&&!(p.stun>0);
 if(a.running){
  a.dx=dx/d;a.dy=dy/d;a.travel+=d;a.slide=0;
  a.phase=(a.phase+Math.min(d/90,dt*4))%1;
 }else{
  if(a.travel>9&&!p.stun&&!run.between){
   a.slide=.28;
   burst(p.x-a.dx*9,p.y+9-a.dy*9,"#d4bf93",6,45);
  }
  a.travel=0;a.slide=p.stun>0?0:Math.max(0,a.slide-dt);
 }
}
function triumph(c,t){
 const i=t<.11?0:t<.21?1:t<.45?2:t<.6?3:t<.7?4:t<.8?5:t<1?6:7;
 const rise=clamp((t-.1)/.35,0,1),jump=22*4*rise*(1-rise);
 const pulse=clamp((t-.44)/.5,0,1);
 c.save();
 light(c,0,-28,56,"#ffd778",.18+.25*Math.sin(t*2.2));
 if(pulse>0&&pulse<1){
  c.save();c.globalAlpha=1-pulse;
  ellipse(c,0,0,10+55*pulse,4+20*pulse,null,"#ffdf84",2);
  for(let j=0;j<12;j++){
   const angle=j*2.4,r=22+pulse*47;
   ellipse(c,r*Math.cos(angle),-15+r*.6*Math.sin(angle)-pulse*15,1.3,2.1,"#fff4ab");
  }
  c.restore();
 }
 c.translate(0,-jump);
 paintActor(c,frames[22+i],[55,64,69,55,57,62,64,71][i],0);
 c.restore();
}
function victoryBadge(){
 if(!frames.length)return;
 const badge=document.createElement("canvas");
 badge.width=288;badge.height=204;badge.style.cssText="display:block;width:144px;height:102px;margin:auto";
 screen.prepend(badge);
 const c=badge.getContext("2d"),start=performance.now();
 function animate(now){
  if(!badge.isConnected)return;
  const t=(now-start)/1000;
  c.setTransform(2,0,0,2,144,184);c.clearRect(-72,-92,144,102);
  triumph(c,Math.min(1.3,t));
  if(t<1.3)requestAnimationFrame(animate);
 }
 requestAnimationFrame(animate);
}
function movingRanger(c,p,flip){
 const a=poses.get(p);
 if(!a||frames.length!==30||p.stun>0)return false;
 c.save();
 if(a.running){
  const side=Math.abs(a.dx)>=Math.abs(a.dy)*.82;
  const n=Math.floor(a.phase*6),row=side?0:a.dy>0?6:12;
  const lift=2*Math.sin(a.phase*2*Math.PI)**2;
  c.translate(-a.dx*5,15-a.dy*5-lift);
  c.scale(side?(a.dx<0?-1:1):1,1);
  if(!side)c.rotate(a.dx*.15);
  if(gearTint.armor)light(c,0,-32,41,gearTint.armor,.27);
  paintActor(c,frames[row+n],side?64:62,p.hit);
 }else if(run.between>0){
  c.translate(0,15);c.scale(flip,1);triumph(c,run.between);
 }else if(a.slide>0){
  const u=1-a.slide/.28,i=Math.min(3,Math.floor(u*4));
  const offset=5-11*(1-u)**3-5*u**4;
  c.translate(a.dx*offset,15+a.dy*offset);
  c.scale(a.dx<0?-1:1,1);
  for(let j=0;j<4;j++){
   c.save();c.globalAlpha=(1-u)*.55;
   ellipse(c,-12-j*6-u*14,-2-j*1.6,3+u*5,2+u*3,"#dfc99e");c.restore();
  }
  if(i===3&&paintedCast[weaponId]){
   c.save();c.rotate((1-u)*.74);paintActor(c,paintedCast[weaponId],62+32*(u-.75),p.hit);c.restore();
  }else paintActor(c,frames[18+i],[68,59,61,62][i],p.hit);
  if(p.fired>0){
   const angle=(a.dx<0?Math.PI-p.a:p.a);
   light(c,Math.cos(angle)*25,-20+Math.sin(angle)*20,20,getWeapon().color,p.fired*3);
  }
 }else{c.restore();return false}
 c.restore();return true;
}
