const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),panel=$('section'),home=$('#cover'),pauseBtn=$('#pause'),W=400,pi=Math.PI,rand=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
let H,mode,player,z,loot,fx,t,score,next,shot,level,xp,need,boss,stick,angle,keys={},sound=true,ac,wp=0,save={best:0,coins:0,power:0}
try{Object.assign(save,JSON.parse(localStorage.nw27||'{}'))}catch{}
function persist(){try{localStorage.nw27=JSON.stringify(save)}catch{}}
function resize(){H=400*cv.clientHeight/cv.clientWidth;cv.width=800;cv.height=H*2;c.setTransform(2,0,0,2,0,0)}
onresize=resize;resize()
for(let n=0;n<24;n++){let e=document.createElement('i');e.style.cssText='left:'+rand()*95+'%;bottom:'+rand()*45+'%;animation-delay:-'+rand()*5+'s';home.prepend(e)}
function beep(f,d=.08,v=.03){if(!ac||!sound)return;let o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.25,ac.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function state(m){mode=m;home.hidden=m!='home';panel.hidden=m!='panel';pauseBtn.hidden=m!='play';stick=null;keys={}}
function menu(){state('home');$('#record').textContent='Rekord: '+save.best+' zombie   •   Monety: '+save.coins}
function dialog(title,desc,...buttons){state('panel');panel.innerHTML='<h2>'+title+'</h2><p>'+desc+'</p>';buttons.forEach(([label,fn,primary])=>{let b=document.createElement('button');b.innerHTML=label;b.onclick=fn;if(primary)b.className='go';panel.append(b)})}
function gear(){let price=40*(save.power+1);dialog('ARSENAŁ','Monety: '+save.coins+' • Obrażenia +'+save.power*10+'%<br>Każdy pokonany zombie daje monetę.',...['Karabinek','Strzelba'].map((s,i)=>[(wp==i?'✓ ':'')+s+'<em>'+(i?'5 pocisków • duży rozrzut':'Szybkie, precyzyjne strzały')+'</em>',()=>{wp=i;gear()}]),[save.power>=8?'Maksymalna moc':'Wzmocnij obie bronie +10%<em>Koszt: '+price+' monet</em>',()=>{if(save.power<8&&save.coins>=price){save.coins-=price;save.power++;persist();gear()}else if(save.power<8)panel.querySelector('p').textContent='Brakuje monet: '+(price-save.coins)}],['Wróć',menu,true])}
$('#gear').onclick=gear
$('#help').onclick=()=>dialog('JAK GRAĆ?','Przesuwaj palcem po planszy lub użyj WASD. Broń sama celuje w najbliższego wroga.<br><br>Zbieraj turkusowe kryształy, by zdobywać ulepszenia. Czerwone apteczki przywracają zdrowie.<br><br>Przetrwaj 3 minuty, a potem pokonaj Olbrzyma. Unikaj czerwonych linii szarży.', ['Wróć',menu,true])
function resume(){state('play')}
function pause(){if(mode=='play'||mode=='paused'){dialog('PAUZA','Fala '+wave()+' • Pokonani: '+score,['Wznów',resume,true],['Dźwięk: '+(sound?'wł.':'wył.'),()=>{sound=!sound;pause()}],['Krew: '+(save.dry?'wył.':'wł.'),()=>{save.dry=!save.dry;stains=[];debris=[];persist();pause()}],['Zakończ misję',()=>finish(false)]);mode='paused'}}
pauseBtn.onclick=pause
document.onvisibilitychange=()=>{if(document.hidden&&mode=='play')pause()}
onblur=()=>{if(mode=='play')pause()}
onkeydown=e=>{keys[e.key.toLowerCase()]=1;if(e.key=='Escape')mode=='paused'?resume():pause()}
onkeyup=e=>delete keys[e.key.toLowerCase()]
cv.onpointerdown=e=>{if(mode!='play'||stick)return;cv.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.offsetX*W/cv.clientWidth,y:e.offsetY*W/cv.clientWidth,dx:0,dy:0}}
cv.onpointermove=e=>{if(stick?.id==e.pointerId){stick.dx=e.offsetX*W/cv.clientWidth-stick.x;stick.dy=e.offsetY*W/cv.clientWidth-stick.y}}
cv.onlostpointercapture=e=>{if(stick?.id==e.pointerId)stick=null}
function start(){try{ac??=new AudioContext();ac.resume()}catch{}
player={x:0,y:0,hp:100,inv:0,speed:122,power:1+save.power*.1,rate:1,multi:0,mag:67,drone:0}
debris=[];stains=[];flash=-5;z=[];loot=[];fx=[];t=score=shot=xp=angle=next=0;level=1;need=5;boss=null;resume();for(let i=0;i<5;i++)spawn(0,148+i*23)}
$('#start').onclick=start
function finish(win){save.coins+=score+(win?100:0);save.best=Math.max(score,save.best);persist();dialog(win?'ŚWIT!':'KONIEC WARTY',clock(t)+' • Pokonani: '+score+'<br>Zdobyte monety: '+(score+(win?100:0)),['Jeszcze raz',start,true],['Arsenał',gear],['Do bazy',menu])}
function upgrade(){xp-=need;need+=3;level++;beep(1200,.3)
let p=player,opts=[['Kaliber','+35% obrażeń',()=>p.power+=.35],['Szybki spust','+25% szybkostrzelności',()=>p.rate+=.25],['Sprint','+20 do prędkości',()=>p.speed+=20],['Magnes','+50 do zasięgu zbierania',()=>p.mag+=50],['Dron','Dodatkowy dron bojowy na orbicie',()=>p.drone++]]
if(p.multi<4)opts.push(['Salwa','+1 pocisk na strzał',()=>p.multi++])
if(p.hp<90)opts.push(['Opatrunek','Odzyskaj 45 punktów zdrowia',()=>p.hp=Math.min(100,p.hp+45)])
let cards=[];while(cards.length<3){let [s,d,f]=opts.splice(Math.floor(rand()*opts.length),1)[0];cards.push([s+'<em>'+d+'</em>',()=>{f();resume()}])}
dialog('POZIOM '+level,'Wybierz ulepszenie na tę misję',...cards)}
const clock=n=>[Math.floor(n/60),Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(':'),wave=()=>Math.min(6,1+Math.floor(t/30))
function spawn(k,r=235){let a=rand()*2*pi,hp=[20+wave()*4,16+wave()*2,90+wave()*10,1500][k],e={x:player.x+r*Math.cos(a),y:player.y+r*Math.sin(a),hp,max:hp,k,r:[12,10,19,32][k],speed:[33+wave()*4,93+wave()*3,30,51][k],cd:3,hit:0,seed:rand()*8};z.push(e);return e}
function burst(e,col){for(let i=0;i<7;i++)fx.push({x:e.x,y:e.y,vx:rand()*130-65,vy:rand()*130-65,life:.27,col})}
function hit(e,d){if(e.hp<=0)return;e.hp-=d;e.hit=.09;spray(e,e.hp<=0);if(e.hp<=0){score++;loot.push({x:e.x,y:e.y,heal:rand()<.055});if(loot.length>240)loot.shift()}}
function step(dt){
let p=player;t+=dt;advance(dt);p.inv-=dt;shot-=dt;next-=dt
let x=stick?stick.dx/38:(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),y=stick?stick.dy/38:(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),l=Math.max(1,Math.hypot(x,y))
p.x+=x/l*p.speed*dt;p.y+=y/l*p.speed*dt;p.moving=x||y;if(p.moving)angle=Math.atan2(y,x)
if(t>=180&&!boss)boss=spawn(3,240)
if(next<=0&&z.length<105){next=boss?.85:.78-wave()*.096;let n=rand();spawn(wave()>2&&n<.14?2:wave()>1&&n<.39?1:0)}
let target,min=215
for(let i=0;i<z.length;i++){
let e=z[i],d=dist(e,p)||.01,dx=(p.x-e.x)/d,dy=(p.y-e.y)/d;e.hit-=dt
if(d>520){e.x=p.x-dx*300;e.y=p.y-dy*300;continue}
if(d<min){min=d;target=e}
if(e.k==3&&(e.cd-=dt)<=0){if(!e.aim)e.aim={dx,dy};if(e.cd<-.95){e.x+=e.aim.dx*dt*455;e.y+=e.aim.dy*dt*455;if(e.cd< -1.65){e.cd=3;e.aim=null}}}
else{e.x+=dx*dt*e.speed;e.y+=dy*dt*e.speed}
for(let j=0;j<i;j++){let b=z[j],u=e.x-b.x,v=e.y-b.y,r=(e.r+b.r)*.88;if(Math.abs(u)<r&&Math.abs(v)<r){let len=Math.hypot(u,v)||1;if(len<r){let f=(r-len)*.5/len;e.x+=u*f;e.y+=v*f;b.x-=u*f;b.y-=v*f}}}
if(d<e.r+10&&p.inv<=0){p.hp-=[12,10,20,27][e.k];p.inv=1;beep(120,.25,.18);burst(p,'#ff6464');if(p.hp<=0)return finish(false)}
}
if(target){angle=Math.atan2(target.y-p.y,target.x-p.x);if(shot<=0){fire();shot=(wp?.78:.27)/p.rate;beep(wp?180:300,.12,.1)
let n=(wp?5:1)+p.multi
for(let i=0;i<n;i++){let a=angle+(i%2?-(i+1)/2:i/2)*(wp?.13:.105),u=Math.cos(a),v=Math.sin(a),reach=225,b=null
for(let e of z){let dx=e.x-p.x,dy=e.y-p.y,s=dx*u+dy*v;if(e.hp>0&&s>=0&&s<reach&&Math.abs(dx*v-dy*u)<e.r+3){b=e;reach=s}}
fx.push({x:p.x+u*28,y:p.y+v*22-5,u:u*(reach-28),v:v*(reach-22)-4,life:.085});if(b)hit(b,(wp?29:19)*p.power)
}}}
for(let i=0;i<p.drone;i++){let a=t*3+i*2*pi/p.drone,b={x:p.x+67*Math.cos(a),y:p.y+67*Math.sin(a)};for(let e of z)if(dist(e,b)<e.r+10)hit(e,dt*160)}
z=z.filter(e=>e.hp>0);if(boss&&boss.hp<=0)return finish(true)
loot=loot.filter(b=>{let d=dist(b,p);if(d<16){if(b.heal)p.hp=Math.min(100,p.hp+25);else xp++;beep(880,.06);return false}if(d<p.mag){b.x+=(p.x-b.x)*dt*8;b.y+=(p.y-b.y)*dt*8}return true})
fx=fx.filter(b=>{if(b.col){b.x+=b.vx*dt;b.y+=b.vy*dt}return (b.life-=dt)>0})
if(xp>=need)upgrade()
}
const ink='#0b1c29',gold='#ffd245',mint='#40f6ea'
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(x,y,r,col,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,2*pi);c.fillStyle=col;c.fill()}
function line(x,y,X,Y,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function label(s,x,y,size=16,col='white'){c.textAlign='center';c.font='900 '+size+'px Arial';c.fillStyle=col;c.fillText(s,x,y)}
let tile=document.createElement('canvas');tile.width=tile.height=720
function field(){
let g=tile.getContext('2d');g.fillStyle='#264b43';g.fillRect(0,0,720,720)
for(let i=0;i<4700;i++){g.fillStyle=['#86ab531f','#14362830','#739c751f'][i%3];g.beginPath();g.arc(rand()*720,rand()*720,i<320?rand()*33:rand()*3,0,7);g.fill()}
for(let i=0;i<300;i++){let x=rand()*720,y=rand()*720;g.fillStyle=i%6?'#56865c':'#d69d4b';for(let j=-1;j<2;j++){g.beginPath();g.moveTo(x-2,y);g.lineTo(x+j*5,y-4-rand()*6);g.lineTo(x+2,y);g.fill()}}
for(let [x,y,a] of [[145,170,.35],[540,517,-.65],[500,100,1.3]]){
g.save();g.translate(x,y);g.rotate(a);for(let i=0;i<8;i++){g.fillStyle='#13262c80';g.fillRect(i*15,4,13,39);g.fillStyle='#654939';g.fillRect(i*15,0,12,35);g.fillStyle='#967154';g.fillRect(i*15,0,4,34)}
for(let i of [6,25]){g.fillStyle='#392f2a';g.fillRect(-3,i,125,6);g.fillStyle='#85674d';g.fillRect(-3,i,125,3)}g.restore()}
}
field()
function draw(){
let p=player,X=200-p.x,Y=H*.49-p.y
c.save();c.translate(X,Y)
for(let x=Math.floor(-X/720)*720;x<W-X;x+=720)for(let y=Math.floor(-Y/720)*720;y<H-Y;y+=720)c.drawImage(tile,x,y)
let glow=c.createRadialGradient(p.x,p.y,25,p.x,p.y,420);glow.addColorStop(0,'#beee6d27');glow.addColorStop(1,'#00173299');box(-X,-Y,W,H,glow)
dot(p.x,p.y,215,'#d7ffff08');c.strokeStyle='#e2ffff35';c.lineWidth=1;c.stroke()
for(let b of stains){c.globalAlpha=Math.min(.83,(b.end-t)*.65);dot(b.x,b.y,b.r,'#681123',b.r*.72);dot(b.x-1,b.y-1,b.r*.6,'#a00f21',b.r*.38)}c.globalAlpha=1
for(let b of loot){dot(b.x,b.y,10,b.heal?'#ff45454a':'#1efbff30');if(b.heal){box(b.x-7,b.y-6,14,12,'#dc4242');box(b.x-5,b.y-1,10,3,'white');box(b.x-1,b.y-4,3,9,'white')}else{c.save();c.translate(b.x,b.y);c.rotate(.785);box(-4,-4,8,8,mint);box(-3,-3,4,4,'white');c.restore()}}
if(boss?.aim){let b=boss;line(b.x,b.y,b.x+b.aim.dx*320,b.y+b.aim.dy*320,'#ff334d70',78)}
let visible=z.filter(e=>Math.abs(p.x-e.x)<260&&Math.abs(p.y-e.y)<H*.55+85)
visible.push(p);visible.sort((a,b)=>a.y-b.y)
for(let e of visible)actor(e)
for(let b of fx)if(b.col)box(b.x,b.y,4,4,b.col);else{c.globalAlpha=b.life/.085;line(b.x,b.y,b.x+b.u,b.y+b.v,'#ffc74075',6);line(b.x,b.y,b.x+b.u,b.y+b.v,'#fff797',2);c.globalAlpha=1}
effects()
for(let i=0;i<p.drone;i++){let a=t*3+i*2*pi/p.drone,x=p.x+67*Math.cos(a),y=p.y+67*Math.sin(a);dot(x,y,13,'#41fbff40');dot(x,y,9,ink);dot(x,y,6,mint);dot(x,y,3,'white')}
box(p.x-22,p.y+22,44,6,ink);box(p.x-21,p.y+23,42*p.hp/100,4,'#93ff68')
c.restore()
if(p.inv>.78)box(0,0,W,H,'#fb363632')
box(0,0,W,77,'#041728d9');box(0,73,W,4,'#225066');box(0,73,W*Math.min(1,xp/need),4,mint)
label('♥ '+p.hp,48,33,20,'#ff7973');label('POZ. '+level,48,58,13,mint)
label(boss?'BOSS':clock(Math.ceil(180-t)),190,36,26,gold);label('FALA '+wave()+' / 6',190,58,12)
label(score,301,34,21);label('ZOMBIE',301,57,12)
if(boss){box(50,90,300,9,ink);box(50,90,300*boss.hp/boss.max,9,'#ff5757');label('OLBRZYM',200,118,14)}
let j=stick||{x:200,y:H-106,dx:0,dy:0},m=Math.max(1,Math.hypot(j.dx,j.dy)/40)
dot(j.x,j.y,54,'#03172655');c.strokeStyle='#fff5';c.lineWidth=2;c.stroke();dot(j.x+j.dx/m,j.y+j.dy/m,23,'#ffffff60')
if(t<5&&!stick)label('Przeciągnij palcem, aby się poruszać',200,H-31,15)
}
let last=0
function run(ms){if(mode=='play'){step(Math.min(.05,(ms-last)/1000));draw()}last=ms;requestAnimationFrame(run)}
menu();requestAnimationFrame(run)
