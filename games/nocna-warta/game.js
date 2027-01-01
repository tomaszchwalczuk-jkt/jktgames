const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),panel=$('section'),home=$('#cover'),pauseBtn=$('#pause'),W=400,pi=Math.PI,rand=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
let H,mode,player,z,loot,fx,t,score,next,shot,level,xp,need,boss,stick,angle,keys={},sound=true,ac,wp=0,save={best:0,coins:0,power:0}
try{Object.assign(save,JSON.parse(localStorage.nw27||'{}'))}catch{}
function persist(){try{localStorage.nw27=JSON.stringify(save)}catch{}}
function resize(){H=400*cv.clientHeight/cv.clientWidth;cv.width=800;cv.height=H*2;c.setTransform(2,0,0,2,0,0)}
onresize=resize;resize()
for(let n=0;n<24;n++){let e=document.createElement('i');e.style.cssText='left:'+rand()*95+'%;bottom:'+rand()*45+'%;animation-delay:-'+rand()*5+'s';home.prepend(e)}
function beep(f,d=.08,v=.03){if(!ac||!sound)return;let o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.25,ac.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function state(m){mode=m;hub.hidden=m!=="hub";home.hidden=m!='home';panel.hidden=m!='panel';pauseBtn.hidden=m!='play';stick=null;keys={}}
const guns=[
 ['Karabinek',19,.27,0,'Precyzyjny ogień','#80d7ad'],
 ['Strzelba',29,.78,0,'5 śrutów na strzał','#ffb963'],
 ['Szerszeń',13,.12,100,'Szybkostrzelny pistolet maszynowy','#50d2ef'],
 ['Sokół',96,.86,220,'Przebija do 6 celów','#9cafff'],
 ['Zamieć',35,.32,330,'Spowalnia o 55% na 2 s','#5af2ff'],
 ['Burza',51,.46,480,'Prąd przeskakuje na 3 cele','#cd90ff'],
 ['Kometa',142,1.08,620,'Wybuch w promieniu 65 pól','#ff875b'],
 ['Helios',30,.19,900,'Laser przeszywa całą linię','#ffe268']
]
const maps=[
 ['Stara farma','Olbrzym','Klasyczne starcie','transparent'],
 ['Zamarznięty trakt','Lodowy taran','Więcej biegaczy','#406fbd63'],
 ['Czerwony jar','Kruszyciel','Pancerni od pierwszej fali','#a742296b'],
 ['Moczary','Topielec','Toksyczne kałuże','#75992352'],
 ['Ostatni bastion','Generał','Kałuże i szybkie szarże','#66277560']
]
const hub=$('#hub'),list=$('#list'),day=()=>new Date().toLocaleDateString('sv-SE')
save={levels:[1,1,0,0,0,0,0,0],chosen:0,stage:0,cleared:0,kills:0,crystals:0,bosses:0,claims:[],days:0,lastDay:'',camp:Date.now(),armor:0,boots:0,...save}
wp=save.chosen
let stage=save.stage,page=0,pools=[],rings=[],poolTime=0
persist()
function limit(){return 100+save.armor*10}
function power(i){return 1+save.power*.1+Math.max(0,save.levels[i]-1)*.15}
function tasks(){return [
 ['Pokonaj zombie',save.kills,30,70],['Zbierz kryształy',save.crystals,25,100],
 ['Rozwiń broń do poziomu 4',Math.max(...save.levels),4,140],
 ['Pokonaj bossa',save.bosses,1,150],['Zdobądź różne bronie',save.levels.filter(Boolean).length,4,220],
 ['Pokonaj zombie',save.kills,800,300],['Ukończ całą kampanię',save.cleared,5,600]
]}
function menu(){
 state('home')
 $('#zone').textContent='0'+(stage+1)+' / '+maps[stage][0]
 $('#record').textContent=guns[wp][0]+' · Rekord '+save.best+' · 🪙 '+save.coins
 $('#tasks').textContent='Zadania'+(tasks().some(([,v,n],i)=>v>=n&&!save.claims.includes(i))?' •':'')
 $('#shop').textContent='Sklep'+(save.lastDay!==day()?' •':'')
}
function gear(){openHub(0)}
function gunArt(i){
 let color=guns[i][5],end=[94,102,79,118,92,90,104,111][i]
 return '<svg viewBox="0 0 128 53" aria-hidden="true"><g stroke="#061729" stroke-width="2" stroke-linejoin="round" fill="#728597"><path d="M5 19H60V29H22L5 38Z"/><rect x="55" y="19" width="'+(end-50)+'" height="'+(i===6?15:7)+'"/><path d="M30 22H44L36 46H27Z"/><path fill="'+color+'" d="M46 26H58L65 43L53 46Z"/><rect x="24" y="14" width="50" height="17" rx="3" fill="'+color+'"/><path d="M31 19H52M31 24H46M61 18V26M66 18V26"/><rect x="'+end+'" y="16" width="7" height="'+(i===6?21:13)+'" fill="'+color+'"/>'+
 (i===3?'<path d="M38 14V8H58V14"/><rect x="30" y="4" width="37" height="7"/>':'')+
 (i===1?'<rect x="69" y="24" width="22" height="7"/>':'')+
 (i>=4?'<circle cx="49" cy="21" r="9" fill="#17344c"/><circle cx="49" cy="21" r="5" fill="'+color+'"/>':'')+'</g></svg>'
}
function card(title,body,actions=[],active=false,tone=''){
 let el=document.createElement('article')
 if(active)el.className='selected'
 if(tone)el.style.setProperty('--tone',tone)
 el.innerHTML='<h3>'+title+'</h3><p>'+body+'</p>'
 if(actions.length){
 let foot=document.createElement('footer')
 for(let [label,fn,hot] of actions){
 let btn=document.createElement('button');btn.textContent=label;btn.disabled=!fn
 if(hot)btn.className='hot'
 btn.onclick=fn;foot.append(btn)
 }
 el.append(foot)}
 list.append(el)
}
function buy(price,fn,msg){
 if(save.coins<price)return $('#notice').textContent='Brakuje '+(price-save.coins)+' monet. Zagraj lub odbierz nagrody.'
 save.coins-=price;fn();persist();openHub(page,msg,true)
}
function equip(i){save.chosen=wp=i}
function openHub(id,msg='',keep=false){
 let offset=keep?list.scrollTop:0
 state('hub');page=id;list.replaceChildren()
 $('#heading').textContent=['Arsenał','Misje','Sklep','Zadania'][page]
 $('#wallet').textContent='🪙 '+save.coins
 $('#notice').textContent=msg||['Broń w ręku: '+guns[wp][0]+' • Stała premia +'+save.power*10+'%','Przetrwaj 6 fal (3 min) i pokonaj bossa.','Wszystko kupisz za monety z gry.','Postęp zapisuje się po zakończeniu misji.'][page]
 hub.querySelectorAll('nav button').forEach((b,i)=>b.className=i===id?'hot':'')
 if(page===0)guns.forEach(([name,dmg,delay,cost,desc,tone],i)=>{
 let lv=save.levels[i],price=lv*40
 let actions=lv?[[wp===i?'✓ W użyciu':'Załóż',wp===i?null:()=>buy(0,()=>equip(i),'Wybrano: '+name),wp!==i],[lv>=10?'Maks. poziom':'Ulepsz · '+price+' 🪙',lv<10?()=>buy(price,()=>save.levels[i]++,name+' • poziom '+(lv+1)):null]]:[['Kup i załóż · '+cost+' 🪙',()=>buy(cost,()=>{save.levels[i]=1;equip(i)},'Założono: '+name),true]]
 card(gunArt(i)+name,(lv?'Poz. '+lv+'/10':'Do kupienia')+' · <b>ATK '+Math.round(dmg*power(i))+'</b><br>'+desc+' · '+(1/delay).toFixed(1)+' strz./s',actions,wp===i,tone)
 })
 if(page===1)maps.forEach(([name,b,desc],i)=>{
 let locked=i>save.cleared,done=i<save.cleared
 card('0'+(i+1)+' / '+name+(done?' ✓':''),desc+'<br>Boss: '+b+' · <b>+'+(100+i*60)+' 🪙</b>',[[locked?'Ukończ misję '+i:done?'Powtórz':'Rozpocznij',locked?null:()=>{save.stage=stage=i;persist();start()},!locked]],stage===i)
 })
 if(page===2)shop()
 if(page===3)tasks().forEach(([name,v,n,reward],i)=>{
 let claimed=save.claims.includes(i),ready=v>=n&&!claimed
 card(name,Math.min(v,n)+' / '+n+' · <b>+'+reward+' 🪙</b><br><progress max="'+n+'" value="'+v+'"></progress>',[[claimed?'✓ Odebrano':ready?'Odbierz':'W toku',ready?()=>buy(0,()=>{save.claims.push(i);save.coins+=reward},'Odebrano '+reward+' monet'):null,ready]],ready)
 })
 list.scrollTop=offset
}
function shop(){
 let rewards=[100,130,160,200,230,260,400],today=day(),available=save.lastDay!==today,index=(save.days+(available?0:6))%7
 card('Dzienny zrzut','Odbieraj raz dziennie. Przerwa nie zeruje cyklu.<aside>'+rewards.map((v,i)=>'<span class="'+(i===index?'today':'')+'">'+(i<index||i===index&&!available?'✓':'D'+(i+1))+'<br><b>'+v+'</b></span>').join('')+'</aside>',[[available?'Odbierz '+rewards[index]+' 🪙':'✓ Odebrano dzisiaj',available?()=>buy(0,()=>{save.coins+=rewards[index];save.days++;save.lastDay=today},'Zrzut odebrany'):null,true]])
 let rate=30+10*save.cleared,total=Math.floor(Math.min(8,Math.max(0,Date.now()-save.camp)/3600000)*rate)
 card('Dostawy z obozu',rate+' monet na godzinę • do 8 h również poza grą',[[total?'Odbierz '+total+' 🪙':'Trwa zbiórka',total?()=>buy(0,()=>{save.coins+=total;save.camp=Date.now()},'Dostawa odebrana'):null]])
 for(let [key,name,detail,max,cost] of [['armor','Kamizelka','+10 zdrowia',6,100],['boots','Buty zwiadowcy','+6 prędkości',5,90],['power','Warsztat','+10% obrażeń wszystkich broni',8,40]]){
 let lv=save[key],price=(lv+1)*cost
 card(name+' · '+lv+'/'+max,detail+' za poziom. Na stałe.',[[lv===max?'Maks. poziom':'Ulepsz · '+price+' 🪙',lv<max?()=>buy(price,()=>save[key]++,name+' • poziom '+(lv+1)):null]])
 }
 card('Dostawa broni','Wybierz jedną z ośmiu broni i sprawdź jej statystyki.',[['Otwórz arsenał',gear,true]])
}
function finish(win){
 let earned=score+(win?100+stage*60:0)
 save.coins+=earned;save.kills+=score;save.crystals+=player.collected
 save.best=Math.max(score,save.best)
 if(win){save.bosses++;save.cleared=Math.max(save.cleared,stage+1)}
 persist()
 dialog(win?'ŚWIT!':'KONIEC WARTY',maps[stage][0]+' · '+clock(t)+'<br>Pokonani: '+score+' · +'+earned+' 🪙',win&&stage<4?['Następna misja',()=>{save.stage=++stage;persist();start()},true]:['Jeszcze raz',start,true],['Zadania',()=>openHub(3)],['Arsenał',gear],['Do bazy',menu])
}
function beam(x,y,x2,y2,tone){
 fx.push({x,y,u:x2-x,v:y2-y,life:.085,tone})
}
function shoot(target){
 const [,base,delay,,,tone]=guns[wp],p=player
 fire();shot=delay/p.rate;beep([300,180,405,150,680,820,110,1150][wp],Math.min(.2,delay),.1)
 for(let i=0;i<(wp===1?5:1)+p.multi;i++){
  let a=angle+(i%2?-(i+1)/2:i/2)*(wp===1?.13:.105),u=Math.cos(a),v=Math.sin(a)
  let hits=[]
  for(let e of z){
   let dx=e.x-p.x,dy=e.y-p.y,s=dx*u+dy*v
   if(e.hp>0&&s>=0&&s<225&&Math.abs(dx*v-dy*u)<e.r+3)hits.push([s,e])
  }
  hits.sort((a,b)=>a[0]-b[0])
  let reach=wp===7||wp===3?225:hits[0]?.[0]??225
  beam(p.x+u*24,p.y+v*20-5,p.x+u*reach,p.y+v*reach-9,wp>=4?tone:null)
  for(let [,e] of hits.slice(0,wp===7?105:wp===3?6:1)){
   let dmg=base*p.power
   hit(e,dmg)
   if(wp===4)e.frost=t+2
   if(wp===5){
    let used=new Set([e]),last=e
    for(let j=0;j<3;j++){
     let best=93,link
     for(let q of z){if(used.has(q)||q.hp<=0)continue;let d=dist(q,last);if(d<best){best=d;link=q}}
     if(!link)break
     beam(last.x,last.y-9,link.x,link.y-9,tone)
     hit(link,dmg*.72);used.add(link);last=link
    }
   }
   if(wp===6){
    rings.push({x:e.x,y:e.y,time:t})
    for(let q of z)if(q!==e&&dist(e,q)<65)hit(q,dmg*.7)
    for(let j=0;j<12;j++)particle(e.x,e.y,8,j*pi/6,160,50,'spark',.33,2)
   }
  }
 }
}
function terrain(p){
 if(stage<3)return
 if(t>=poolTime){
  poolTime=t+4
  pools.push({x:p.x,y:p.y,time:t})
 }
 pools=pools.filter(o=>t-o.time<7)
 if(p.inv<=0&&pools.some(o=>t-o.time>1.5&&dist(o,p)<43)){
  p.inv=1;p.hp-=12;burst(p,'#9bff54')
  if(p.hp<=0){finish(false);return true}
 }
}
function dialog(title,desc,...buttons){state('panel');panel.innerHTML='<h2>'+title+'</h2><p>'+desc+'</p>';buttons.forEach(([label,fn,primary])=>{let b=document.createElement('button');b.innerHTML=label;b.onclick=fn;if(primary)b.className='go';panel.append(b)})}
$('#missions').onclick=()=>openHub(1)
$('#shop').onclick=()=>openHub(2)
$('#tasks').onclick=()=>openHub(3)
$('#gear').onclick=gear
$('#help').onclick=()=>dialog('JAK GRAĆ?','Przesuwaj palcem po planszy lub użyj WASD. Broń sama celuje w najbliższego wroga.<br><br>Zbieraj turkusowe kryształy, by zdobywać ulepszenia. Czerwone apteczki przywracają zdrowie.<br><br>Przetrwaj 3 minuty, a potem pokonaj bossa. Unikaj czerwonych linii szarży.', ['Wróć',menu,true])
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
player={x:0,y:0,hp:limit(),collected:0,inv:0,speed:122+save.boots*6,power:power(wp),rate:1,multi:0,mag:67,drone:0}
rings=[];pools=[];poolTime=5;debris=[];stains=[];flash=-5;z=[];loot=[];fx=[];t=score=shot=xp=angle=next=0;level=1;need=5;boss=null;resume();for(let i=0;i<5;i++)spawn(0,148+i*23)}
$('#start').onclick=start
function upgrade(){xp-=need;need+=3;level++;beep(1200,.3)
let p=player,opts=[['Kaliber','+35% obrażeń',()=>p.power+=.35],['Szybki spust','+25% szybkostrzelności',()=>p.rate+=.25],['Sprint','+20 do prędkości',()=>p.speed+=20],['Magnes','+50 do zasięgu zbierania',()=>p.mag+=50],['Dron','Dodatkowy dron bojowy na orbicie',()=>p.drone++]]
if(p.multi<4)opts.push(['Salwa','+1 pocisk na strzał',()=>p.multi++])
if(p.hp<limit()-10)opts.push(['Opatrunek','Odzyskaj 45 punktów zdrowia',()=>p.hp=Math.min(limit(),p.hp+45)])
let cards=[];while(cards.length<3){let [s,d,f]=opts.splice(Math.floor(rand()*opts.length),1)[0];cards.push([s+'<em>'+d+'</em>',()=>{f();resume()}])}
dialog('POZIOM '+level,'Wybierz ulepszenie na tę misję',...cards)}
const clock=n=>[Math.floor(n/60),Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(':'),wave=()=>Math.min(6,1+Math.floor(t/30))
function spawn(k,r=235){let a=rand()*2*pi,hp=[20+wave()*4,16+wave()*2,90+wave()*10,1500][k]*(1+stage*.26),e={x:player.x+r*Math.cos(a),y:player.y+r*Math.sin(a),hp,max:hp,k,r:[12,10,19,32][k],speed:[33+wave()*4,93+wave()*3,30,51][k],cd:3,hit:0,seed:rand()*8};z.push(e);return e}
function burst(e,col){for(let i=0;i<7;i++)fx.push({x:e.x,y:e.y,vx:rand()*130-65,vy:rand()*130-65,life:.27,col})}
function hit(e,d){if(e.hp<=0)return;e.hp-=d;e.hit=.09;spray(e,e.hp<=0);if(e.hp<=0){score++;loot.push({x:e.x,y:e.y,heal:rand()<.055});if(loot.length>240)loot.shift()}}
function step(dt){
let p=player;t+=dt;advance(dt);p.inv-=dt;shot-=dt;next-=dt
let x=stick?stick.dx/38:(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),y=stick?stick.dy/38:(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),l=Math.max(1,Math.hypot(x,y))
p.x+=x/l*p.speed*dt;p.y+=y/l*p.speed*dt;p.moving=x||y;if(p.moving)angle=Math.atan2(y,x)
if(terrain(p))return
if(t>=180&&!boss)boss=spawn(3,240)
if(next<=0&&z.length<105){next=boss?.85:.78-wave()*.096;let n=rand();spawn((wave()>2||stage===2)&&n<(stage===2?.29:.14)?2:(wave()>1||stage===1)&&n<(stage===1?.67:.39)?1:0)}
let target,min=215
for(let i=0;i<z.length;i++){
let e=z[i],d=dist(e,p)||.01,dx=(p.x-e.x)/d,dy=(p.y-e.y)/d;e.hit-=dt
if(d>520){e.x=p.x-dx*300;e.y=p.y-dy*300;continue}
if(d<min){min=d;target=e}
if(e.k==3&&(e.cd-=dt)<=0){if(!e.aim)e.aim={dx,dy};if(e.cd<-.95){e.x+=e.aim.dx*dt*455;e.y+=e.aim.dy*dt*455;if(e.cd< -1.65){e.cd=stage===4?1.35:3;e.aim=null}}}
else{e.x+=dx*dt*e.speed*(e.frost>t?.45:1);e.y+=dy*dt*e.speed*(e.frost>t?.45:1)}
for(let j=0;j<i;j++){let b=z[j],u=e.x-b.x,v=e.y-b.y,r=(e.r+b.r)*.88;if(Math.abs(u)<r&&Math.abs(v)<r){let len=Math.hypot(u,v)||1;if(len<r){let f=(r-len)*.5/len;e.x+=u*f;e.y+=v*f;b.x-=u*f;b.y-=v*f}}}
if(d<e.r+10&&p.inv<=0){p.hp-=[12,10,20,27][e.k];p.inv=1;beep(120,.25,.18);burst(p,'#ff6464');if(p.hp<=0)return finish(false)}
}
if(target){angle=Math.atan2(target.y-p.y,target.x-p.x);if(shot<=0)shoot(target)}
for(let i=0;i<p.drone;i++){let a=t*3+i*2*pi/p.drone,b={x:p.x+67*Math.cos(a),y:p.y+67*Math.sin(a)};for(let e of z)if(dist(e,b)<e.r+10)hit(e,dt*160)}
z=z.filter(e=>e.hp>0);if(boss&&boss.hp<=0)return finish(true)
loot=loot.filter(b=>{let d=dist(b,p);if(d<16){if(b.heal)p.hp=Math.min(limit(),p.hp+25);else {xp++;p.collected++}beep(880,.06);return false}if(d<p.mag){b.x+=(p.x-b.x)*dt*8;b.y+=(p.y-b.y)*dt*8}return true})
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
if(stage)box(-X,-Y,W,H,maps[stage][3])
for(let o of pools){let hot=t-o.time>1.5;dot(o.x,o.y,43,hot?'#99fa3377':'#ff343444');c.strokeStyle=hot?'#b9ff53':'#ff5955';c.lineWidth=2;c.stroke()}
rings=rings.filter(o=>t-o.time<.32)
for(let o of rings){dot(o.x,o.y,65*Math.min(1,.1+(t-o.time)*4),'#ffb51566');c.strokeStyle='#ffea85';c.lineWidth=3;c.stroke()}
let glow=c.createRadialGradient(p.x,p.y,25,p.x,p.y,420);glow.addColorStop(0,'#beee6d27');glow.addColorStop(1,'#00173299');box(-X,-Y,W,H,glow)
dot(p.x,p.y,215,'#d7ffff08');c.strokeStyle='#e2ffff35';c.lineWidth=1;c.stroke()
for(let b of stains){c.globalAlpha=Math.min(.83,(b.end-t)*.65);dot(b.x,b.y,b.r,'#681123',b.r*.72);dot(b.x-1,b.y-1,b.r*.6,'#a00f21',b.r*.38)}c.globalAlpha=1
for(let b of loot){dot(b.x,b.y,10,b.heal?'#ff45454a':'#1efbff30');if(b.heal){box(b.x-7,b.y-6,14,12,'#dc4242');box(b.x-5,b.y-1,10,3,'white');box(b.x-1,b.y-4,3,9,'white')}else{c.save();c.translate(b.x,b.y);c.rotate(.785);box(-4,-4,8,8,mint);box(-3,-3,4,4,'white');c.restore()}}
if(boss?.aim){let b=boss;line(b.x,b.y,b.x+b.aim.dx*320,b.y+b.aim.dy*320,'#ff334d70',78)}
let visible=z.filter(e=>Math.abs(p.x-e.x)<260&&Math.abs(p.y-e.y)<H*.55+85)
visible.push(p);visible.sort((a,b)=>a.y-b.y)
for(let e of visible){actor(e);if(e.frost>t)dot(e.x,e.y,e.r,"#6afaff80")}
for(let b of fx)if(b.col)box(b.x,b.y,4,4,b.col);else{c.globalAlpha=b.life/.085;line(b.x,b.y,b.x+b.u,b.y+b.v,'#ffc74075',6);line(b.x,b.y,b.x+b.u,b.y+b.v,b.tone||'#fff797',b.tone?3:2);c.globalAlpha=1}
effects()
for(let i=0;i<p.drone;i++){let a=t*3+i*2*pi/p.drone,x=p.x+67*Math.cos(a),y=p.y+67*Math.sin(a);dot(x,y,13,'#41fbff40');dot(x,y,9,ink);dot(x,y,6,mint);dot(x,y,3,'white')}
box(p.x-22,p.y+22,44,6,ink);box(p.x-21,p.y+23,42*p.hp/limit(),4,'#93ff68')
c.restore()
if(p.inv>.78)box(0,0,W,H,'#fb363632')
box(0,0,W,77,'#041728d9');box(0,73,W,4,'#225066');box(0,73,W*Math.min(1,xp/need),4,mint)
label('♥ '+p.hp,48,33,20,'#ff7973');label('POZ. '+level,48,58,13,mint)
label(boss?'BOSS':clock(Math.ceil(180-t)),190,36,26,gold);label('FALA '+wave()+' / 6',190,58,12)
label(score,301,34,21);label('ZOMBIE',301,57,12)
if(boss){box(50,90,300,9,ink);box(50,90,300*boss.hp/boss.max,9,'#ff5757');label(maps[stage][1].toUpperCase(),200,118,14)}
let j=stick||{x:200,y:H-106,dx:0,dy:0},m=Math.max(1,Math.hypot(j.dx,j.dy)/40)
dot(j.x,j.y,54,'#03172655');c.strokeStyle='#fff5';c.lineWidth=2;c.stroke();dot(j.x+j.dx/m,j.y+j.dy/m,23,'#ffffff60')
if(t<5&&!stick)label('Przeciągnij palcem, aby się poruszać',200,H-31,15)
}
let last=0
function run(ms){if(mode=='play'){step(Math.min(.05,(ms-last)/1000));draw()}last=ms;requestAnimationFrame(run)}
menu();requestAnimationFrame(run)

