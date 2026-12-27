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
const GREEN="#3f6b35",HOOD="#2f6040",CAPE="#1f5b4c",LEATHER="#7a4a27",DARK="#4a2d1a",PANTS="#5d5236",BOOT="#70431f",SKIN="#d29a72",HAIR="#5a3418";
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
const FOOT={[-1]:V(-.25,.14,-.02),[1]:V(.32,.14,.1)},KNEE={[-1]:V(-.22,.86,.02),[1]:V(.27,.86,.1)};

/* ---------- twarz: gęsta siatka + nakładki na oczy, brwi i usta ---------- */
const HS=.278,HY=3.025,HZ=.02;
// wysokość (broda -1, czubek 1), połowa szerokości, głębokość z przodu i z tyłu
const HEAD_SHAPE=[[-1.02,.08,.46,-.12],[-.95,.31,.66,.02],[-.82,.46,.71,.16],[-.62,.6,.69,.36],[-.4,.66,.7,.52],[-.15,.71,.71,.72],[.1,.74,.71,.86],[.35,.75,.75,.92],[.55,.73,.74,.91],[.75,.63,.63,.8],[.9,.45,.44,.57],[1,.02,.04,.04]];
const g=(d,s)=>Math.exp(-d*d/(s*s));
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
function headSection(y){
 let i=1;while(i<HEAD_SHAPE.length-1&&HEAD_SHAPE[i][0]<y)i++;
 const a=HEAD_SHAPE[i-1],b=HEAD_SHAPE[i],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
 return [1,2,3].map(k=>a[k]+(b[k]-a[k])*t);
}
function relief(x,y){
 const X=Math.abs(x),ridge=smooth(.16,.02,y)*smooth(-.46,-.36,y),down=Math.max(0,Math.min(1,(.12-y)/.48));
 return -.1*g(X-.29,.15)*g(y-.03,.11)+.065*g(y-.19,.075)*g(X-.27,.27)
  +ridge*(.045+.15*down)*g(x,.08+.035*down)+.045*g(y+.33,.08)*g(x,.095)+.06*g(y+.37,.055)*g(X-.11,.06)
  +.035*g(y+.17,.15)*g(X-.47,.17)+.055*g(y+.55,.04)*g(x,.19)+.05*g(y+.665,.042)*g(x,.17)
  -.035*g(y+.77,.04)*g(x,.2)+.065*g(y+.89,.09)*g(x,.22);
}
const isHair=(x,y,z)=>{const X=Math.abs(x);return y>.6+.1*g(X-.45,.18)-.05*g(x+.3,.2)||(X>.63&&y>-.12&&z<.42)||(z<.05&&y>-.45)};
function skinPoint(y,t){
 const [w,f,b]=headSection(y),c=Math.cos(t),s=Math.sin(t);
 let x=w*Math.sign(s)*Math.pow(Math.abs(s),.9),z=c>0?f*Math.pow(c,.72):b*c;
 if(c>0)z+=relief(x,y)*smooth(0,.45,c);
 if(isHair(x,y,z)){
  const vol=.07+.09*g(y-.82,.22)*g(x-.12,.5)*smooth(-.2,.5,c);
  x*=1+vol;z*=1+vol*.8;y+=vol*.55*smooth(.5,.9,y);
 }
 return [x,y,z];
}
const world=p=>[p[0]*HS,HY+p[1]*HS,HZ+p[2]*HS];
const mix=(a,b,k)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,"0")).join("");
const noise=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
function skinColour(x,y,z){
 const X=Math.abs(x);
 if(isHair(x,y,z)){
  const strand=.5+.3*Math.sin((y-x*.45)*34)+.2*noise(Math.round((y-x*.45)*14),3),part=g(x+.38-(y-.7)*.2,.022)*smooth(.65,.75,y)*(z>0?1:0);
  return mix(mix("#4b3b2c","#8b7458",strand*.8),"#c49a79",part*.7);
 }
 let col="#c9946f";
 col=mix(col,"#d9a985",.6*g(y-.42,.25)*g(x,.4)+.5*g(x,.05)*g(y+.1,.25));
 col=mix(col,"#b97560",.35*g(X-.44,.18)*g(y+.22,.14)+.4*g(X-.1,.08)*g(y+.36,.06));
 col=mix(col,"#94654c",.55*g(X-.29,.15)*g(y-.11,.06));
 // zarost: szczęka, broda i wąsy
 const jaw=smooth(-.36,-.62,y+X*X*.45)+.85*g(y+.46,.045)*g(x,.27)+.45*smooth(.5,.68,X)*smooth(.05,-.3,y);
 const lips=g(y+.61,.09)*g(x,.22);
 return mix(col,"#4e3a2e",Math.max(0,Math.min(1,jaw)-lips*.9)*(.5+.18*noise(Math.round(x*90),Math.round(y*90))));
}
function head(out){
 const cols=64,rows=54,T=i=>{const u=i/cols*2-1;return Math.PI*Math.sign(u)*Math.pow(Math.abs(u),1.5)};
 const grid=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>skinPoint(-1.02+2.02*j/rows,T(i))));
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const q=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]],m=[0,1,2].map(k=>(q[0][k]+q[1][k]+q[2][k]+q[3][k])/4);
  const u=[0,1,2].map(k=>q[2][k]-q[0][k]),v=[0,1,2].map(k=>q[3][k]-q[1][k]);
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(...n);if(l<1e-9)continue;n=n.map(a=>a/l);
  if(n[0]*m[0]+n[1]*m[1]*.3+n[2]*m[2]<0)n=n.map(a=>-a);
  out.push({pts:q.map(world),n,col:skinColour(...m),two:false,glow:0,metal:0,lift:0,wave:0});
 }
 // nakładki leżące na powierzchni twarzy
 const zAt=(x,y)=>{const [w,f]=headSection(y),s=Math.min(.98,Math.pow(Math.abs(x)/w,1/.9));return f*Math.pow(Math.sqrt(1-s*s),.72)+relief(x,y)};
 const decal=(pts,col,lift,glow=0)=>{
  const P=pts.map(([x,y])=>world([x,y,zAt(x,y)+.012+lift*.05])),mx=pts.reduce((a,p)=>a+p[0],0)/pts.length;
  const l=Math.hypot(mx*.7,1);
  out.push({pts:P,n:[mx*.7/l,0,1/l],col,two:false,glow,metal:0,lift,wave:0});
 };
 const oval=(cx,cy,rx,ry,col,lift,glow)=>decal(Array.from({length:14},(_,i)=>[cx+Math.cos(i/14*TAU)*rx,cy+Math.sin(i/14*TAU)*ry]),col,lift,glow);
 const band=(pts,col,lift)=>{for(let i=1;i<pts.length;i++){const [x,y,w]=pts[i-1],[X,Y,W]=pts[i];decal([[x,y+w],[X,Y+W],[X,Y-W],[x,y-w]],col,lift)}};
 for(const s of S){
  const E=(dx,dy,w=0)=>[s*(.29+dx),.025+dy,w],top=[E(-.135,-.005),E(-.07,.042),E(0,.058),E(.075,.046),E(.135,.008)],low=[E(.135,.008),E(.065,-.034),E(-.005,-.044),E(-.075,-.033),E(-.135,-.005)];
  decal([...top,...low.slice(1,-1)],"#d6cdc3",.045);
  oval(s*.288,.03,.052,.047,"#4b5d50",.055);oval(s*.288,.03,.037,.035,"#748a76",.06);oval(s*.288,.03,.019,.019,"#14100d",.065);
  oval(s*.288+.018,.048,.009,.009,"#ffffff",.07,.9);
  band(top.map(([x,y],i)=>[x,y+.004,[.008,.016,.018,.016,.009][i]]),"#3a261c",.072);
  band(low.map(([x,y])=>[x,y,.006]),"#8d5b47",.05);
  band([[s*.09,.155,.028],[s*.2,.19,.037],[s*.34,.2,.033],[s*.45,.185,.022],[s*.52,.155,.008]],"#3b2b1e",.06);
  oval(s*.072,-.425,.034,.014,"#5e3428",.05);
 }
 decal([[-.2,-.595],[-.1,-.55],[-.035,-.54],[0,-.552],[.035,-.54],[.1,-.55],[.2,-.595],[.08,-.605],[0,-.6],[-.08,-.605]],"#9f5f52",.045);
 decal([[-.185,-.605],[-.08,-.615],[0,-.61],[.08,-.615],[.185,-.605],[.1,-.67],[0,-.69],[-.1,-.67]],"#b47262",.045);
 band([[-.215,-.592,.004],[-.08,-.606,.009],[0,-.601,.008],[.08,-.606,.009],[.215,-.592,.004]],"#54302a",.06);
 // uszy
 for(const s of S){ball(out,world([s*.75,-.08,-.06]),.028,.062,.045,"#c48a68",{},0,1,10,8);ball(out,world([s*.79,-.08,-.04]),.012,.032,.022,"#9b6450",{lift:.03},0,1,8,6)}
}
function body(out){
 head(out);
 tube(out,V(0,2.58,-.02),V(0,2.86,.0),.135,.115,"#b8825f",{},18);
}
const build={
 helmet(out,L){
  const {r,trim,jewel}=L;
  // kaptur: jedna powierzchnia biegnąca od brzegu wokół twarzy do tyłu głowy
  const ctrl=[[-.17,2.7],[-.29,2.88],[-.315,3.1],[-.27,3.29],[-.15,3.41],[0,3.45],[.15,3.41],[.27,3.29],[.315,3.1],[.29,2.88],[.17,2.7]];
  const spline=t=>{const i=Math.min(ctrl.length-2,Math.floor(t)),u=t-i,p=k=>ctrl[Math.max(0,Math.min(ctrl.length-1,i+k))];
   return [0,1].map(a=>.5*(2*p(0)[a]+(p(1)[a]-p(-1)[a])*u+(2*p(-1)[a]-5*p(0)[a]+4*p(1)[a]-p(2)[a])*u*u+(3*p(0)[a]-p(-1)[a]-3*p(1)[a]+p(2)[a])*u*u*u))};
  const N=30,K=10,rim=Array.from({length:N+1},(_,i)=>spline(i/N*(ctrl.length-1)));
  const P=(i,k)=>{const t=k/K,[x,y]=rim[i],w=Math.sqrt(1-t*t*.97)*(1+.22*Math.sin(Math.PI*t));
   return V(x*w,3.06+(y-3.06)*w-.04*t,.2+.05*g(y-3.45,.2)-t*.68)};
  for(let k=0;k<K;k++)for(let i=0;i<N;i++){face(out,[P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1)],HOOD,{},V(0,3.05,-.08));out[out.length-1].two=true}
  for(let i=0;i<N;i++){tube(out,P(i,0),P(i+1,0),.03,.03,HOOD,{lift:.05},6);const a=P(i,0),b=P(i+1,0);tube(out,V(a[0],a[1],a[2]+.025),V(b[0],b[1],b[2]+.025),.013,.013,trim,{metal:.7,lift:.09},5)}
  if(r>=1)gem(out,V(0,3.47,.3),.035+r*.007,jewel);
  if(r>=3)for(const s of S)leaf(out,V(s*.3,3.28,.14),V(s*.31,3.04,.12),V(s*.5,3.36,-.08),trim,TRIM[5]);
  if(r>=4)for(const s of S){tube(out,V(s*.28,3.3,.06),V(s*.44,3.52,-.02),.05,.028,trim,{metal:.8});tube(out,V(s*.44,3.52,-.02),V(s*.42,3.76,.06),.028,.002,trim,{metal:.8})}
  if(r>=5)for(let i=0;i<10;i++){const t=i/10*TAU;gem(out,V(Math.cos(t)*.48,3.8,Math.sin(t)*.48),.045,jewel)}
 },
 armor(out,L){
  const {r,trim,jewel,o}=L;
  // tunika
  flat(out,.72,()=>{tube(out,V(0,1.66,0),V(0,2.0,0),.34,.31,GREEN,{},18);tube(out,V(0,2.0,0),V(0,2.42,0),.31,.42,GREEN,{},18);tube(out,V(0,2.42,0),V(0,2.68,0),.42,.19,GREEN,{},18)});
  for(const s of S){const A=ARM(s);limb(out,[[A[0],.15],[A[1],.11]],GREEN)}
  // skrzyżowane pasy
  for(const s of S)limb(out,[[V(s*.3,2.54,.19),.035],[V(s*.12,2.3,.3),.035],[V(-s*.1,2.02,.25),.035],[V(-s*.27,1.82,.2),.035]],LEATHER,{lift:.12});
  gem(out,V(0,2.21,.33),r>=3?.085:.05,r>=2?jewel:trim);
  // dolne płaty tuniki
  for(let i=0;i<10;i++){const a=(i+.5)/10*TAU,b=(i-.1)/10*TAU,d=(i+1.1)/10*TAU,P=(t,rad,y)=>V(Math.sin(t)*rad,y,Math.cos(t)*rad*.75);
   leaf(out,P(b,.34,1.7),P(d,.34,1.7),P(a,.46,i%2?1.14:1.25),i%2?GREEN:"#4c7a3a",trim)}
  // naramienniki z liści
  for(const s of S){const layers=r<0?1:Math.min(3,1+(r>>1));
   for(let k=0;k<layers;k++){ball(out,V(s*(.43+k*.035),2.57-k*.11,0),.2-k*.018,.11,.21-k*.02,k%2?GREEN:HOOD,{lift:.05},0,.55,14,5);
    leaf(out,V(s*(.5+k*.03),2.56-k*.11,.17),V(s*(.5+k*.03),2.56-k*.11,-.17),V(s*(.74+k*.02),2.4-k*.13,.02),HOOD,trim)}
   if(r>=4)tube(out,V(s*.5,2.66,0),V(s*.72,2.94,-.06),.055,.003,trim,{metal:.8},6);
  }
  // peleryna z poszarpanym złotym brzegiem
  const nu=18,nv=12,lining=r>=5?"#6d1f45":r>=4?"#2b6a52":CAPE;
  const P=(i,j)=>{const u=i/nu-.5,v=j/nv,w=.78+v*(.85+(r>=3?.15:0)),hem=j===nv?(i%3===0?-.17:i%3===1?.03:-.04):0;
   return V(u*w+u*v*.15,2.66-v*(2.12+(r>=3?.15:0))+hem,-.3-v*.28-Math.cos(u*Math.PI)*.1+Math.abs(u)**2*(.85-v*.3)+Math.sin(u*26)*.05*v)};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)face(out,[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],lining,{wave:1});
  for(let i=0;i<nu;i++)tube(out,P(i,nv),P(i+1,nv),.026,.026,trim,{metal:.6,lift:.05,wave:1},5);
  for(let j=0;j<nv;j++)for(const i of [0,nu])tube(out,P(i,j),P(i,j+1),.022,.022,trim,{metal:.6,lift:.05,wave:1},5);
  // kołnierz płaszcza i klamra
  for(const s of S){limb(out,[[V(s*.19,2.74,.1),.075],[V(s*.3,2.62,.17),.075],[V(s*.09,2.56,.3),.05]],HOOD,{lift:.1});gem(out,V(s*.09,2.57,.36),.045,trim)}
  // kołczan ze strzałami
  tube(out,V(.12,1.9,-.66),V(-.34,2.74,-.6),.11,.13,LEATHER,{},10);
  for(let i=0;i<6;i++){const x=-.42-(i%3)*.075,y=2.98+(i%2)*.09,z=-.56-(i>2?.08:0);tube(out,V(-.32,2.72,z),V(x,y,z),.012,.012,"#c9a66b",{},4);
   face(out,[V(x-.07,y+.13,z),V(x+.03,y+.01,z),V(x-.08,y-.02,z)],"#6f9a3e",{})}
 },
 gloves(out,L){
  const {r,trim,jewel,o}=L;
  for(const s of S){const A=ARM(s),m=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),E=A[1],H=A[2];
   limb(out,[[E,.11],[H,.08]],LEATHER);
   tube(out,m(E,H,.12),m(E,H,.82),.135,.108,r>=4?trim:"#8b5a2c",o,14);
   for(const k of [.12,.46,.82])tube(out,m(E,H,k-.035),m(E,H,k+.035),.145-k*.035,.142-k*.035,trim,{metal:.7,lift:.04},14);
   ball(out,m(E,H,1.17),.088,.11,.09,r>=2?DARK:SKIN,{lift:.04},0,1,12,8);
   if(r>=2)gem(out,[...m(E,H,.5).slice(0,2),m(E,H,.5)[2]+.14],.04,jewel);
   if(r>=4)leaf(out,m(E,H,.05),m(E,H,.4),[E[0]+s*.24,E[1]+.12,E[2]],HOOD,trim);
  }
 },
 pants(out,L){
  const {r,trim,jewel}=L;
  flat(out,.75,()=>tube(out,V(0,1.4,0),V(0,1.68,0),.27,.32,PANTS,{},16));
  for(const s of S){limb(out,[[V(s*.17,1.55,0),.17],[KNEE[s],.125],[V(FOOT[s][0]*.98,.48,FOOT[s][2]),.095]],PANTS);
   if(r>=1)ball(out,[KNEE[s][0],.88,KNEE[s][2]+.11],.08,.11,.045,r>=3?trim:LEATHER,{metal:r>=3?.7:0,lift:.06},0,1,10,6);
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
   ball(out,V(x+s*.02,.11,z+.1),.13,.11,.24,BOOT,o,0,1,14,8);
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
   const pt=(y,x,z=0)=>V(H[0]+.02+x*k,H[1]-.06+y*k,H[2]+.04+z);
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
let zoom=false,near=0;
const host=document.createElement("div");host.className="hero3d";
host.innerHTML='<canvas tabindex="0" aria-label="Model 3D łowcy. Przeciągnij lub użyj strzałek, aby obrócić."></canvas><p class="hero3d-note" role="status"></p><button type="button" class="btn sub hero3d-face" aria-pressed="false">Zbliż twarz</button><button type="button" class="btn sub hero3d-try"></button>';
const cv=host.querySelector("canvas"),note=host.querySelector(".hero3d-note"),btn=host.querySelector(".hero3d-try"),zb=host.querySelector(".hero3d-face"),c=cv.getContext("2d");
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
 if(!turned&&!still)yaw=(.3+Math.sin(now/3200)*.35)*(zoom?.6:1);
 const t=now/1000,cos=Math.cos(yaw),sin=Math.sin(yaw),F=8,far=Math.min(H/4.4,W/2.5);
 near=still?+zoom:near+(+zoom-near)*Math.min(1,dt*7);
 const unit=far+(Math.min(H/1.1,W/.95)-far)*near,focus=1.95+(3.08-1.95)*near;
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
zb.onclick=()=>{zoom=!zoom;yaw=zoom?0:.3;turned=false;zb.textContent=zoom?"Cała postać":"Zbliż twarz";zb.setAttribute("aria-pressed",String(zoom))};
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
