"use strict";
// Original 2D illustrations, drawn from a three-quarter angle. Positions remain
// in the original gameplay coordinate system; height is visual, not collision.
function tinted(hex,m){
 let n=parseInt(String(hex).replace("#","").slice(0,6),16);if(!Number.isFinite(n))n=0x9ab9a5;
 let ch=i=>clamp(Math.round(((n>>i)&255)*m),0,255).toString(16).padStart(2,"0");
 return "#"+ch(16)+ch(8)+ch(0)
}
function gradient(c,x1,y1,x2,y2,stops){let g=c.createLinearGradient(x1,y1,x2,y2);for(let [pos,col] of stops)g.addColorStop(pos,col);return g}
function shape(c,fill,stroke,width,fn){c.beginPath();fn(c);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function strokeCurve(c,col,width,fn){c.beginPath();fn(c);c.strokeStyle=col;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";c.stroke()}
function limb(c,x1,y1,x2,y2,r,color,outline="#142019"){
 c.lineCap="round";line(c,x1,y1,x2,y2,outline,r+2.6);line(c,x1,y1,x2,y2,color,r);
 line(c,x1-.8,y1-.7,x2-.8,y2-.7,tinted(color,1.27),Math.max(1,r*.27))
}
function contactShadow(c,x,y,rx,ry){c.save();let g=c.createRadialGradient(x,y,0,x,y,rx);g.addColorStop(0,"#00000085");g.addColorStop(.58,"#00000055");g.addColorStop(1,"#00000000");c.translate(x,y);c.scale(1,ry/rx);c.translate(-x,-y);ellipse(c,x,y,rx,rx,g);c.restore()}
function paintArenaThreeQuarter(b){
 const id=realmFor(run?.stage??selectedStage),image=realmImage(id);
 if(image.complete&&image.naturalWidth>0)return paintCourtyard(b,image,id);
 let g=ctx.createRadialGradient(W*.5,H*.55,30,W*.48,H*.55,Math.max(W,H)*.77);
 g.addColorStop(0,tinted(b.ground,1.18));g.addColorStop(.68,b.ground);g.addColorStop(1,b.dark);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // Rows of angled, chamfered flagstones with staggered joints.
 const rng=randSeed(237+(run?.stage??selectedStage)*81);
 for(let y=38,row=0;y<H-15;y+=46,row++)for(let x=-100;x<W+70;x+=91){
  let shift=(row%2)*45-25+(row%3)*3,xx=x+shift,yy=y,w=87,skew=12;
  let tone=.89+rng()*.16,fill=tinted(b.ground,tone);
  poly(ctx,[[xx+skew,yy],[xx+w+skew,yy],[xx+w,yy+43],[xx,yy+43]],fill,b.dark+"9b",1);
  line(ctx,xx+skew+1,yy+1,xx+w+skew-1,yy+1,b.light+"9a",1.3);
  line(ctx,xx+1,yy+42,xx+w-1,yy+42,tinted(b.dark,.76)+"a0",1.3);
  if(rng()<.13){let cx=xx+28+rng()*30,cy=yy+7+rng()*26;strokeCurve(ctx,b.dark+"6f",1,c=>{c.moveTo(cx-7,cy-5);c.lineTo(cx+4,cy+3);c.lineTo(cx+15,cy-3);c.lineTo(cx+24,cy+4)})}
 }
 // Lens-shaped rune mosaic engraved into the stone plane.
 let cx=W*.5,cy=H*.49,r=Math.min(W,H)*.34,ry=r*.69;
 light(ctx,cx,cy,r*1.35,b.glow,.07);
 ellipse(ctx,cx,cy,r,ry,null,b.glow+"55",2);ellipse(ctx,cx,cy,r+9,ry+6,null,b.glow+"30",2);ellipse(ctx,cx,cy,r*.70,ry*.70,null,b.glow+"35");
 let pts=[];for(let i=0;i<8;i++){let a=i*tau/8;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*ry])}poly(ctx,pts,null,b.glow+"44",1.5);
 for(let i=0;i<12;i++){let a=i*tau/12,x=cx+Math.cos(a)*(r+23),y=cy+Math.sin(a)*(ry+14);poly(ctx,[[x,y-6],[x+5,y],[x,y+5],[x-5,y]],b.glow+"2b",b.glow+"65",1)}
 for(let t of terrain){
  if(t.y<42||t.y>H-25||t.x<25||t.x>W-25)continue;
  if(t.k<.44){ctx.globalAlpha=.42;line(ctx,t.x,t.y,t.x+Math.cos(t.a)*t.s,t.y+Math.sin(t.a)*t.s*.5,b.light,t.q<.4?1.4:1)}
  else if(t.k<.8){ctx.globalAlpha=.37;ellipse(ctx,t.x+1,t.y+1,t.s*.62,t.s*.25,b.dark);ellipse(ctx,t.x,t.y-1,t.s*.44,t.s*.18,b.stone)}
  else if(t.k>.94){ctx.globalAlpha=.47;strokeCurve(ctx,b.glow,1.1,c=>{c.moveTo(t.x-3,t.y+2);c.quadraticCurveTo(t.x,t.y-5,t.x+4,t.y-6)})}
 }
 ctx.globalAlpha=1;
 // Back wall: visible vertical facing, caps and mortar. Front wall is low.
 ctx.fillStyle=tinted(b.dark,.62);ctx.fillRect(0,0,W,39);
 for(let x=0;x<W;x+=68){
  let w=66,front=tinted(b.stone,.60+rng()*.14),topCol=tinted(b.light,1.05);
  poly(ctx,[[x,7],[x+w,7],[x+w,31],[x,31]],front,b.dark,1.5);
  poly(ctx,[[x,7],[x+5,-1],[x+w+5,-1],[x+w,7]],topCol,b.dark,1);
  line(ctx,x+2,20,x+w-2,20,tinted(b.dark,.78),1);line(ctx,x+4,32,x+w-2,32,b.light,2);
 }
 let v=gradient(ctx,0,31,0,90,[[0,"#00000077"],[1,"#00000000"]]);ctx.fillStyle=v;ctx.fillRect(0,31,W,59);
 for(let y=32;y<H-14;y+=48){
  for(let side of [0,1]){let x=side?W-24:0;let sx=side?-1:1;
   let far=x+(side?24:0),near=x+(side?0:24);
   poly(ctx,[[far,y-7],[near,y+3],[near,y+43],[far,y+34]],tinted(b.stone,.72),b.dark,1.5);
   poly(ctx,[[far,y-7],[near,y+3],[near+sx*2,y+7],[far+sx*2,y-3]],b.light,b.dark,1);
  }
 }
 for(let x=0;x<W;x+=64){poly(ctx,[[x,H-18],[x+62,H-18],[x+62,H-3],[x,H-3]],tinted(b.stone,.78),b.dark,1.5);line(ctx,x+2,H-17,x+60,H-17,b.light,2)}
 for(let x of [65,W-65])for(let y of [63,H-63]){
  light(ctx,x,y,88,b.glow,.15);drawPillar(x,y,b)
 }
 // Low mist pools, not an overhead map.
 for(let i=0;i<10;i++){let x=rng()*W,y=rng()*H;light(ctx,x,y,85,b.glow,.055)}
}
function drawObstacleThreeQuarter(o,b){
 const {x,y,r}=o;contactShadow(ctx,x+7,y+6,r*1.45,r*.69);
 if(o.kind===0){
  let h=r*.95;poly(ctx,[[x-r*.91,y-r*.10],[x-r*.58,y-h],[x+r*.08,y-h*1.1],[x+r*.79,y-h*.70],[x+r*.94,y+.16*r],[x+.43*r,y+.53*r],[x-.56*r,y+.49*r]],tinted(b.stone,.72),b.dark,1.7);
  poly(ctx,[[x-r*.91,y-r*.10],[x-r*.58,y-h],[x+r*.08,y-h*1.1],[x+r*.30,y-h*.44],[x-r*.28,y+h*.03]],tinted(b.light,1.19),b.dark+"9a",1.1);
  poly(ctx,[[x+r*.08,y-h*1.1],[x+r*.79,y-h*.70],[x+r*.94,y+r*.16],[x+.43*r,y+.53*r],[x+r*.30,y-h*.44]],tinted(b.stone,.53),b.dark,1.1);
  poly(ctx,[[x-r*.91,y-r*.10],[x-r*.28,y+h*.03],[x+.30*r,y-h*.44],[x+.43*r,y+.53*r],[x-.56*r,y+.49*r]],b.stone,b.dark,1);
  line(ctx,x-r*.28,y+h*.03,x-r*.05,y+.43*r,b.dark,1.8);line(ctx,x-r*.56,y-h*.68,x+r*.04,y-h*.9,tinted(b.light,1.45),1.5);
  for(let j=0;j<3;j++){let xx=x-r*.6+j*r*.32;ellipse(ctx,xx,y-r*.7+j*3,5,2,tinted(b.ground,1.4))}
 }else{
  ellipse(ctx,x,y+4,r*1.01,r*.55,tinted(b.dark,.74),b.stone,1.6);
  ellipse(ctx,x,y+1,r*.91,r*.52,tinted(b.stone,.63),b.dark,1.2);
  poly(ctx,[[x-r*.65,y],[x-r*.59,y-r*.62],[x+r*.61,y-r*.62],[x+r*.65,y]],tinted(b.stone,.72),b.dark,1.5);
  ellipse(ctx,x,y-r*.65,r*.70,r*.37,b.light,b.dark,1.6);ellipse(ctx,x,y-r*.65,r*.51,r*.24,b.dark,b.glow+"77",1.4);
  let gy=y-r*.8;light(ctx,x,gy,62,b.glow,.26);
  poly(ctx,[[x,gy-r*.68],[x+r*.46,gy-r*.04],[x+r*.15,gy+r*.44],[x-r*.28,gy+r*.32],[x-r*.42,gy-r*.05]],tinted(b.glow,.78),tinted(b.glow,1.25),1.3);
  poly(ctx,[[x,gy-r*.68],[x+r*.07,gy-r*.08],[x-r*.28,gy+r*.32],[x-r*.42,gy-r*.05]],tinted(b.glow,1.15));
  poly(ctx,[[x,gy-r*.68],[x+r*.46,gy-r*.04],[x+r*.15,gy+r*.44],[x+r*.07,gy-r*.08]],tinted(b.glow,.62));
  line(ctx,x,gy-r*.60,x+r*.07,gy-r*.08,"#f0fff2",1.6)
 }
}
// Subtle particles on the wearer are purely cosmetic and never affect gameplay.
function hunterGearAura(c){
 let maxQuality=Math.max(0,...Object.values(gearQuality));if(maxQuality<4)return;
 let color=maxQuality===5?"#ff8eaf":"#ffd278",t=clock;
 light(c,0,-15,37,color,.13+.055*Math.sin(t*3));
 ellipse(c,0,9,23,9,null,color+"7a",1.3);
 for(let j=0;j<(maxQuality===5?9:6);j++){
  let phase=(t*.57+j*.137)%1,a=j*2.399+t*.8,xx=Math.cos(a)*(17+phase*12),yy=8-phase*55;
  c.save();c.globalAlpha=Math.sin(phase*Math.PI)*.82;
  if(maxQuality===5)light(c,xx,yy,7+phase*8,"#bf9aff",.17);
  ellipse(c,xx,yy,1.3+(1-phase)*.8,1.3,color);light(c,xx,yy,7,color,.25);c.restore();
 }
}
function drawHunterThreeQuarter(c,p,scale=1){
 const a=p.a??-.8,dx=Math.cos(a),dy=Math.sin(a),flip=dx<-.11?-1:1,back=dy<-.78;
 const moving=state==="playing"&&run&&(movement().moving||p.dash>0),step=moving?Math.sin(clock*15)*5:0,bob=moving?Math.abs(Math.sin(clock*15))*1.6:Math.sin(clock*2)*.5;
 const cloak=gearTint.armor||"#416b57",armor=gearTint.armor||"#8a9b70",hood=gearTint.helmet||"#477761",boot=gearTint.boots||"#3e3a32",glove=gearTint.gloves||"#615340",edge="#14231f";
 const metal=gearTint.weapon||"#e2c58a",heroHit=p.hit>0;
 c.save();c.translate(p.x,p.y+7);c.scale(scale,scale);
 contactShadow(c,3,7,24,9);hunterGearAura(c);
 if(p.inv>0){ellipse(c,0,7,26,10,null,"#d1f6bc99",1.7);light(c,0,-12,33,"#9cf9bf",.17)}
 if(paintRanger(c,p,scale,flip,bob,step)){c.restore();return}
 c.save();c.scale(flip,1);c.translate(0,-bob);
 // Procedural art remains available while the atlas loads.
 // Long weathered cloak and the far arm.
 const cape=gradient(c,-15,-19,16,15,[[0,tinted(cloak,.69)],[.48,cloak],[1,tinted(cloak,.48)]]);
 shape(c,cape,edge,1.5,q=>{q.moveTo(-11,-28);q.quadraticCurveTo(-22,-20,-20,-6);q.lineTo(-23+step*.5,12);q.quadraticCurveTo(-7,8,-2,16);q.lineTo(13+step*.45,11);q.quadraticCurveTo(14,-4,12,-27)});
 strokeCurve(c,tinted(cloak,1.35),1.25,q=>{q.moveTo(-13,-22);q.quadraticCurveTo(-12,0,-17+step*.4,11)});
 strokeCurve(c,tinted(cloak,.47),1.7,q=>{q.moveTo(6,-21);q.quadraticCurveTo(4,-2,8+step*.3,13)});
 for(let i=0;i<3;i++){
  const x=-16+i*5+step*.45;
  poly(c,[[x-1,-22],[x+3,-19],[x-3,10+i],[x-5,6]],i===0?"#bf9959":"#05152766");
 }
 strokeCurve(c,"#ab8851",1,q=>{q.moveTo(-12,-27);q.quadraticCurveTo(-20,-20,-22+step*.5,9)});
 // Far and near leg articulated at the knee.
 let leg=gearTint.pants||"#45483e";
 limb(c,-6,-2,-8+step*.36,6-step*.5,7,tinted(leg,.79));limb(c,-8+step*.36,6-step*.5,-8+step*.65,13-step*.65,6,tinted(boot,.7));
 shape(c,tinted(boot,.70),edge,1.1,q=>{q.moveTo(-12+step*.65,9-step*.65);q.lineTo(-4+step*.65,9-step*.65);q.lineTo(-1+step*.65,15-step*.65);q.lineTo(-13+step*.65,16-step*.65)});
 limb(c,6,-3,8-step*.28,6+step*.5,8,leg);limb(c,8-step*.28,6+step*.5,7-step*.65,14+step*.65,6,boot);
 shape(c,boot,edge,1.1,q=>{q.moveTo(3-step*.65,9+step*.65);q.lineTo(10-step*.65,10+step*.65);q.lineTo(14-step*.65,15+step*.65);q.lineTo(2-step*.65,17+step*.65)});
 line(c,3-step*.65,11+step*.65,10-step*.65,12+step*.65,tinted(boot,1.5),1.5);
 // Torso, shoulder protection, leather belt.
 let chest=gradient(c,-9,-28,14,0,[[0,tinted(armor,1.37)],[.48,armor],[1,tinted(armor,.45)]]);
 shape(c,chest,edge,1.7,q=>{q.moveTo(-12,-27);q.lineTo(-5,-31);q.lineTo(8,-30);q.quadraticCurveTo(17,-27,15,-18);q.lineTo(10,-2);q.quadraticCurveTo(0,3,-10,-2);q.lineTo(-15,-18)});
 poly(c,[[-11,-26],[-18,-20],[-17,-14],[-9,-15],[-5,-22]],tinted(armor,.88),edge,1.2);
 poly(c,[[6,-28],[15,-24],[19,-16],[11,-13],[5,-20]],tinted(armor,1.17),edge,1.2);
 line(c,8,-25,15,-20,tinted(armor,1.5),1.5);
 poly(c,[[-10,-10],[10,-12],[9,-5],[-10,-3]],"#513e2c",edge,1);
 poly(c,[[0,-11],[5,-12],[6,-6],[0,-5]],"#bfa370","#3c3023",1);poly(c,[[1,-9],[4,-9],[4,-7],[1,-7]],"#564733");
 if(back){limb(c,-8,-28,10,-10,5,"#65503d");poly(c,[[-11,-26],[-18,-37],[-15,-40],[-6,-29]],"#b9a375",edge,1.1)}
 else{poly(c,[[-11,-27],[-7,-31],[10,-13],[8,-10]],"#544c38","#2b3026",1.1);line(c,-7,-28,8,-13,"#af9e6d",1)}
 // Armor details scale with quality; etched plate edges and a precious gem.
 if(gearQuality.armor>=2){
  let trim=gearQuality.armor>=4?tinted(armor,1.3):"#c2d4cd";
  line(c,-13,-20,-7,-13,trim,1.1);line(c,12,-21,8,-14,trim,1.1);
  poly(c,[[-1,-23],[5,-19],[-1,-15],[-7,-19]],tinted(armor,.43),trim,.9);
  if(gearQuality.armor>=3){line(c,-2,-23,-2,-15,trim,.8);line(c,-7,-19,5,-19,trim,.8)}
  if(gearQuality.armor>=4){light(c,-1,-19,11,armor,.32);poly(c,[[-1,-22],[2,-19],[-1,-16],[-4,-19]],armor,"#fff4d5",.65)}
 }
 // The hood has depth: dark opening, cheek, nose, eyes and highlights.
 let hoodFill=gradient(c,-13,-45,15,-23,[[0,tinted(hood,1.4)],[.47,hood],[1,tinted(hood,.43)]]);
 shape(c,hoodFill,edge,1.6,q=>{q.moveTo(-8,-28);q.quadraticCurveTo(-17,-34,-10,-44);q.lineTo(-1,-51);q.quadraticCurveTo(13,-46,15,-36);q.lineTo(10,-26);q.quadraticCurveTo(0,-23,-8,-28)});
 if(!back){
  shape(c,"#172921",edge,1.1,q=>{q.moveTo(1,-45);q.quadraticCurveTo(11,-43,12,-35);q.quadraticCurveTo(11,-27,2,-27);q.lineTo(-4,-35);q.lineTo(-3,-40)});
  shape(c,gradient(c,0,-42,6,-27,[[0,"#010711"],[1,"#183139"]]),null,0,q=>{q.moveTo(-2,-41);q.lineTo(9,-41);q.lineTo(12,-36);q.lineTo(7,-27);q.lineTo(-2,-32)});
  light(c,6,-37,10,"#5bfaff",.48);
  line(c,2,-38,6,-36.8,"#c0ffff",1.55);line(c,9,-37,11,-38,"#c0ffff",1.25);
  strokeCurve(c,"#d4b77a",.95,q=>{q.moveTo(-6,-34);q.lineTo(-3,-42);q.lineTo(2,-46);q.lineTo(12,-40)});
 }else line(c,-2,-47,0,-27,tinted(hood,1.25),1.1);
 strokeCurve(c,tinted(hood,1.55),1.25,q=>{q.moveTo(-11,-39);q.quadraticCurveTo(-9,-47,-1,-50);q.lineTo(7,-45)});
 if(gearQuality.helmet>=2){
  poly(c,[[-12,-39],[-8,-47],[0,-50],[9,-44],[12,-39],[5,-42],[-2,-44],[-8,-39]],tinted(hood,.65),tinted(hood,1.38),1);
  if(gearQuality.helmet>=3){poly(c,[[-9,-44],[-15,-47],[-12,-38],[-7,-40]],tinted(hood,1.12),edge,.9);poly(c,[[6,-44],[12,-48],[13,-40],[9,-39]],tinted(hood,.84),edge,.9)}
  if(gearQuality.helmet>=4){light(c,0,-45,10,hood,.3);poly(c,[[0,-48],[3,-44],[0,-41],[-3,-44]],hood,"#fff3dc",.7)}
 }
 // Near forearm (the grip is separate from the body).
 limb(c,10,-22,13,-13,7,tinted(armor,.78));limb(c,13,-13,18,-15,6,glove);ellipse(c,18,-15,3.8,4,"#9b7955",edge,1);
 if(heroHit){c.globalAlpha=.27;shape(c,"#ffcfb4",null,0,q=>{q.moveTo(-14,-29);q.lineTo(14,-29);q.lineTo(13,1);q.lineTo(-12,1)})}
 c.restore();
 // Only the weapon turns toward the target; the body remains upright.
 let handX=flip*17,handY=-15-bob,angle=Math.atan2(dy*.78,dx);
 c.save();c.translate(handX,handY);c.rotate(angle);
 if(weaponId==="bow"){
  let draw=p.fired>0?1:6;
  strokeCurve(c,"#2c2118",5,q=>{q.moveTo(-4,-16);q.quadraticCurveTo(10,-9,10,0);q.quadraticCurveTo(10,9,-4,16)});
  strokeCurve(c,metal,2.4,q=>{q.moveTo(-4,-16);q.quadraticCurveTo(9,-8,9,0);q.quadraticCurveTo(9,8,-4,16)});
  strokeCurve(c,"#f2e7c2",.9,q=>{q.moveTo(-4,-16);q.lineTo(-4-draw,0);q.lineTo(-4,16)});
  if(!p.fired){line(c,-12,0,14,0,"#e7d9b3",1.5);poly(c,[[18,0],[12,-2.8],[12,2.8]],"#f4e8d0")}
 }else if(weaponId==="staff"){
  line(c,-13,0,19,0,"#443529",5);line(c,-13,-.7,19,-.7,metal,2);
  light(c,19,0,23,gearTint.weapon||"#c4abff",.45);poly(c,[[19,-7],[25,0],[19,7],[13,0]],gearTint.weapon||"#b5a2ff","#f6f1ff",1.2)
 }else{
  poly(c,[[-9,-4],[7,-4],[20,-1],[11,4],[-9,4]],gradient(c,0,-5,0,5,[[0,"#e9fff0"],[1,metal]]),"#283f39",1.1);line(c,-7,-7,-7,7,metal,2);
  c.translate(-6,11);poly(c,[[-8,-3],[7,-3],[16,0],[7,4],[-8,4]],"#b9d4c8","#243b32",1.1)
 }
 if(gearQuality.weapon>=4){let z=gearQuality.weapon===5?20:15;light(c,12,0,z,metal,.3+.11*Math.sin(clock*4));for(let j=0;j<3;j++){let phase=(clock*.8+j*.33)%1,xx=8+phase*16,yy=Math.sin(j*2.1+clock*2)*6; c.save();c.globalAlpha=Math.sin(phase*Math.PI);ellipse(c,xx,yy,1.2,1.2,metal);c.restore()}}
 if(p.fired>0){light(c,13,0,19,weaponId==="staff"?"#d3baff":"#f6d893",p.fired*2)}
 c.restore();c.restore();
}
function drawStalker(c,col,step,back){
 const skin=gradient(c,-13,-33,14,8,[[0,tinted(col,1.12)],[.5,tinted(col,.82)],[1,tinted(col,.40)]]);
 limb(c,-5,-5,-9+step*.4,7-step*.55,6,tinted(col,.58));limb(c,6,-5,9-step*.4,9+step*.55,7,tinted(col,.67));
 poly(c,[[-13+step*.4,7-step*.55],[-3+step*.4,7-step*.55],[0+step*.4,12-step*.55],[-14+step*.4,12-step*.55]],"#35402a","#122017",1);
 poly(c,[[4-step*.4,8+step*.55],[13-step*.4,8+step*.55],[16-step*.4,12+step*.55],[3-step*.4,13+step*.55]],"#404b2c","#122017",1);
 limb(c,-8,-23,-15,-10,8,tinted(col,.61));limb(c,-15,-10,-18,-5,6,tinted(col,.8));
 poly(c,[[-10,-26],[4,-29],[13,-20],[10,-4],[3,0],[-8,-3],[-13,-17]],skin,"#1b281d",1.5);
 poly(c,[[-10,-8],[10,-8],[7,3],[-1,0],[-6,4]],"#5b4931","#25271c",1.1);
 line(c,-9,-9,10,-9,"#a49159",2);
 poly(c,[[-10,-28],[-17,-37],[-6,-35],[10,-36],[18,-40],[13,-27],[4,-22],[-7,-22]],tinted(col,.70),"#20271d",1.4);
 shape(c,skin,"#203020",1.4,q=>{q.moveTo(-10,-36);q.quadraticCurveTo(-5,-43,6,-40);q.quadraticCurveTo(15,-38,15,-30);q.lineTo(10,-24);q.lineTo(-1,-23);q.lineTo(-10,-29)});
 if(!back){poly(c,[[-5,-34],[2,-32],[5,-35],[12,-33],[10,-29],[4,-30],[-2,-29]],"#24311e");ellipse(c,-1,-32,2.1,1.3,"#ffe395");ellipse(c,9,-32,2.0,1.3,"#ffe395");poly(c,[[5,-27],[10,-28],[8,-24],[3,-24]],"#30291e");poly(c,[[2,-26],[4,-22],[5,-26]],"#e6dcb1")}
 limb(c,11,-20,17,-11,8,tinted(col,.86));limb(c,17,-11,19,-6,6,tinted(col,1.12));
 for(let k=0;k<3;k++)line(c,17+k*2,-6,19+k*2,0,"#d3d8ad",1.6)
}
function drawBrute(c,col,step,back){
 const rock=gradient(c,-17,-37,16,4,[[0,tinted(col,1.14)],[.48,tinted(col,.75)],[1,tinted(col,.39)]]);
 limb(c,-8,-4,-10+step*.3,12-step*.4,11,tinted(col,.53));limb(c,8,-4,11-step*.3,13+step*.4,12,tinted(col,.63));
 ellipse(c,-11+step*.3,13-step*.4,9,4,"#332b25","#1b1b19",1);ellipse(c,12-step*.3,14+step*.4,9,4,"#41362a","#1b1b19",1);
 poly(c,[[-19,-29],[-8,-35],[12,-34],[19,-26],[14,-3],[3,4],[-15,-4]],rock,"#272824",1.7);
 for(let i=0;i<2;i++){let x=i?17:-17;poly(c,[[x-9,-28],[x+5,-33],[x+12,-22],[x+9,-10],[x-7,-11]],tinted(col,i?1.02:.68),"#252925",1.4);poly(c,[[x-10,-9],[x+9,-10],[x+13,1],[x+7,9],[x-9,6]],tinted(col,i?.79:.61),"#282620",1.4)}
 poly(c,[[-11,-36],[-5,-43],[7,-45],[15,-38],[13,-28],[4,-24],[-8,-29]],rock,"#2b2d26",1.4);
 if(!back){line(c,-7,-34,11,-35,"#282b24",2.5);ellipse(c,-3,-34,2,1.5,"#ffde88");ellipse(c,8,-34,2,1.5,"#ffde88");poly(c,[[-8,-29],[-3,-24],[-2,-30]],"#f0d7b1");poly(c,[[11,-29],[8,-24],[7,-30]],"#f0d7b1")}
 strokeCurve(c,tinted(col,1.6),1.2,q=>{q.moveTo(-8,-26);q.lineTo(-2,-18);q.lineTo(-7,-12);q.lineTo(1,-5);q.lineTo(7,-11)});
 poly(c,[[-13,-6],[12,-6],[8,1],[0,3],[-9,1]],"#54402f","#28241c",1)
}
function drawSpitter(c,col,step,back){
 const body=gradient(c,-15,-26,13,5,[[0,tinted(col,1.1)],[1,tinted(col,.35)]]);
 // Several bent limbs on the far and near sides.
 for(let i=0;i<3;i++){let y=-12+i*7,sg=i%2?1:-1;limb(c,-9,y,-20-i*2,y+3+step*.25*sg,4,tinted(col,.47));limb(c,-20-i*2,y+3+step*.25*sg,-23-i*2,y+12,3,tinted(col,.65))}
 ellipse(c,-1,-7,18,16,body,"#2e213f",1.7);
 for(let i=0;i<3;i++){let x=-13+i*11;poly(c,[[x-5,-17],[x,-30-i%2*4],[x+5,-16],[x+4,-10]],tinted(col,1.05),"#372d44",1.1)}
 shape(c,body,"#332740",1.5,q=>{q.moveTo(-9,-20);q.quadraticCurveTo(-1,-32,11,-26);q.quadraticCurveTo(20,-19,12,-9);q.lineTo(-2,-10)});
 light(c,8,-19,20,col,.32);ellipse(c,7,-19,7,6,"#291b43",tinted(col,1.38),1.2);ellipse(c,8,-19,4.4,4,col,"#f8e9ff",1.1);
 for(let i=0;i<3;i++){let y=-9+i*6,sg=i%2?1:-1;limb(c,12,y,21+i*2,y+step*.27*sg,4,tinted(col,.77));limb(c,21+i*2,y+step*.27*sg,22+i*3,y+12,3,tinted(col,.62))}
}
function drawWisp(c,col,t){
 let bob=Math.sin(t*5)*3;c.translate(0,bob-5);
 light(c,0,-14,31,col,.45);
 shape(c,gradient(c,-9,-37,13,6,[[0,tinted(col,1.28)],[.72,tinted(col,.56)],[1,"#44797600"]]),tinted(col,.95)+"cc",1.2,q=>{q.moveTo(0,-37);q.quadraticCurveTo(15,-34,13,-20);q.quadraticCurveTo(16,-4,3,7);q.lineTo(4,-3);q.lineTo(-7,9);q.quadraticCurveTo(-17,-8,-14,-21);q.quadraticCurveTo(-10,-32,0,-37)});
 ellipse(c,0,-21,8.5,9,"#153b42",tinted(col,1.26),1);ellipse(c,-3,-22,1.7,2,"#d8ffff");ellipse(c,4,-22,1.7,2,"#d8ffff");
 for(let i=0;i<3;i++){let yy=5+i*5,xx=Math.sin(t*3+i)*8;ellipse(c,xx,yy,2.2-i*.35,2.2-i*.35,tinted(col,1.15)+"88")}
}
function drawGuardian(c,e,col,step,back){
 const big=e.type==="boss",metal=big?"#625e62":"#746449",glow=big?(biomes[run?.biome??stageBiome(selectedStage)].glow||"#f89ead"):"#ffcf85";
 // Towering articulated body, ragged mantle and mail legs.
 shape(c,gradient(c,-15,-37,18,22,[[0,tinted(col,.74)],[.58,tinted(col,.40)],[1,"#242027"]]),"#171b1b",1.8,q=>{q.moveTo(-15,-40);q.lineTo(18,-36);q.quadraticCurveTo(24,-9,22,16);q.lineTo(13,11);q.lineTo(8,21);q.lineTo(-3,15);q.lineTo(-14,21);q.lineTo(-25,13);q.quadraticCurveTo(-21,-15,-15,-40)});
 limb(c,-8,-5,-11+step*.3,12-step*.35,10,tinted(metal,.64));limb(c,8,-5,12-step*.3,13+step*.35,11,metal);
 poly(c,[[-16+step*.3,9-step*.35],[-6+step*.3,8-step*.35],[-1+step*.3,16-step*.35],[-17+step*.3,17-step*.35]],"#403b3a","#171b1b",1.5);
 poly(c,[[7-step*.3,10+step*.35],[17-step*.3,10+step*.35],[22-step*.3,16+step*.35],[5-step*.3,18+step*.35]],"#554a45","#171b1b",1.5);
 let plate=gradient(c,-14,-42,15,2,[[0,tinted(metal,1.48)],[.46,metal],[1,tinted(metal,.47)]]);
 poly(c,[[-14,-38],[-7,-44],[12,-42],[19,-33],[14,-7],[1,1],[-13,-8]],plate,"#1d2423",1.8);
 poly(c,[[-16,-39],[-24,-35],[-28,-24],[-16,-21],[-9,-30]],tinted(metal,.87),"#1d2423",1.1);
 poly(c,[[12,-40],[21,-37],[28,-27],[18,-20],[10,-30]],tinted(metal,1.17),"#1d2423",1.2);
 poly(c,[[-25,-33],[-29,-42],[-21,-38]],tinted(metal,1.35),"#29302c",.9);poly(c,[[23,-36],[29,-44],[30,-31]],tinted(metal,1.4),"#29302c",.9);
 limb(c,-19,-25,-26,-9,10,tinted(metal,.83));limb(c,-26,-9,-28,-1,8,tinted(metal,.75));
 limb(c,20,-24,24,-11,10,tinted(metal,.98));limb(c,24,-11,24,-3,8,tinted(metal,.9));
 poly(c,[[-14,-13],[-5,-16],[0,-13],[6,-16],[15,-13],[13,-5],[0,1],[-12,-5]],tinted(metal,.77),"#222923",1);
 light(c,2,-25,24,glow,.28);poly(c,[[2,-35],[8,-26],[2,-17],[-4,-26]],glow,"#f8eacb",1.1);
 poly(c,[[-13,-44],[-11,-54],[-5,-59],[7,-59],[15,-51],[14,-40],[5,-34],[-7,-36]],plate,"#1c2120",1.6);
 if(big){poly(c,[[-13,-51],[-17,-64],[-10,-61],[-6,-54],[-2,-67],[4,-57],[11,-66],[16,-56],[17,-49]],tinted(metal,1.45),"#231c22",1.2)}
 else{poly(c,[[-11,-52],[-22,-62],[-21,-52],[-12,-45]],"#d7bd85","#353127",1.1);poly(c,[[13,-53],[24,-61],[22,-50],[13,-45]],"#d7bd85","#353127",1.1)}
 if(!back){poly(c,[[-9,-49],[1,-46],[13,-49],[10,-42],[3,-39],[-5,-41]],"#202422","#3a4039",1);line(c,-6,-46,-1,-45,glow,2);line(c,5,-45,10,-46,glow,2);poly(c,[[1,-46],[4,-42],[3,-38],[0,-40]],tinted(metal,1.25))}
 if(big){line(c,25,11,25,-40,"#3d312b",4);poly(c,[[24,-42],[32,-46],[43,-39],[42,-29],[31,-30],[23,-36]],plate,"#242b27",1.5);line(c,42,-39,41,-30,glow,1.6)}
 else{poly(c,[[24,-8],[30,-19],[37,-15],[35,-4],[28,4]],tinted(metal,1.3),"#2b2c26",1.1)}
}
function drawMonsterThreeQuarter(e){
 const {x,y,r}=e,large=e.type==="boss",mini=e.type==="mini",t=e.t||clock,flip=Math.cos(e.a||0)<-.10?-1:1,back=Math.sin(e.a||0)<-.83;
 let scale=e.type==="wisp"?r/14:e.type==="brute"?r/22:large?r/25:mini?r/23:r/16;
 const step=state==="playing"?Math.sin(t*7)*4:Math.sin(t*2)*.8;
 const col=e.hit>0?"#f6ebca":e.col;
 ctx.save();ctx.globalAlpha*=e.spawn>0?.55:1;
 contactShadow(ctx,x+5,y+10,r*1.27,r*.52);
 if(e.spawn>0)ellipse(ctx,x,y+7,r+5,r*.48,null,col,1.2);
 if(e.slow){ellipse(ctx,x,y+8,r+4,r*.5,null,"#9ee3ffbb",2);light(ctx,x,y,r*1.4,"#83cff9",.1)}
 if(e.burn){light(ctx,x,y-r*.55,r*1.65,"#ff8b38",.26);ellipse(ctx,x,y+7,r+4,r*.5,null,"#ffae7255",2)}
 if(large||mini){
  light(ctx,x,y-r,r*2.6,col,.24);
  ctx.save();ctx.translate(x,y+8);ctx.scale(1,.48);ctx.rotate(clock*.4);
  for(let i=0;i<8;i++){ctx.rotate(tau/8);poly(ctx,[[r+5,0],[r+12,-3],[r+18,0],[r+12,3]],col)}
  ctx.restore();
 }
 if(paintCreature(e,flip)){ctx.restore();return}
 ctx.translate(x,y+5);ctx.scale(scale*flip,scale);
 if(e.type==="wisp")drawWisp(ctx,col,t);
 else if(e.type==="spitter")drawSpitter(ctx,col,step,back);
 else if(e.type==="brute")drawBrute(ctx,col,step,back);
 else if(large||mini)drawGuardian(ctx,e,col,step,back);
 else drawStalker(ctx,col,step,back);
 ctx.restore();
 if(e.hp<e.max&&!large&&!mini){let yy=y-(e.type==="spitter"?35:e.type==="wisp"?42:47)*scale;ctx.fillStyle="#101b18";ctx.fillRect(x-r,yy,r*2,4);ctx.fillStyle=e.col;ctx.fillRect(x-r,yy,r*2*clamp(e.hp/e.max,0,1),4)}
}


// The introductory six maps predate the chapter system.
function realmFor(stage){
 return stage<legacyStages.length?stageBiome(stage):stages[stage]?.chapter??0;
}
const realmImages=new Map();
function realmImage(id){
 let image=realmImages.get(id);
 if(image){
  realmImages.delete(id);realmImages.set(id,image);
  return image;
 }
 image=new Image();
 realmImages.set(id,image);
 if(realmImages.size>2)realmImages.delete(realmImages.keys().next().value);
 image.onload=()=>{
  if(realmImages.get(id)===image&&realmFor(run?.stage??selectedStage)===id)terrainDirty=true;
 };
 image.onerror=()=>{if(realmImages.get(id)===image)realmImages.delete(id)};
 image.src="realms/realm-"+id+".webp?v=17";
 return image;
}
function paintCourtyard(b,courtyard,id){
 const s=run?.stage??selectedStage;
 const tint=chapters[id].color;
 ctx.save();
 // Keep the decorative rim visible even on tall screens. Only the open
 // middle of the arena absorbs the full change in aspect ratio.
 const sw=courtyard.naturalWidth,sh=courtyard.naturalHeight;
 const k=Math.min(W/sw,H/sh);
 const sx=Math.round(sw*.16),sy=Math.round(sh*.17);
 const dx=Math.round(sx*k),dy=Math.round(sy*k);
 const srcX=[0,sx,sw-sx,sw],srcY=[0,sy,sh-sy,sh];
 const dstX=[0,dx,W-dx,W],dstY=[0,dy,H-dy,H];
 for(let row=0;row<3;row++)for(let col=0;col<3;col++){
  ctx.drawImage(courtyard,srcX[col],srcY[row],srcX[col+1]-srcX[col],srcY[row+1]-srcY[row],
   dstX[col],dstY[row],dstX[col+1]-dstX[col],dstY[row+1]-dstY[row]);
 }
 const shade=ctx.createRadialGradient(W*.5,H*.48,0,W*.5,H*.48,Math.hypot(W,H)*.51);
 shade.addColorStop(0,"#03112054");shade.addColorStop(.68,"#03081945");shade.addColorStop(1,"#01041070");
 ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 const rng=randSeed(981+s*17);
 for(let i=0;i<8;i++){
  const x=rng()*W,y=rng()*H;
  light(ctx,x,y,100+rng()*130,tint,.065);
 }
 for(const o of obstacles){
  contactShadow(ctx,o.x+o.r*.48,o.y+o.r*.43,o.r*2.15,o.r*1.1);
  light(ctx,o.x-o.r*.5,o.y-o.r*.6,o.r*2,b.glow,.12);
 }
 for(const x of [18,W-18])for(const y of [65,H-58]){
  light(ctx,x,y,108,b.glow,.29);
  ellipse(ctx,x,y,11,8,"#0a1119","#967653",2);
  ellipse(ctx,x,y,7,5,b.glow,"#ffdfaa",1);
 }
 ctx.restore();
}
function drawAtmosphere(b){
 ctx.save();ctx.globalCompositeOperation="lighter";
 const time=clock;
 for(const x of [18,W-18])for(const y of [65,H-58]){
  const flicker=Math.sin(time*5+x+y)*2+Math.cos(time*9+y);
  light(ctx,x,y-6,32+flicker,b.glow,.52);
  poly(ctx,[[x-5,y],[x-4,y-8],[x+flicker,y-21-flicker],[x+5,y-6],[x+4,y]],b.glow);
  ellipse(ctx,x,y-4,2.4,5,"#fff4d9");
 }
 ctx.fillStyle=b.glow;
 for(let i=0;i<34;i++){
  const x=((i*.618034)%1)*W+Math.sin(time*.58+i)*13;
  const y=H-((time*(6+i%9)+i*131)%H);
  ctx.globalAlpha=.22+.17*Math.sin(i+time*1.7);
  ctx.fillRect(x,y,1+i%2,1+i%3);
 }
 ctx.restore();
}
