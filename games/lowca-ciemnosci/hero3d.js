"use strict";
// Model 3D łowcy w ekwipunku. Własny mały renderer (canvas 2D), bez zewnętrznych bibliotek. Tylko wygląd.
(()=>{
const TAU=Math.PI*2;
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
let yaw=.3,turned=false,drag=null,raf=0,faces=[],parts={},keys={},born={},sparks=[],tryOn=true,last=0;

/* ---------- geometria ---------- */
const V=(x,y,z)=>[x,y,z];
function face(out,pts,col,o={},centre){
 const [a,b,c]=pts,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
 let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 const l=Math.hypot(...n)||1;n=n.map(q=>q/l);
 if(centre){let d=0;for(let k=0;k<3;k++)d+=n[k]*(pts.reduce((s,p)=>s+p[k],0)/pts.length-centre[k]);if(d<0)n=n.map(q=>-q)}
 out.push({pts,n,col,two:!centre,glow:o.glow||0,metal:o.metal||0,lift:o.lift||0,wave:o.wave||0});
}
// Zwężający się walec od punktu a do b.
function tube(out,a,b,r1,r2,col,o={},seg=10){
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1,z=d.map(q=>q/L);
 let x=Math.abs(z[1])>.9?[1,0,0]:[z[2],0,-z[0]];const xl=Math.hypot(...x);x=x.map(q=>q/xl);
 const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 const ring=(p,r)=>Array.from({length:seg},(_,i)=>{const t=i/seg*TAU,c=Math.cos(t)*r,s=Math.sin(t)*r;return [p[0]+x[0]*c+y[0]*s,p[1]+x[1]*c+y[1]*s,p[2]+x[2]*c+y[2]*s]});
 const A=ring(a,r1),B=ring(b,r2),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
 for(let i=0;i<seg;i++){const j=(i+1)%seg;face(out,[A[i],A[j],B[j],B[i]],col,o,mid)}
 if(r1>.02)face(out,A,col,o,mid);if(r2>.02)face(out,B,col,o,mid);
}
// Elipsoida; from/to ogranicza wysokość (kopuły hełmów, kaptury).
function ball(out,c,rx,ry,rz,col,o={},from=0,to=1,seg=12,rows=8){
 const P=(i,j)=>{const t=i/seg*TAU,f=(from+(to-from)*j/rows)*Math.PI;return [c[0]+rx*Math.sin(f)*Math.cos(t),c[1]+ry*Math.cos(f),c[2]+rz*Math.sin(f)*Math.sin(t)]};
 for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){
  const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];
  face(out,Math.hypot(q[0][0]-q[1][0],q[0][2]-q[1][2])<1e-6?[q[0],q[2],q[3]]:q,col,o,c);
 }
}
const gem=(out,c,r,col)=>ball(out,c,r*.7,r,r*.7,col,{glow:.75},0,1,4,2);

/* ---------- wygląd łowcy (wzorowany na grafikach z cast.webp) ---------- */
const TRIM=["#8a6a3c","#a9823f","#c39a45","#dcae4c","#f2c65a","#ffd978"];
const GREEN="#544f32",HOOD="#383c45",CAPE="#353322",LEATHER="#885032",DARK="#442b21",PANTS="#514b2d",BOOT="#613927",SKIN="#d29a72",HAIR="#5a3418";
const S=[-1,1];
function look(item){
 if(!item)return {r:-1,lv:1,trim:"#7d6238",jewel:"#9addb7",o:{},set:false};
 const r=Math.max(0,Math.min(5,item.rarity|0)),set=typeof relic==="function"?relic(item):null;
 return {r,lv:item.level||1,trim:TRIM[r],jewel:set?set.color:rarities[r].color,
  o:{metal:r>=2?.55:.2,glow:r>=4?.06+(item.level||1)*.005:0},
  ench:item.enchant&&enchantments[item.enchant.type]?.color,kind:item.kind,set:!!set};
}
// Spłaszcza w osi przód–tył, żeby tułów nie był walcem.
function flat(out,k,fn){const n=out.length;fn();for(const f of out.slice(n)){f.pts=f.pts.map(p=>[p[0],p[1],p[2]*k]);const q=[f.n[0],f.n[1],f.n[2]/k],l=Math.hypot(...q)||1;f.n=q.map(v=>v/l)}}
const limb=(out,pts,col,o={})=>{for(let i=1;i<pts.length;i++){const [a,ra]=pts[i-1],[b,rb]=pts[i];tube(out,a,b,ra,rb,col,o,12);if(i<pts.length-1)ball(out,b,rb,rb,rb,col,o,0,1,10,6)}};
// Liść / klapa: trójkątny płat ze złotą krawędzią.
function leaf(out,a,b,tip,col,trim,lift=.06){
 face(out,[a,b,tip],col,{lift:lift+.05});
 tube(out,a,tip,.012,.01,trim,{metal:.6,lift:lift+.06},4);tube(out,b,tip,.012,.006,trim,{metal:.6,lift:lift+.06},4);
}
const ARM=s=>s<0?[V(-.43,2.5,0),V(-.6,2.04,-.02),V(-.66,1.6,.14)]:[V(.43,2.5,0),V(.62,2.05,0),V(.7,1.66,.2)];
const FOOT={[-1]:V(-.39,.14,-.02),[1]:V(.38,.14,.1)},KNEE={[-1]:V(-.32,.86,.02),[1]:V(.32,.86,.1)};

// Przekroje tkaniny od przodu do tyłu kaptura.
function body(out){
 const hood=[
 [[0,3.18,.43],[.19,3.11,.38],[.35,2.88,.27],[.22,2.72,.17],[0,2.69,.13]],
 [[0,3.45,.14],[.24,3.34,.12],[.36,2.93,0],[.26,2.72,-.03],[0,2.68,-.06]],
 [[0,3.47,-.15],[.21,3.36,-.21],[.29,2.99,-.27],[.21,2.74,-.24],[0,2.7,-.23]],
 [[0,3.28,-.38],[.09,3.2,-.4],[.12,3,-.41],[.09,2.84,-.36],[0,2.8,-.34]]
 ];
 for(const s of S){
  const p=(j,i)=>{const [x,y,z]=hood[j][i];return V(s*x,y,z)};
  for(let i=0;i<4;i++){
   for(let j=0;j<3;j++){
    const a=p(j,i),b=p(j,i+1),c=p(j+1,i+1),d=p(j+1,i);
    face(out,[a,b,c],HOOD,{},[0,3,0]);face(out,[a,c,d],"#424650",{},[0,3,0]);
   }
   face(out,[p(3,i),p(3,i+1),[0,3,-.45]],HOOD);
   const inner=k=>{const [x,y,z]=p(0,k);return [x*.84,3+(y-3)*.84,z-.048]};
   face(out,[p(0,i),p(0,i+1),inner(i+1),inner(i)],"#30333b",{glow:.35});
   face(out,[inner(i),inner(i+1),[0,2.96,.21]],"#100e10");
  }
  const a=[0,3.025,.346],b=[s*.135,2.99,.29],c=[s*.095,2.87,.29],d=[0,2.82,.32],e=[0,2.92,.384];
  face(out,[a,b,e],"#985839",{glow:.45});face(out,[b,c,e],"#cd8657",{glow:.52});face(out,[e,c,d],"#ecaa70",{glow:.48});
 }
}
const build={
 helmet(out,{r,jewel,trim}){
  if(r>=0)for(const s of S){
   tube(out,[s*.19,3.11,.38],[s*.35,2.88,.27],.009,.013,trim,{},5);
   if(r>=2)gem(out,[s*.29,2.86,.31],.034,jewel);
  }
 },
 armor(out,{r,jewel,trim}){
  const olive="#797040",rust="#c05a2e";
  flat(out,.76,()=>limb(out,[[[0,1.66,0],.36],[[0,1.96,0],.33],[[0,2.43,0],.46],[[0,2.66,0],.25]],GREEN));
  for(const s of S){
   const A=ARM(s);
   tube(out,A[0],A[1],.17,.125,"#d1ae82",{},8);
   tube(out,A[0],[s*.59,2.22,0],.16,.205,HOOD,{},8);
   const edge=[[s*.37,2.43,.13],[s*.48,2.32,.19],[s*.59,2.38,.2],[s*.68,2.28,.17],[s*.74,2.31,.1]];
   limb(out,edge.map(p=>[p,.022]),r>=3?trim:rust,{lift:.025});
   const strap=[[s*.37,2.55,.18],[s*.17,2.37,.324],[-s*.12,2.1,.307],[-s*.29,1.83,.17]];
   for(let i=1;i<4;i++){
    const a=strap[i-1],b=strap[i],shift=([x,y,z])=>[x-s*.083,y+.069,z];
    face(out,[a,b,shift(b),shift(a)],s<0?rust:DARK,{lift:s<0?.08:.036,glow:.42});
   }
   for(let j=0;j<5;j++){
    const P=(i,v)=>{const t=[0,.24,.89,1.58,2.38,3.14][i];return [s*Math.sin(t)*(.36+.46*v),1.69-v*(.52+.13*(i%2)+.36*Math.sin(t)),Math.cos(t)*(.26+.15*v)+.04]};
    const a=P(j,0),b=P(j+1,0),c=P(j+1,1),d=P(j,1);
    face(out,[a,b,c],j?HOOD:"#c29b6e",{wave:1,glow:.22});
    face(out,[a,c,d],j?"#34343b":"#967151",{wave:1,glow:.24});
   }
   for(let i=0;i<5;i++){
    const P=(k,v)=>[s*k*(.084+v*.108),2.65-v*(2.08-.09*k+.18*(k%2)),-.34-v*(.32+.09*(k%2))];
    face(out,[P(i,0),P(i+1,0),P(i+1,1),P(i,1)],i%2?CAPE:GREEN,{wave:1});
   }
  }
  flat(out,.88,()=>limb(out,[[[0,2.53,0],.29],[[0,2.7,0],.42],[[0,2.81,0],.355]],olive));
  const fold=(a,b,c,col)=>face(out,[a,b,c],col,{glow:.4,wave:1});
  fold([-.42,2.76,.18],[.33,2.67,.42],[.06,2.41,.46],olive);
  fold([-.32,2.81,.26],[.08,2.56,.49],[.37,2.76,.36],"#938758");
  fold([.25,2.72,.15],[1.08,2.42,-.22],[.55,2.4,-.23],olive);
  fold([.42,2.64,-.08],[1.19,2.18,-.34],[.79,2.25,-.28],GREEN);
  gem(out,[.23,2.61,.39],.051,r>=2?jewel:trim);
  tube(out,[.08,1.92,-.54],[-.46,2.76,-.55],.115,.15,DARK);
  for(let i=0;i<3;i++){
   const x=-.53-i*.11,y=3.19-i*.035;
   tube(out,[-.39,2.65,-.55],[x,y,-.55],.014,.012,LEATHER,{},5);
   for(const s of S)fold([x,y,-.55],[x+s*.065,y-.045,-.55],[x+.046,y-.166,-.55],"#d4c4a4");
  }
 },
 gloves(out,L){
  const {r,trim,jewel,o}=L;
  for(const s of S){const A=ARM(s),m=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),E=A[1],H=A[2];
   limb(out,[[E,.11],[H,.08]],LEATHER);
   tube(out,m(E,H,.12),m(E,H,.82),.135,.108,r>=4?trim:"#51352a",o,14);
   for(const k of [.12,.46,.82])tube(out,m(E,H,k-.035),m(E,H,k+.035),.145-k*.035,.142-k*.035,trim,{metal:.7,lift:.04},14);
   ball(out,m(E,H,1.17),.088,.11,.09,DARK,{lift:.04},0,1,12,8);
   if(r>=2)gem(out,[...m(E,H,.5).slice(0,2),m(E,H,.5)[2]+.14],.04,jewel);
   if(r>=4)leaf(out,m(E,H,.05),m(E,H,.4),[E[0]+s*.24,E[1]+.12,E[2]],HOOD,trim);
  }
 },
 pants(out,L){
  const {r,trim,jewel}=L;
  flat(out,.75,()=>tube(out,V(0,1.4,0),V(0,1.68,0),.27,.32,PANTS,{},16));
  for(const s of S){limb(out,[[V(s*.17,1.55,0),.19],[KNEE[s],.157],[V(FOOT[s][0]*.98,.48,FOOT[s][2]),.095]],PANTS);
   const [x,y,z]=KNEE[s];
   tube(out,[x,y-.14,z],[x,y+.08,z],.138,.175,LEATHER,{},7);
   for(const d of S)face(out,[[x,y+.12,z+.19],[x+d*.161,y+.02,z+.12],[x,y-.14,z+.2]],d<0?"#ae7146":"#78432e",{glow:.4});
   if(r>=4)gem(out,[KNEE[s][0],.9,KNEE[s][2]+.17],.035,jewel);
  }
  // pas z klamrą i sakwami
  flat(out,.75,()=>tube(out,V(0,1.67,0),V(0,1.8,0),.37,.36,DARK,{lift:.08},18));
  gem(out,V(0,1.73,.3),.075,r>=2?jewel:trim);tube(out,V(-.09,1.735,.29),V(.09,1.735,.29),.05,.05,trim,{metal:.7,lift:.1},8);
  for(const [x,y] of [[-.34,1.6],[.3,1.62]]){ball(out,V(x,y,.21),.11,.13,.09,LEATHER,{lift:.16},0,1,12,8);tube(out,V(x-.08,y+.05,.3),V(x+.08,y+.05,.3),.018,.018,trim,{lift:.2},5)}
 },
 boots(out,L){
  const {r,trim,jewel,o}=L;
  for(const s of S){const f=FOOT[s],x=f[0],z=f[2];
   tube(out,V(x*.97,.64,z),V(x,.15,z),.125,.105,BOOT,o,14);
   ball(out,V(x+s*.02,.11,z+.1),.155,.125,.26,BOOT,o,0,1,14,8);
   tube(out,V(x+s*.02,.015,z+.1),V(x+s*.02,.05,z+.1),.14,.145,DARK,{},12);
   tube(out,V(x*.97,.6,z),V(x*.97,.72,z),.14,.155,LEATHER,{lift:.04},14);
   for(const y of [.3,.47])tube(out,V(x,y,z),V(x,y+.045,z),.13,.132,r>=2?trim:DARK,{metal:r>=2?.7:0,lift:.04},14);
   if(r>=2)gem(out,V(x,.49,z+.15),.032,jewel);
   if(r>=3)leaf(out,V(x-.08,.66,z+.13),V(x+.08,.66,z+.13),V(x,.92,z+.18),HOOD,trim);
   if(r>=4)for(let k=0;k<3;k++)face(out,[V(x+s*.12,.42-k*.08,z),V(x+s*(.4-k*.07),.66-k*.13,z-.16),V(x+s*.13,.3-k*.08,z-.04)],jewel,{glow:.4});
  }
 },
 weapon(out,L){
  const {r,trim,jewel,o}=L,kind=L.kind||"bow";
  if(r<0)return;
  if(kind==="staff"){
   const x=.73,z=.24;
   limb(out,[[V(x,.08,z),.028],[V(x-.02,1.2,z),.042],[V(x+.02,2.2,z),.045],[V(x,3.05,z),.06]],"#6e3f23",{lift:.02});
   for(let k=0;k<3+r;k++)tube(out,V(x,.5+k*.33,z),V(x,.56+k*.33,z),.066,.066,trim,{metal:.8,lift:.05},8);
   const crystal=r>=3?jewel:"#b45cf0";
   gem(out,V(x,3.36,z),.19+r*.012,crystal);
   for(let i=0;i<3+Math.min(3,r);i++){const a=i*2.3,h=3.12+(i%3)*.08;tube(out,V(x+Math.cos(a)*.08,h,z+Math.sin(a)*.08),V(x+Math.cos(a)*.24,h+.3,z+Math.sin(a)*.2),.05,.002,crystal,{glow:.5},4)}
   for(const s of S)limb(out,[[V(x,2.92,z),.04],[V(x+s*.19,3.1,z),.032],[V(x+s*.14,3.34,z),.006]],trim,{metal:.8});
  }else if(kind==="twin"){
   for(const s of S){const H=ARM(s)[2],x=H[0]+s*.02,y=H[1]-.08,z=H[2]+.03;
    tube(out,V(x,y+.14,z),V(x,y-.1,z),.038,.038,DARK,{lift:.08},8);gem(out,V(x,y+.19,z),.045,jewel);
    tube(out,V(x-.13,y-.1,z),V(x+.13,y-.1,z),.03,.03,trim,{metal:.8,lift:.08},8);
    tube(out,V(x,y-.12,z),V(x+s*.08,y-.62,z+.05),.068,.05,"#d7dde0",{metal:.9,glow:o.glow},4);
    tube(out,V(x+s*.08,y-.62,z+.05),V(x+s*.14,y-.9-r*.02,z+.08),.05,.002,"#eef3f5",{metal:.9},4);
   }
  }else{
   // łuk refleksyjny trzymany luźno przy boku
   const H=ARM(1)[2],gold=r>=1?trim:"#8a5a2a",k=1+r*.02;
   const pt=(y,x,z=0)=>V(H[0]+.02+x*k-y*.129,H[1]-.06+y*k,H[2]+.04+z);
   for(const s of S){
    const path=[[0,0],[.3,.1],[.62,.14],[.92,.04],[1.1,-.12],[1.27,-.05]].map(([y,x])=>pt(y*s,x));
    limb(out,path.map((p,i)=>[p,[.052,.062,.052,.04,.028,.008][i]]),gold,{metal:.75,glow:o.glow,lift:.03});
    leaf(out,pt(s*.36,.14),pt(s*.62,.17),pt(s*.56,.34),gold,trim);
    if(r>=3)leaf(out,pt(s*.86,.07),pt(s*1.02,-.02),pt(s*1.08,.22),gold,jewel);
   }
   tube(out,pt(1.25,-.06),pt(-1.25,-.06),.007,.007,r>=4?jewel:"#efe3bd",{glow:r>=4?.9:.3},4);
   tube(out,pt(-.13,0),pt(.13,0),.072,.072,DARK,{lift:.06},10);
   if(r>=2)gem(out,pt(.2,.1,.08),.055,jewel);
  }
 }
};

/* ---------- synchronizacja z ekwipunkiem ---------- */
const order=["pants","boots","armor","gloves","helmet","weapon"];
function itemFor(slot){
 const sel=state==="inventory"&&profile.inventory.find(i=>i.id===selectedItem);
 return tryOn&&sel&&sel.slot===slot?sel:equipped(slot);
}
function sync(announce){
 for(const slot of order){
  const i=itemFor(slot),k=i?[i.id,i.rarity,i.level,i.enchant?.type,i.kind].join():"";
  if(keys[slot]===k)continue;
  const fresh=keys[slot]!==undefined;keys[slot]=k;
  const out=[],L=look(i);build[slot](out,L);
  parts[slot]={faces:out,look:L};
  if(fresh&&announce&&i&&!still){born[slot]=performance.now();burstAt(slot,L.jewel)}
 }
}
const HEIGHT={helmet:3.15,armor:2.2,gloves:1.6,pants:1.1,boots:.3,weapon:1.7};
function burstAt(slot,col){
 for(let i=0;i<46;i++){const a=Math.random()*TAU,s=.4+Math.random()*1.3;
  sparks.push({p:V(Math.cos(a)*.25,HEIGHT[slot]+(Math.random()-.5)*.4,Math.sin(a)*.25),v:V(Math.cos(a)*s,.3+Math.random()*1.4,Math.sin(a)*s),t:0,life:.5+Math.random()*.6,col})}
}

/* ---------- rysowanie ---------- */

const host=document.createElement("div");host.className="hero3d";
host.innerHTML='<canvas tabindex="0" aria-label="Model 3D łowcy. Przeciągnij lub użyj strzałek, aby obrócić."></canvas><p class="hero3d-note" role="status"></p><button type="button" class="btn sub hero3d-try"></button>';
const cv=host.querySelector("canvas"),note=host.querySelector(".hero3d-note"),btn=host.querySelector(".hero3d-try"),c=cv.getContext("2d");
const rgb={};
const hex=h=>rgb[h]||(rgb[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
function draw(now){
 if(!host.isConnected){raf=0;return}
 raf=requestAnimationFrame(draw);
 if(!drag&&now-last<31)return;
 const dt=Math.min(.05,(now-last)/1000||0);last=now;
 const W=cv.clientWidth||300,H=cv.clientHeight||380,d=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
 if(!turned&&!still)yaw=(.16+Math.sin(now/3200)*.21);
 const t=now/1000,cos=Math.cos(yaw),sin=Math.sin(yaw),F=8,far=Math.min(H/4.28,W/2.74);
 const unit=far,focus=1.79;
 const project=p=>{const x=p[0]*cos+p[2]*sin,z=p[2]*cos-p[0]*sin,y=p[1]-focus,k=F/(F-z);return [W/2+x*unit*k,H*.51-(y-z*.13)*unit*k,z]};
 // cokół z runami
 const base=project(V(0,0,0)),jewel=parts.armor?.look?.jewel||"#9addb7";
 const g=c.createRadialGradient(W/2,base[1],0,W/2,base[1],unit*1.6);g.addColorStop(0,jewel+"55");g.addColorStop(1,jewel+"00");
 c.fillStyle=g;c.fillRect(0,0,W,H);
 for(const [r,a] of [[1.15,"cc"],[.9,"66"]]){c.beginPath();c.ellipse(W/2,base[1],unit*r,unit*r*.24,0,0,TAU);c.strokeStyle=jewel+a;c.lineWidth=1.5;c.stroke()}
 for(let i=0;i<12;i++){const a=i*TAU/12+t*.3;c.fillStyle=jewel;c.fillRect(W/2+Math.cos(a)*unit*1.02-1.5,base[1]+Math.sin(a)*unit*.22-1.5,3,3)}
 const list=[],light=[-.45,.6,.66];
 const add=(set,slot)=>{
  const age=born[slot]?(now-born[slot])/600:1,pop=age<1?1+.45*(1-age)**3:1,flash=age<1?1-age:0;
  for(const f of set){
   const nx=f.n[0]*cos+f.n[2]*sin,nz=f.n[2]*cos-f.n[0]*sin;let n=[nx,f.n[1],nz];
   let inside=1;if(nz<0){if(!f.two)continue;n=n.map(q=>-q);inside=.55}
   const breathe=still?0:Math.sin(t*2)*.012;
   const pts=f.pts.map(p=>{let y=p[1]+(p[1]>1.6?breathe:0),z=p[2];
    if(f.wave&&!still)z+=Math.sin(t*2+p[1]*3+p[0]*4)*.045*Math.max(0,2.6-p[1])/2;
    return project(V(p[0]*pop,y,z*pop))});
   const lum=Math.max(0,n[0]*light[0]+n[1]*light[1]+n[2]*light[2]),rim=Math.pow(1-Math.abs(n[2]),3)*.35,spec=f.metal*Math.pow(lum,9);
   const col=hex(f.col).map(v=>{let q=v*inside*(.55+.62*lum)+spec*150+rim*90;q=q+(v*1.25-q)*f.glow;return Math.min(255,q+flash*220)|0});
   list.push({z:pts.reduce((s,p)=>s+p[2],0)/pts.length+f.lift,pts,fill:"rgb("+col+")"});
  }
 };
 add(parts.body,"body");for(const slot of order)if(parts[slot])add(parts[slot].faces,slot);
 list.sort((a,b)=>a.z-b.z);
 c.lineJoin="round";c.lineWidth=.6;
 for(const f of list){c.beginPath();f.pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=c.strokeStyle=f.fill;c.fill();c.stroke()}
 // iskry zakładania, zaklęcia i poświata mitycznych
 c.save();c.globalCompositeOperation="lighter";
 for(const slot of order){const L=parts[slot]?.look;if(!L||still)continue;
  if(L.ench||L.r>=4){const col=L.ench||L.jewel;for(let i=0;i<5;i++){const u=(t*.45+i/5+order.indexOf(slot)*.13)%1,a=i*2.4+t,p=project(V(Math.cos(a)*(slot==="weapon"?.15:.45)+(slot==="weapon"?.76:0),HEIGHT[slot]-.25+u*.7,Math.sin(a)*.4));c.globalAlpha=1-u;c.fillStyle=col;c.beginPath();c.arc(p[0],p[1],2.2,0,TAU);c.fill()}}
 }
 for(const s of sparks){s.t+=dt;for(let k=0;k<3;k++)s.p[k]+=s.v[k]*dt;s.v[1]-=2.4*dt;const p=project(s.p);c.globalAlpha=Math.max(0,1-s.t/s.life);c.fillStyle=s.col;c.beginPath();c.arc(p[0],p[1],2.6,0,TAU);c.fill()}
 sparks=sparks.filter(s=>s.t<s.life);c.restore();
}
cv.addEventListener("pointerdown",e=>{drag=e.clientX;turned=true;cv.setPointerCapture(e.pointerId)});
cv.addEventListener("pointermove",e=>{if(drag===null)return;yaw+=(e.clientX-drag)*.012;drag=e.clientX});
for(const n of ["pointerup","pointercancel","lostpointercapture"])cv.addEventListener(n,()=>{drag=null});
cv.addEventListener("keydown",e=>{const s=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0;if(!s)return;e.preventDefault();e.stopPropagation();turned=true;yaw+=s*.3});
function caption(){
 const sel=profile.inventory.find(i=>i.id===selectedItem),other=sel&&profile.equipped[sel.slot]!==sel.id;
 note.textContent=other&&tryOn?"Przymierzasz: "+sel.name:"Tak wyglądasz teraz";
 btn.hidden=!other;btn.textContent=tryOn?"Pokaż założone":"Przymierz wybrany";
}
btn.onclick=()=>{tryOn=!tryOn;sync(true);caption()};

const body0=[];body(body0);parts.body=body0;
const open=inventory;
inventory=function(...args){
 const before=selectedItem;
 open(...args);
 if(state!=="inventory")return;
 const grid=screen.querySelector(".equipment-grid");if(!grid)return;
 if(before!==selectedItem)tryOn=true;
 const wrap=document.createElement("div");wrap.className="hero3d-wrap";grid.before(wrap);wrap.append(host,grid);
 sync(true);caption();
 if(!raf){last=performance.now();raf=requestAnimationFrame(draw)}
};
})();
