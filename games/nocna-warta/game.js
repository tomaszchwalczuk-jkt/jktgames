const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),panel=$('section'),home=$('#cover'),pauseBtn=$('#pause'),W=400,pi=Math.PI,rand=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
let H,mode,player,z,loot,fx,t,score,next,shot,level,xp,need,boss,stick,angle,keys={},sound=true,ac,wp=0,save={best:0,coins:0,power:0}
try{Object.assign(save,JSON.parse(localStorage.nw27||'{}'))}catch{}
function persist(){try{localStorage.nw27=JSON.stringify(save)}catch{}}
function resize(){H=400*cv.clientHeight/cv.clientWidth;cv.width=800;cv.height=H*2;c.setTransform(2,0,0,2,0,0)}
onresize=resize;resize()
for(let n=0;n<24;n++){let e=document.createElement('i');e.style.cssText='left:'+rand()*95+'%;bottom:'+rand()*45+'%;animation-delay:-'+rand()*5+'s';home.prepend(e)}
function beep(f,d=.08,v=.03){if(!ac||!sound)return;let o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.25,ac.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
let walls=[],sector='',acid=[],arcs=[],nova=null,ready=[0,0],feedback='',until=0
const powers=[$('#freeze'),$('#storm')]
powers.forEach((b,i)=>b.onclick=()=>cast(i))
let layoutSeed,firstCover
const dimensions=[[110,45],[55,40],[100,14],[43,82],[90,63]]
function group(x,y,k,count,roll,priority){
 let [width,height]=dimensions[k],vertical=k===3||k===4&&roll()<.5
 let parts=[{k,x:0,y:0,w:width,h:height}]
 for(let n=1;n<count;n++){
  let type=vertical?3:1
  if(k===2)type=2
  let gap=4+Math.floor(roll()*10)
  let [w,h]=dimensions[type]
  if(vertical){
   type=k===4?0:3
   h=type===0?38:64
   parts.push({k:type,x:0,y:height+gap,w:width,h});height+=gap+h
  }else{
   if(k===2)w=55
   parts.push({k:type,x:width+gap,y:0,w,h:height});width+=gap+w
  }
 }
 return {x,y,k,w:width/2,h:height/2,parts,priority}
}
function newMap(){
 layoutSeed=Math.floor(rand()*4294967296)
 firstCover=group((rand()<.5?-1:1)*(45+rand()*105),0,Math.floor(rand()*5),rand()<.76?2:3,rand,2)
 firstCover.y=(rand()<.5?-1:1)*(firstCover.h+94+rand()*135)
 sector='';vicinity()
}
function vicinity(){
 let a=Math.floor(player.x/240),b=Math.floor(player.y/240),key=a+','+b
 if(key===sector)return
 sector=key
 // Regenerate nearby candidates from world coordinates. Compare across
 // sector boundaries too, so no regular empty lanes appear at the edges.
 let cx=a*240+120,cy=b*240+120,span=Math.max(780,H*.55+300)
 let all=[firstCover]
 for(let i=Math.floor((cx-1150)/512);i<=Math.floor((cx+1150)/512);i++)
 for(let j=Math.floor((cy-span-360)/512);j<=Math.floor((cy+span+360)/512);j++){
  let seed=(layoutSeed+Math.imul(i,73856093)+Math.imul(j,19349663))|0
  function roll(){
   seed=(seed+0x6d2b79f5)|0
   let q=Math.imul(seed^seed>>>15,seed|1)
   q^=q+Math.imul(q^q>>>7,q|61)
   return ((q^q>>>14)>>>0)/4294967296
  }
  let count=3+Math.floor(roll()*9)
  for(let n=0;n<count;n++){
   let x=(i+roll())*512,y=(j+roll())*512,k=Math.floor(roll()*5)
   let o=group(x,y,k,roll()<.48?1:roll()<.8?2:3,roll,roll())
   if(Math.abs(x)>o.w+90||Math.abs(y)>o.h+90)all.push(o)
  }
 }
 walls=all.filter(o=>Math.abs(o.x-cx)<780&&Math.abs(o.y-cy)<span&&
  !all.some(q=>q.priority>o.priority&&Math.abs(q.x-o.x)<q.w+o.w+76&&Math.abs(q.y-o.y)<q.h+o.h+76))
}
function drawGroup(o){
 for(let piece of o.parts){
  let [w,h]=dimensions[piece.k]
  c.save();c.translate(o.x-o.w+piece.x,o.y-o.h+piece.y)
  c.scale(piece.w/w,piece.h/h)
  obstacle({x:w/2,y:h/2,w:w/2,h:h/2,k:piece.k});c.restore()
 }
}
const strains=[
 ['Policjant','Granatowa czapka. Strzela dwiema kulami. Chowaj się za osłonami.'],
 ['Student','Z plecakiem na ramionach biegnie zygzakiem.'],
 ['Rozgrywający QB','W czerwonym kasku szarżuje i odpycha przy trafieniu.'],
 ['Profesor','Biały kitel. Co 5 s leczy pobliskie zombie.'],
 ['Kierowca autobusu','Pomarańczowa kamizelka. Klakson przyspiesza hordę na 3 s.'],
 ['Zarażony pies','Na czterech łapach szybko doskakuje do celu.'],
 ['Krishna','Niebieska skóra i złota aura. Osłania pobliskich sojuszników przez 3 s.']
]
let queue=[]
function variant(){
 if(!queue.length){
  queue=[9,10,11,12,13,14,15]
  for(let i=6;i>0;i--){let j=Math.floor(rand()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}
 }
 return queue.pop()
}
function bossGuide(){
 dialog('BOSSOWIE','250 misji • 25 rozdziałów<br><br>Unikaj czerwonych pól i linii. Podczas skoku lub podkopu boss jest poza zasięgiem. Krzyk na chwilę blokuje ruch. Połknięty zwierzak wraca po 6 s lub po zbiciu 6% maks. HP bossa.<br><br>Złota osłona powstrzymuje obrażenia do wykonania ataku. Od misji 31 ranni bossowie łączą ataki w pary. Mróz zatrzymuje regenerację, ale nie odwołuje już zapowiedzianego ataku.', ['Wróć',()=>$('#help').onclick(),true])
}
function guide(){
 dialog('MUTANTY',strains.map(([name,desc])=>'<b style="color:#ffdc79">'+name+'</b> · '+desc).join('<br>'),['Wróć',()=>$('#help').onclick(),true])
}
function aura(e){
 e.auraStart=t;e.pulse=t+.65;e.cd=e.k===12?5:7
 for(let q of z){
  if(e===q||q.hp<=0||q===boss||dist(e,q)>116)continue
  if(e.k===12){q.hp=Math.min(q.max,q.hp+q.max*.22);q.healed=t+.6}
  if(e.k===13)q.rush=t+3
  if(e.k===15)q.ward=t+3
 }
}
function statusMark(e){
 if(e.ward>t){dot(e.x,e.y-8,e.r+6,'#ffde6e28');c.strokeStyle='#ffdc70';c.lineWidth=1.5;c.stroke()}
 if(e.healed>t)label('+',e.x,e.y-25,18,'#8eff91')
 else if(e.rush>t)label('»',e.x,e.y-25,17,'#ffb34e')
}
function ram(e){
 if(player.inv>0)return
 let a=e.aim
 for(let i=0;i<7;i++){
  player.x+=a.dx*5;player.y+=a.dy*5
  if(collide(player,11))break
 }
 e.aim=null;e.cd=3
}
function collide(e,r){
 for(let o of walls){
  let x=e.x-o.x,y=e.y-o.y,ax=o.w+r-Math.abs(x),ay=o.h+r-Math.abs(y)
  if(ax<=0||ay<=0)continue
  if(ax<ay)e.x+=Math.sign(x||1)*ax
  else e.y+=Math.sign(y||1)*ay
  return true
 }
 return false
}
// Distance along a unit ray to the first solid wall.
function clearance(p,u,v,max){
 let end=max
 if(Math.abs(u)<1e-8)u=1e-8
 if(Math.abs(v)<1e-8)v=1e-8
 for(let o of walls){
  let x=o.x-p.x,y=o.y-p.y
  if(Math.abs(x)>end+o.w||Math.abs(y)>end+o.h)continue
  let a=(x-o.w)/u,b=(x+o.w)/u,d=(y-o.h)/v,f=(y+o.h)/v
  let lo=Math.max(0,Math.min(a,b),Math.min(d,f))
  if(lo<end&&lo<=Math.min(Math.max(a,b),Math.max(d,f)))end=lo
 }
 return end
}
function walk(e,dx,dy,s){
 // Slide around the blocking face, keeping the chosen side until clear.
 for(let o of walls){
  let x=e.x-o.x,y=e.y-o.y,w=o.w+e.r,h=o.h+e.r
  if(Math.abs(x+dx*s)>=w||Math.abs(y+dy*s)>=h)continue
  let vertical=Math.abs(x)>=w
  if(e.edge!==o||e.vertical!==vertical){
   e.edge=o;e.vertical=vertical
   e.turn=Math.sign(vertical?y+player.y-o.y:x+player.x-o.x)||1
  }
  dx=vertical?0:e.turn;dy=vertical?e.turn:0;break
 }
 e.x+=dx*s;e.y+=dy*s;collide(e,e.r)
}
function obstacle(o){
 let w=o.w*2,h=o.h*2
 c.save();c.translate(o.x-o.w,o.y-o.h)
 dot(w/2+6,h/2+6,w*.72,'#0719105c',h*.66+6)
 box(4,5,w,h,'#101c22aa')
 if(o.k===0){
  box(0,0,w,h,'#502f24')
  for(let x of [6,43,84]){box(x,h-9,17,14,ink);dot(x+8,h-1,4,'#748082')}
  box(0,-12,70,h,'#955f3b');box(4,-9,62,h-8,'#513830')
  for(let i=0;i<6;i++)box(3+i*11,-9,9,h-7,'#78533c')
  box(0,h-14,70,4,'#e3ac64');box(71,-10,38,h+4,'#873326');box(72,-13,36,h,'#ed673c')
  box(76,-9,25,h-11,'#1d3948');box(75,-12,19,h-3,'#fd905a')
  box(101,-8,3,28,'#78bac8');box(106,25,4,6,gold)
 }else if(o.k===1){
  for(let i=0;i<2;i++){let x=i*27,y=i*6;box(x,y,27,34,'#704125');box(x,y-9,26,30,'#c18343');box(x+3,y-6,20,24,'#865532');line(x+2,y-8,x+24,y+19,'#ebac60',4);line(x+24,y-8,x+2,y+19,'#dea05b',3)}
 }else if(o.k===2){
  for(let y of [-10,2]){box(0,y,w,6,'#744728');box(0,y,w,3,'#efbc76')}
  for(let x of [0,46,92]){box(x,-15,8,29,'#ac693d');box(x,-16,8,6,'#ffda92')}
 }else if(o.k===3){
  for(let i=0;i<3;i++){let x=19+i%2*5,y=13+i*27;dot(x,y,21,'#404a4c',16);dot(x,y-6,20,'#717e80',16);dot(x-4,y-10,15,'#99a5a1',9);dot(x-8,y-13,7,'#bbc4b9',3)}
 }else{
  box(0,0,w,h,'#883c31')
  for(let x=0;x<w;x+=9)box(x,h-25,3,25,'#b55640')
  box(30,h-25,30,25,'#632e28');line(30,h-24,60,h,'#eac69c',3);line(30,h,60,h-24,'#eac69c',3)
  box(-4,-17,w+8,h-7,'#26343a');box(-4,-17,w+8,22,'#70868a')
  for(let x=0;x<=w;x+=9)box(x,-17,2,h-7,'#91a7a378')
  box(-4,3,w+8,4,'#b2c4b8');box(-4,h-24,w+8,4,'#576971')
 }
 c.restore()
}
function cast(i){
 if(mode!=='play'||t<ready[i])return
 let p=player
 if(!i){nova={x:p.x,y:p.y,time:t,seen:new Set()};ready[0]=t+14;beep(960,.55,.13);return}
 let origin=p,used=new Set()
 for(let n=0;n<6+p.volts*2;n++){
  let pick,limit=n?145:245
  for(let e of z)if(e.hp>0&&!used.has(e)){
   let d=dist(e,origin)
   if(d<limit){pick=e;limit=d}
  }
  if(!pick)break
  used.add(pick)
  let points=[]
  for(let j=0;j<=8;j++){
   let f=j/8,jitter=j&&j<8?13:0
   points.push([origin.x+(pick.x-origin.x)*f+(rand()-.5)*jitter,origin.y+(pick.y-origin.y)*f-11+(rand()-.5)*jitter])
  }
  arcs.push({points,time:t});hit(pick,(64+p.volts*20)*p.power*(pick.ice>t?2:1));origin=pick
 }
 if(used.size){ready[1]=t+10;beep(160,.35,.2)}
 else{feedback='Brak celu w zasięgu';until=t+1}
}
function damage(n){
 if(player.inv>0)return
 player.hp-=protection(n*(1+stage*.0018));player.inv=1;beep(120,.25,.18);burst(player,'#ff6464')
}
function magic(dt){
 for(let i=0;i<2;i++){
  let left=Math.ceil(ready[i]-t),b=powers[i]
  let title=left>0?left+' s':i?'Piorun':'Mróz'
  if(b.textContent!==title){b.textContent=title;b.disabled=left>0}
 }
 if(nova){
  let radius=(t-nova.time)*470
  for(let e of z)if(!nova.seen.has(e)&&dist(e,nova)<=Math.min(radius,208)+e.r){
   nova.seen.add(e);e.ice=t+(e===boss?1:2.6)+player.cold*.45
   e.aim=null;e.cd=2;e.fuse=0;hit(e,12+player.cold*10)
  }
  if(radius>=208)nova=null
 }
 arcs=arcs.filter(o=>t-o.time<.33)
 acid=acid.filter(b=>{
  let step=dt*(b.round?218:151)
  if(t-b.time>2.7||clearance(b,b.dx,b.dy,step)<step)return false
  b.x+=b.dx*step;b.y+=b.dy*step
  if(dist(b,player)<15){damage(b.round?10:12);return false}
  return true
 })
}
function renderPowers(){
 if(nova){
  let r=(t-nova.time)*470
  dot(nova.x,nova.y,r,'#6be6ff30');c.strokeStyle='#9cfaff';c.lineWidth=5;c.stroke()
  for(let j=0;j<28;j++){let a=j*pi/14;line(nova.x+Math.cos(a)*r*.82,nova.y+Math.sin(a)*r*.82,nova.x+Math.cos(a)*r,nova.y+Math.sin(a)*r,'#e1fcff',2)}
 }
 for(let a of arcs){
  c.globalAlpha=1-(t-a.time)/.33
  for(let i=1;i<a.points.length;i++){line(...a.points[i-1],...a.points[i],'#9463ff',7);line(...a.points[i-1],...a.points[i],'#fffdd1',2)}
 }
 c.globalAlpha=1
 for(let b of acid){if(b.round){line(b.x,b.y,b.x-b.dx*12,b.y-b.dy*12,"#ff9348",4);dot(b.x,b.y,3,"#fff5b4");continue}line(b.x,b.y,b.x-b.dx*16,b.y-b.dy*16,'#a4fc3266',7);dot(b.x,b.y,6,'#57b825');dot(b.x,b.y,3,'#f1ff66')}
}
function enemyTurn(e,dt,d,dx,dy,clear){
 if(e.ice>t||e.held>t||e.hp<=0||e.move)return
 let pace=e.speed*dt*(e.rush>t?1.38:1)*(e.frost>t?.45:1)
 e.cd-=dt
 if(e.k===9&&clear&&d<188){
  if(e.cd<=0){
   for(let a of [-.11,.11])acid.push({x:e.x,y:e.y,dx:dx*Math.cos(a)-dy*Math.sin(a),dy:dy*Math.cos(a)+dx*Math.sin(a),time:t,round:true})
   e.cd=2.6
  }
  return
 }
 if(e.k===10&&d>36&&clear){
  let a=.82*Math.sin(t*5+e.seed),u=dx
  dx=u*Math.cos(a)-dy*Math.sin(a);dy=dy*Math.cos(a)+u*Math.sin(a)
 }
 if((e.k===12||e.k===13||e.k===15)&&d<255&&e.cd<=0)aura(e)
 if(e.k===5&&clear&&d<180){
  if(e.cd<=0){acid.push({x:e.x,y:e.y,dx,dy,time:t});e.cd=2.8}
  return
 }
 if(e.k===6&&(e.fuse||d<54&&clear)){
  if(!e.fuse)e.fuse=t+.95
  if(t>=e.fuse){
   if(clear&&d<66)damage(26)
   rings.push({x:e.x,y:e.y,time:t});hit(e,e.hp)
  }
  return
 }
 if(e.k===7&&e.cd<=0&&d<270&&z.length<102){
  for(let i of [-1,1]){let q=spawn(0);q.x=e.x+dy*i*29;q.y=e.y-dx*i*29;collide(q,q.r)}
  e.cd=6;e.pulse=t+.55
 }
 if((e.k===3&&e.aim||e.k===8||e.k===11||e.k===14)&&(e.aim||e.cd<=0&&clear&&d<(e.k===14?110:e.k===11?209:330))){
  let big=e.k===3
  if(!e.aim)e.aim={dx,dy,at:t+(big?.95:e.k===14?.38:e.k===11?.84:.72),len:big?320:e.k===14?92:e.k===11?230:166}
  if(t>=e.aim.at){
   let s=Math.min(e.aim.len,(big?455:e.k===11?390:335)*dt)
   e.x+=e.aim.dx*s;e.y+=e.aim.dy*s;e.aim.len-=s
   if(collide(e,e.r)||e.aim.len<=0){e.aim=null;e.cd=big&&stage===4?1.35:3}
  }
 }else walk(e,dx,dy,pace)
}
function state(m){if($('#relicBar'))$('#relicBar').hidden=m!=='play';$('#powers').hidden=m!=='play';mode=m;hub.hidden=m!=="hub";home.hidden=m!='home';panel.hidden=m!='panel';pauseBtn.hidden=m!='play';stick=null;keys={}}
const guns=[
 ['Karabinek',19,.27,0,'Precyzyjny ogień','#80d7ad'],
 ['Strzelba',29,.78,0,'5 śrutów na strzał','#ffb963'],
 ['Szerszeń',13,.12,1000,'Szybkostrzelny pistolet maszynowy','#50d2ef'],
 ['Sokół',96,.86,2400,'Przebija do 6 celów','#9cafff'],
 ['Zamieć',35,.32,4000,'Spowalnia o 55% na 2 s','#5af2ff'],
 ['Burza',51,.46,6200,'Prąd przeskakuje na 3 cele','#cd90ff'],
 ['Kometa',142,1.08,9000,'Wybuch w promieniu 65 pól','#ff875b'],
 ['Helios',30,.19,14000,'Laser przeszywa całą linię','#ffe268']
]
const maps=[
 ['Stara farma','Olbrzym','Klasyczne starcie','transparent'],
 ['Zamarznięty trakt','Lodowy taran','Więcej biegaczy','#406fbd63'],
 ['Czerwony jar','Kruszyciel','Pancerni od pierwszej fali','#a742296b'],
 ['Moczary','Topielec','Toksyczne kałuże','#75992352'],
 ['Ostatni bastion','Generał','Kałuże i szybkie szarże','#66277560']
]
const regions='Pogranicze|Wydmy|Solniska|Torfowiska|Ruiny|Przełęcz|Kopalnie|Fiordy|Bagna|Podziemia|Forty|Wąwozy|Osuwiska|Równiny|Mokradła|Jaskinie|Kratery|Zgliszcza|Lodowce|Wyspy|Katakumby|Pustkowia|Głębiny|Twierdze|Otchłań'.split('|')
const titles='Pogranicza Wydm Soli Torfu Ruin Przełęczy Kopalni Fiordów Bagien Podziemi Fortów Wąwozów Osuwisk Równin Mokradeł Jaskiń Kraterów Zgliszcz Lodowców Wysp Katakumb Pustkowi Głębin Twierdz Otchłani'.split(' ')
const sites='Granica Szlak Brama Most Posterunek Obóz Przesmyk Wieża Schron Serce'.split(' ')
const lords='Strażnik Tropiciel Rozpruwacz Plagiusz Kat Pożeracz Kaznodzieja Widmo Łamacz Władca'.split(' ')
const skills=['Skok','Podkop','Plucie jadem','Paraliżujący krzyk','Wezwanie hordy','Połknięcie','Regeneracja','Pancerz','Wir grawitacyjny','Pole minowe','Salwa kolista','Kradzież życia','Burza','Lodowe więzy','Szał','Sobowtóry','Szarża']
const traits=['Patrole policji','Szybkie sfory','Szarże futbolistów','Plucie kwasem','Pola skażenia','Zasadzki studentów','Medycy hordy','Wybuchowe pułapki','Osłony mutantów','Elitarna straż']
const specialties=[9,14,11,5,7,10,12,6,15,8]
const decks=[],seenDecks=new Set()
for(let i=0;i<250;i++){
 const chapter=Math.floor(i/10),slot=i%10
 if(i>=5)maps.push([sites[slot]+' '+titles[chapter],lords[slot]+' '+titles[chapter],traits[slot],'hsla('+((chapter*137+slot*4)%360)+',65%,38%,0.24)'])
 // Fixed seed keeps the same encounter on retries. Reject repeats even in a different order.
 let seed=i+117,deck
 const pick=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*skills.length)}
 for(;;){
  deck=[[0,16,1,2,4,5,3,12,10,8][slot]]
  if(i<10)deck.push([6,13,9,11,16,1,4,7,14,15][slot])
  while(deck.length<(i<10?2:i<80?3:i<170?4:5)){
   const k=pick()
   if(!deck.includes(k))deck.push(k)
  }
  const key=deck.slice().sort((a,b)=>a-b).join(',')
  if(!seenDecks.has(key)){seenDecks.add(key);break}
 }
 decks.push(i===249?[8,4,0,5,12,3,6]:deck)
}
const finalStage=maps.length-1
const prize=i=>100+60*Math.min(i,4)+Math.max(0,i-4)*4
const bossHP=4500
const healthScale=i=>1+Math.min(i,4)*.26+Math.max(0,i-4)*.015
function missions(ch){
 const first=ch*10,nav=$('#notice')
 nav.innerHTML='<button id="prevChap" aria-label="Poprzedni rozdział">‹</button><button id="currentChap">'+(ch+1)+'/25 · '+regions[ch]+'<br>Do bieżącej misji ↗</button><button id="nextChap" aria-label="Następny rozdział">›</button>'
 $('#prevChap').disabled=ch===0;$('#nextChap').disabled=ch===24
 $('#prevChap').onclick=()=>openHub(1,'',false,ch-1)
 $('#nextChap').onclick=()=>openHub(1,'',false,ch+1)
 $('#currentChap').onclick=()=>openHub(1)
 for(let i=first;i<first+10;i++){
  const [name,b,desc]=maps[i],locked=i>save.cleared,done=i<save.cleared
  card(String(i+1).padStart(2,'0')+' / '+name+(done?' ✓':''),desc+' · '+difficulty.name+' · <b>+'+payout(prize(i))+' 🪙</b><br><b>'+b+'</b> · '+Math.round(bossHP*healthScale(i)*difficulty.hp)+' HP<br>'+decks[i].map(k=>skills[k]).join(' • '),
   [[locked?'Ukończ misję '+i:done?'Powtórz':'Rozpocznij',locked?null:()=>{save.stage=stage=i;persist();prepare()},!locked]],i===Math.min(save.cleared,finalStage))
 }
}
function bossStart(){
 const b=spawn(3,185)
 b.nextSkill=t+.6;b.turn=0;b.paint=stage;b.casts=0;b.healLeft=b.max*.25
 return b
}
function dangerHit(o,n){
 if(dist(player,o)>o.radius||player.inv>0)return false
 damage(n);return true
}
function beginMove(b,k){
 const p=player
 if(k===6&&b.healLeft<=0)k=10
 if(k===5&&(!buddy||buddy.taken>t))k=[2,10,12,16,1,0,9].find(v=>!(duel===null?decks[stage]:legends[duel][3]).includes(v))
 const center=[3,8,11,10].includes(k)?b:k===5?buddy:p
 const radius=[58,52,0,124,0,58,0,0,143,0,0,112,0,64,0,0,0][k]
 const m={k,x:center.x,y:center.y,radius,start:t,end:t+([3,8,11].includes(k)?1.45:1.12),sx:b.x,sy:b.y}
 b.move=m;b.aim=null
 if(k===0||k===1){
  const pos={x:p.x,y:p.y};collide(pos,b.r)
  // Pick a safe landing, keeping the marker exactly on the impact.
  m.x=pos.x;m.y=pos.y;b.absent=true;z=z.filter(e=>e!==b)
 }
 if(k===9||k===12){
  m.spots=[{x:p.x,y:p.y,radius:k===9?32:38}]
  const a=rand()*pi
  for(let i=0;i<4;i++)m.spots.push({x:p.x+100*Math.cos(a+i*pi/2),y:p.y+100*Math.sin(a+i*pi/2),radius:m.spots[0].radius})
 }
 m.angle=Math.atan2(p.y-b.y,p.x-b.x)
}
function releasePet(){
 buddy.taken=0;buddy.x=player.x-22;buddy.y=player.y+13;collide(buddy,9)
 feedback=petName(buddy.id)+' wraca do walki!';until=t+1.2
}
function resolveMove(b,m){
 const k=m.k,p=player
 b.move=null
 if(k===0||k===1){
  b.x=m.x;b.y=m.y;b.absent=false;z.push(b)
  dangerHit(m,k===0?22:19);rings.push({x:b.x,y:b.y,time:t})
 }else if(k===2||k===10){
  const n=k===2?7:16
  for(let j=0;j<n;j++){
   const a=m.angle+(k===2?(j-3)*.21:j*2*pi/n)
   acid.push({x:b.x,y:b.y,dx:Math.cos(a),dy:Math.sin(a),time:t})
  }
 }else if(k===3){
  if(dangerHit(m,9))p.stun=t+.85
 }else if(k===4){
  b.recruits=24+Math.floor(stage/20);b.summon=t
 }else if(k===5){
  if(buddy&&dist(m,buddy)<=m.radius){
   buddy.taken=t+6;b.releaseHP=b.hp-b.max*.06
  }
 }else if(k===6){
  b.regen=t+4
 }else if(k===7)b.ward=t+3
 else if(k===8){
  if(dangerHit(m,8))for(let j=0;j<14;j++){
   const d=dist(b,p)
   if(d<40)break
   p.x+=5*(b.x-p.x)/d;p.y+=5*(b.y-p.y)/d
   if(collide(p,11))break
  }
 }else if(k===9){
  for(const s of m.spots)traps.push({...s,end:t+4})
 }else if(k===11){
  if(dangerHit(m,16))b.hp=Math.min(b.max,b.hp+Math.min(180,b.max*.035))
 }else if(k===12){
  for(const s of m.spots){dangerHit(s,18);arcs.push({time:t,points:[[s.x-16,s.y-155],[s.x+14,s.y-90],[s.x-12,s.y-64],[s.x,s.y]]})}
 }else if(k===13){
  if(dangerHit(m,8))p.slow=t+2.6
 }else if(k===14)b.rush=t+3.4
 else if(k===15){
  for(let i=0;i<3&&z.length<105;i++){
   const q=spawn(8,155);q.clone=true;q.paint=stage;q.hp=q.max=b.max*.025;q.speed=b.speed*1.25;q.r=21;collide(q,q.r)
  }
 }else if(k===16)b.aim={dx:Math.cos(m.angle),dy:Math.sin(m.angle),at:t,len:320}
 b.casts++;b.guarded=false
 const combo=stage>=30&&b.casts%2===1&&b.hp<b.max*.6
 b.nextSkill=t+(combo ? .85:Math.max(2.1,4.4-stage*.008))
}
let traps=[]
function bossTick(dt){
 const b=boss
 if(!b||b.hp<=0)return
 if(buddy&&buddy.taken&&(buddy.taken<=t||b.hp<=b.releaseHP))releasePet()
 if(b.regen>t&&!(b.ice>t)&&b.healLeft>0){
  const heal=Math.min(b.max-b.hp,b.healLeft,dt*b.max*.012)
  b.hp+=heal;b.healLeft-=heal
 }
 traps=traps.filter(s=>s.end>t&&!dangerHit(s,14))
 if(b.recruits>0&&t>=b.summon&&z.length<104){
  spawn(b.recruits%4===0?1:0,218+rand()*48);b.recruits--;b.summon=t+.13
 }
 if(b.move){
  if(t>=b.move.end)resolveMove(b,b.move)
 }else if(t>=b.nextSkill&&!b.aim&&!(b.ice>t||b.held>t)){
  const deck=duel===null?decks[stage]:legends[duel][3];beginMove(b,deck[b.turn++%deck.length])
 }
}
function bossWarnings(){
 for(const s of traps)dangerZone(s.x,s.y,s.radius,t-s.end+4,true)
 const b=boss,m=b?.move
 if(!m)return
 const f=Math.min(1,(t-m.start)/(m.end-m.start))
 if(m.k===5)line(b.x,b.y-12,m.x,m.y,"#ff395478",6)
 if(m.radius)dangerZone(m.x,m.y,m.radius,t-m.start,false)
 if(m.spots)for(const s of m.spots)dangerZone(s.x,s.y,s.radius,t-m.start,false)
 if([2,10,16].includes(m.k)){
  const n=m.k===2?7:m.k===10?16:1
  for(let j=0;j<n;j++){
   const a=m.angle+(m.k===2?(j-3)*.21:j*2*pi/n)
   line(b.x,b.y,b.x+Math.cos(a)*320,b.y+Math.sin(a)*320,'#ff334d88',n===1?52:3)
  }
 }
 if(b.absent){
  const x=m.sx+(m.x-m.sx)*f,y=m.sy+(m.y-m.sy)*f
  dot(x,y,28,'#210f0e90',12)
  if(m.k===0){
   c.save();c.translate(x-b.x,y-b.y-105*Math.sin(f*pi))
   if(basicView)simpleActor(b);else actor(b)
   c.restore()
  }else for(let j=0;j<7;j++)dot(x+Math.cos(j*2+t*7)*22,y+Math.sin(j*2+t*7)*12,5,'#bc804b')
 }
}
function bossInfo(){
 const b=boss,m=b.move,p=player
 let status=m?skills[m.k]+'  '+Math.max(0,m.end-t).toFixed(1)+' s':b.regen>t?'Regeneracja • użyj mrozu':b.rush>t?'Szał':b.ward>t?'Pancerz':b.recruits?'Nadchodzi horda!':''
 if(p.stun>t)status='Ogłuszenie!'
 else if(p.slow>t)status='Spowolnienie'
 if(status){box(159,128,233,26,'#311025e6');label(status,275,146,13,'#ffb4a1')}
 if(buddy?.taken>t){box(7,128,151,26,ink);label('Uwolnij • '+Math.ceil(buddy.taken-t)+' s',82,146,14,gold)}
}

const hub=$('#hub'),list=$('#list'),day=()=>new Date().toLocaleDateString('sv-SE')
save={testUntil:0,giftTaken:false,difficulty:1,relics:0,worn:0,levels:[1,1,0,0,0,0,0,0],chosen:0,stage:0,cleared:0,kills:0,crystals:0,bosses:0,claims:[],days:0,lastDay:'',camp:Date.now(),armor:0,boots:0,pet:-1,pets:[null,null,null],...save}
const modes=[
 {name:'Łatwy',hp:.75,speed:.85,damage:.75,cash:.75,color:'#83ffbd'},
 {name:'Normalny',hp:1,speed:1,damage:1,cash:1,color:'#8ceaff'},
 {name:'Trudny',hp:1.35,speed:1.12,damage:1.25,cash:1.5,color:'#ffca61'},
 {name:'Rzeź',hp:1.8,speed:1.25,damage:1.55,cash:2.25,color:'#ff8187'}
]
let difficulty=modes[save.difficulty]||modes[1]
const payout=n=>Math.round(n*difficulty.cash)
const testerLeft=()=>Math.max(0,Math.ceil((save.testUntil-Date.now())/1000))
function prepare(){
 const pct=x=>Math.round(x*100)+'%'
 dialog('TRUDNOŚĆ',maps[stage][0]+' · Wybierz, aby rozpocząć<br>✓ ostatni wybór · mnożnik dotyczy monet z walki',
 ...modes.map((d,i)=>['<span style="color:'+d.color+'">'+(difficulty===d?'✓ ':'')+d.name+' · '+pct(d.cash)+' 🪙</span><br><span style="font-size:3.1cqw">HP '+pct(d.hp)+' · Szybkość '+pct(d.speed)+' · Atak '+pct(d.damage)+'</span>',
 ()=>{difficulty=d;save.difficulty=i;persist();start()}]),['Do bazy',menu])
}
function entry(title,caption,initial,max,button,submit,back){
 function apply(){
  const error=submit(input.value.trim())
  if(error)$('#entryStatus').textContent=error
 }
 dialog(title,caption+'<br><input id="entry" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="'+max+'" aria-label="'+title+'"><br><span id="entryStatus" role="status"></span>',[button,apply,true],['Wróć',back])
 const input=$('#entry')
 input.value=initial
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.repeat&&!e.isComposing){e.preventDefault();apply()}}
 input.focus()
}
const petName=i=>bond(i)?.nick||companions[i].name
function rename(i){
 const v=bond(i)
 entry('IMIĘ',companions[i].name+' · do 14 znaków<br>Wyczyść pole, aby przywrócić nazwę.',v.nick||'',14,'Zapisz',value=>{
  if(value&&!/^[\p{L}\p{M}0-9 '’-]{1,14}$/u.test(value))return 'Użyj liter, cyfr, spacji, apostrofu lub myślnika.'
  v.nick=value;persist();openHub(4,'Zapisano • '+petName(i))
 },()=>openHub(4))
}
function redeem(value){
 const code=value.toLowerCase()
 let info
 if(code==='karmelek'){
  if(save.giftTaken)return 'Ten kod już wykorzystano.'
  save.coins+=3000;save.giftTaken=true;info='+3000 🪙 · Saldo '+save.coins+' 🪙'
 }else if(code==='jktester'){
  if(trophyCount()===5)return 'Kolekcja jest pełna. Wszyscy złoczyńcy pokonani.'
  if(testerLeft())return 'Kod już działa. Pozostało '+clock(testerLeft())
  save.testUntil=Date.now()+300000
  info='Przez 5 minut masz 100% szans na pojedynek po pokonaniu bossa. Czas biegnie także w bazie.'
 }else return 'Nieprawidłowy kod.'
 persist()
 dialog('KOD AKTYWNY',info,['Wróć do sklepu',()=>openHub(2),true],['Do bazy',menu])
}
function giftEntry(){
 entry('KODY','Wpisz kod podarunkowy','',32,'Aktywuj',redeem,()=>openHub(2))
}
function giftTimer(){
 const timer=$('#giftTime')
 if(!timer)return
 const left=testerLeft(),text=left?'Pojedynek 100% · '+clock(left):'Masz kod? Odbierz nagrodę.'
 if(timer.textContent!==text)timer.textContent=text
}
wp=save.chosen
let stage=save.stage,page=0,pools=[],rings=[],poolTime=0
persist()
function limit(){return 100+save.armor*10}
function power(i){return 1+save.power*.1+Math.max(0,save.levels[i]-1)*.15}
function tasks(){return [
 ['Pokonaj zombie',save.kills,30,70],['Zbierz kryształy',save.crystals,25,100],
 ['Rozwiń broń do poziomu 4',Math.max(...save.levels),4,140],
 ['Pokonaj bossa',save.bosses,1,150],['Zdobądź różne bronie',save.levels.filter(Boolean).length,4,220],
 ['Pokonaj zombie',save.kills,800,300],['Ukończ pierwsze 5 misji',save.cleared,5,600],
 ...[25,50,100,150,200,250].map(n=>['Ukończ misję '+n,save.cleared,n,n*12])
]}
function menu(){
 if($('#artifacts'))$('#artifacts').textContent='Ekwipunek '+trophyCount()+'/5'
 state('home')
 $('#zone').textContent=String(stage+1).padStart(2,'0')+' / '+maps[stage][0]
 $('#record').textContent=guns[wp][0]+(save.pet>=0?' + '+petName(save.pet):'')+' · Rekord '+save.best+' · 🪙 '+save.coins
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
function openHub(id,msg='',keep=false,ch=Math.floor(Math.min(finalStage,save.cleared)/10)){
 let offset=keep?list.scrollTop:0
 state('hub');page=id;list.replaceChildren()
 $('#heading').textContent=['Arsenał','Misje','Sklep','Zadania','Towarzysze','Ekwipunek'][page]
 $('#wallet').textContent='🪙 '+save.coins
 $('#notice').textContent=msg||['Broń w ręku: '+guns[wp][0]+' • Stała premia +'+save.power*10+'%',difficulty.name+' · 6 fal (3 min) i boss. Tryb zmienisz przed startem.','Wszystko kupisz za monety z gry.','Postęp zapisuje się po zakończeniu misji.','Jeden towarzysz na misję. Każdy atakuje i zatrzymuje wrogów. Ulepszenia są osobne.','Artefakty '+trophyCount()+'/5 • Po bossie masz '+(testerLeft()?100:20)+'% szans na pojedynek. Możesz założyć wszystkie zdobycze.'][page]
 hub.querySelectorAll('nav button').forEach((b,i)=>b.className=i===(id===4?2:id)?'hot':'')
 if(page===0)guns.forEach(([name,dmg,delay,cost,desc,tone],i)=>{
 let lv=save.levels[i],price=lv*(400+i*50)
 let actions=lv?[[wp===i?'✓ W użyciu':'Załóż',wp===i?null:()=>buy(0,()=>equip(i),'Wybrano: '+name),wp!==i],[lv>=10?'Maks. poziom':'Ulepsz · '+price+' 🪙',lv<10?()=>buy(price,()=>save.levels[i]++,name+' • poziom '+(lv+1)):null]]:[['Kup i załóż · '+cost+' 🪙',()=>buy(cost,()=>{save.levels[i]=1;equip(i)},'Założono: '+name),true]]
 card(gunArt(i)+name,(lv?'Poz. '+lv+'/10':'Do kupienia')+' · <b>ATK '+Math.round(dmg*power(i)*(hasRelic(4)?1.3:1))+'</b><br>'+desc+' · '+(1/delay).toFixed(1)+' strz./s',actions,wp===i,tone)
 })
 if(page===1)missions(ch)
 if(page===2)shop()
 if(page===4)companionShop()
 if(page===5)museum()
 if(page===3)tasks().forEach(([name,v,n,reward],i)=>{
 let claimed=save.claims.includes(i),ready=v>=n&&!claimed
 card(name,Math.min(v,n)+' / '+n+' · <b>+'+reward+' 🪙</b><br><progress max="'+n+'" value="'+v+'"></progress>',[[claimed?'✓ Odebrano':ready?'Odbierz':'W toku',ready?()=>buy(0,()=>{save.claims.push(i);save.coins+=reward},'Odebrano '+reward+' monet'):null,ready]],ready)
 })
 list.scrollTop=offset
 if(id===1){
  const active=list.querySelector?.('.selected')
  if(active)list.scrollTop+=Math.max(0,active.getBoundingClientRect().top-list.getBoundingClientRect().top-10)
 }
}
// Permanent training belongs to each animal. Timers and charges belong to one run.
const companions=[
 {name:'Kurczak',cost:900,speed:82,damage:7,delay:1.55,hold:.48,color:'#ffdb54'},
 {name:'Kot',cost:3200,speed:148,damage:13,delay:1.18,hold:.62,color:'#ff9954'},
 {name:'Pies',cost:6500,speed:176,damage:20,delay:1,hold:.78,color:'#63e8df'}
]
let buddy=null
function bond(i){return save.pets[i]}
function choosePet(i){save.pet=i}
function companionShop(){
 const selected=save.pet
 for(let i of [...companions.keys()].sort((a,b)=>(b===selected)-(a===selected))){
  const d=companions[i],v=bond(i),active=i===selected
  const actions=v?[[active?'Zostaw w bazie':'Wybierz',()=>buy(0,()=>choosePet(active?-1:i),active?'Wyruszasz solo.':d.name+' dołącza do drużyny.'),!active]]:
   [['Kup i wybierz · '+d.cost+' 🪙',()=>buy(d.cost,()=>{save.pets[i]={med:0,gun:0};choosePet(i)},d.name+' dołącza do drużyny.'),true]]
  if(v)actions.push([v.nick?'Zmień imię':'Nadaj imię',()=>rename(i)])
  card(d.name+(active?' ✓':''),'<b>'+d.damage+' obrażeń</b> co '+d.delay.toLocaleString('pl-PL')+' s<br>'+['Wolny','Zwinny','Najszybszy'][i]+' · zatrzymuje na '+d.hold.toLocaleString('pl-PL')+' s'+(v&&!active?'<br>Apteczka '+v.med+'/3 · Działko '+v.gun+'/3':''),actions,active,d.color)
  const art=document.createElement('canvas')
  art.width=180;art.height=136;art.className='portrait'
  if(v?.nick&&list.lastElementChild)list.lastElementChild.querySelector('h3').textContent=petName(i)+' · '+d.name+(active?' ✓':'')
  list.lastElementChild?.prepend(art)
  const g=art.getContext('2d')
  if(g){g.save();g.translate(86,112);g.scale(3.2,3.2);petArt(g,i,v||{},0);g.restore()}
  if(!active||!v)continue
  for(const [key,name,prices,info] of [
   ['med','Apteczka',[600,1500,3200],['Brak','1 × 10 HP','2 × 10 HP','3 × 10 HP']],
   ['gun','Działko',[1100,2500,5000],['Brak','1 strzał co 10 s','2 strzały co 10 s','Piorun co 8 s • do 3 celów']]
  ]){
   const n=v[key],price=prices[n]
   card(name+' · '+n+'/3','<b>'+info[n]+'</b>'+(n<3?'<br>Dalej → '+info[n+1]:' • Maksimum')+'<br>'+(key==='med'?'Przy 30 HP lub mniej zwierzak podbiega i leczy 10 HP. Odstęp min. 3 s. Zapas wraca co misję.':'Pocisk zadaje 36 obrażeń, piorun 50 na cel.'),
    n===3?[]:[[(n?'Ulepsz':'Zamontuj')+' · '+price+' 🪙',()=>buy(price,()=>v[key]++,name+' • '+info[n+1]),true]],false,key==='med'?'#ff7379':'#83cfff')
  }
 }
}
function deployPet(){
 const v=bond(save.pet)
 buddy=v?{...v,id:save.pet,x:player.x-28,y:player.y+20,r:9,face:1,attack:0,heal:0,fireAt:v.gun===3?8:10,second:0,step:0}:null
}
function petTarget(p,range,used){
 let best
 for(const e of z){
  if(e.hp<=0||used?.has(e))continue
  const d=dist(e,p)
  if(d<range&&(!d||clearance(p,(e.x-p.x)/d,(e.y-p.y)/d,d)>=d)){
   best=e;range=d
  }
 }
 return best
}
// Prefer the nearest visible enemy. Debounce only near-ties on opposite sides.
function petFocus(b,range){
 const nearest=petTarget(b,range),old=b.focus
 if(nearest&&old&&old!==nearest&&old.hp>0&&z.includes(old)){
  const d=dist(old,b),delta=d-dist(nearest,b)
  if(d<range&&delta<4&&(!d||clearance(b,(old.x-b.x)/d,(old.y-b.y)/d,d)>=d)){
   if(b.challenger!==nearest){b.challenger=nearest;b.since=t}
   if(delta<=0||t-b.since<.14)return old
  }
 }
 b.challenger=null
 return b.focus=nearest
}
function petFire(b){
 if(!b.gun||t+1e-8<(b.second||b.fireAt))return
 const target=b.focus?.hp>0?b.focus:petTarget(b,245)
 if(!target){b.second=0;return}
 if(b.gun===3){
  let from=b,e=target,used=new Set()
  while(e&&used.size<3){
   used.add(e)
   const points=[]
   for(let j=0;j<=8;j++){
    const u=j/8
    points.push([from.x+(e.x-from.x)*u,from.y+(e.y-from.y)*u-12+(j%2?rand()*24-12:0)])
   }
   arcs.push({points,time:t});hit(e,50)
   from=e;e=petTarget(from,180,used)
   if(!e){from=b;e=petTarget(b,245,used)}
  }
  b.fireAt=t+8
 }else{
  beam(b.x,b.y-18,target.x,target.y-10,'#7cffff');hit(target,36)
  if(b.second)b.second=0
  else{b.fireAt=t+10;if(b.gun===2)b.second=t+.22}
 }
}
function rescue(b,p,dt){
 const dx=p.x-b.x,dy=p.y-b.y,len=Math.hypot(dx,dy)
 if(len<=22&&(!len||clearance(b,dx/len,dy/len,len)>=len)){
  b.med--;p.hp+=10;b.heal=t+3;b.cloud=t;b.rescuing=false
  burst(p,'#55ffb5')
  return
 }
 b.rescuing=true
 const speed=Math.max(p.speed+115,235+30*b.id)
 const step=Math.min(speed*dt,Math.max(1,len-16))
 b.face=Math.sign(dx)||b.face
 walk(b,dx/len,dy/len,step);b.step+=step*.22
}
function drawAid(b,p){
 if(b.rescuing)label('✚',b.x,b.y-32,15,'#7affb5')
 if(b.cloud==null)return
 const f=(t-b.cloud)/1.15
 if(f<0||f>=1)return
 c.save()
 c.globalAlpha=1-f
 for(let j=0;j<10;j++){
  const a=j*2*pi/10+f*.65,r=14+f*26
  const x=p.x+Math.cos(a)*r,y=p.y-8+Math.sin(a)*r*.65-f*20
  dot(x,y,10+f*9,'#20ff8044')
  dot(x,y,6+f*5,'#8effad33')
  if(j%3===0){box(x-4,y-1,8,2,'#acffcd');box(x-1,y-4,2,8,'#acffcd')}
 }
 label('+10 HP',p.x+1,p.y-41-f*31,16,'#062b20')
 label('+10 HP',p.x,p.y-43-f*31,16,'#95ffb4')
 c.restore()
}
function petTurn(dt){
 const b=buddy,p=player
 if(!b||b.taken>t)return
 const d=companions[b.id]
 if(b.med&&p.hp>0&&p.hp<=30&&t>=b.heal)return rescue(b,p,dt)
 b.rescuing=false
 // Regroup if left behind, including at the far side of a barricade.
 if(dist(b,p)>190){b.x=p.x;b.y=p.y;collide(b,b.r)}
 const separation=dist(b,p)
 if(separation>=108)b.regroup=true
 else if(separation<60)b.regroup=false
 const focus=petFocus(b,b.gun?245:115)
 const enemy=!b.regroup&&focus&&dist(b,focus)<115?focus:null
 // Face once per frame, even when waiting for a melee cooldown.
 const dx=(focus||p).x-b.x
 if(Math.abs(dx)>2)b.face=Math.sign(dx)
 const goal=enemy||p,len=dist(b,goal),gap=enemy?enemy.r+9:32
 if(len>gap){
  const speed=!enemy&&len>96?Math.max(d.speed,p.speed*1.12):d.speed
  const step=Math.min(len-gap,speed*dt)
  walk(b,(goal.x-b.x)/len,(goal.y-b.y)/len,step);b.step+=step*.22
  if(!enemy&&dist(b,p)>65&&dist(b,p)>=len-.01){
   b.stuck=(b.stuck||0)+dt
   if(b.stuck>1){b.x=p.x;b.y=p.y;b.stuck=0}
  }else b.stuck=0
 }
 if(enemy&&dist(b,enemy)<=gap+2&&t>=b.attack){
  b.attack=t+d.delay
  enemy.held=t+d.hold*(enemy===boss?.35:1)
  hit(enemy,d.damage)
 }
 petFire(b)
}
function petArt(g,id,v,stride){
 const ink='#112237',fur=['#ffdb4f','#ff9242','#b77a54'][id],light=['#fff5b0','#ffbe65','#e6ac72'][id],dark=['#e88624','#a74727','#522f2d'][id]
 function oval(x,y,w,h,fill,edge=0){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fillStyle=fill;g.fill()
  if(edge){g.strokeStyle=ink;g.lineWidth=edge;g.stroke()}
 }
 function poly(color,...pts){
  g.beginPath();g.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
  g.closePath();g.fillStyle=color;g.fill();g.strokeStyle=ink;g.lineWidth=1.1;g.stroke()
 }
 if(id){
  g.beginPath();g.moveTo(-10,-10);g.quadraticCurveTo(-22,-8,-20,id===1?-24:-17)
  g.lineCap='round';g.lineWidth=7;g.strokeStyle=ink;g.stroke()
  g.lineWidth=4.5;g.strokeStyle=fur;g.stroke()
  oval(-20,id===1?-24:-17,2.4,2.4,'#ffe9ce')
 }else poly(fur,-7,-8,-18,-17,-12,-17,-14,-21,-4,-15)
 for(let s of [-1,1]){
  oval(s*6+stride*s,-4,3.8,5,dark,1.3)
  oval(s*6+stride*s+1,-1.8,4,2,id?'#ffe9ce':'#f9991c',.9)
 }
 oval(-3,-11,12,9,fur,1.5);oval(-3,-13,9,5,light)
 if(!id)oval(-6,-11,6,4,'#fff0a1',1)
 oval(6,-13,8,4,'#10cbb9',1);oval(8,-10,2.4,2.4,'#ffec61',.8)
 if(id===1){
  poly(fur,-2,-21,-3,-33,6,-27);poly(fur,9,-26,18,-32,17,-20)
 }else if(!id){
  oval(5,-29,3,5,'#ff4549',1);oval(10,-29,3,4,'#fb363e',1)
 }
 oval(8,-21,10.5,9.5,fur,1.4);oval(7,-24,8.5,5.4,light)
 if(id===2){oval(-1,-23,4,7,dark,1);oval(17,-23,3,7,dark,1)}
 if(id===1)for(let x of [5,9,13])oval(x,-28,1,2.4,dark)
 if(id)oval(11,-17,6.6,4,'#fff1d2')
 for(let x of [6,15]){oval(x,-22,1.85,2.5,ink);oval(x+.5,-23,.72,.8,'white')}
 if(!id)poly('#ff9623',9,-19,18,-18,11,-15)
 else oval(12,-18.5,id===2?3:2,1.8,ink)
 if(v.med){
  g.fillStyle='#952435';g.fillRect(-15,-15,12,11);g.fillStyle='#f14949';g.fillRect(-14,-14,10,9)
  g.fillStyle='white';g.fillRect(-10,-13,2,7);g.fillRect(-12.5,-10.5,7,2)
 }
 if(v.gun){
  g.save();g.translate(-4,0)
  const tone=v.gun===3?'#bf85ff':'#8de6ff'
  g.fillStyle=ink;g.fillRect(-14,-25,10,9);g.fillRect(-10,-29,15,5)
  g.fillStyle=tone;g.fillRect(-12,-24,6,3);g.fillRect(-8,-28,12,1.6)
  if(v.gun===2)g.fillRect(-9,-32,13,2)
  if(v.gun===3)oval(4,-27,3,3,'#c8ffff',1)
  g.restore()
 }
}
function drawPet(b){
 const d=companions[b.id],jump=Math.max(0,1-(t-b.attack+d.delay)/.2)
 dot(b.x,b.y+1,13,'#001b2b70',5)
 c.save();c.translate(b.x+5*jump*b.face,b.y-4*jump-Math.abs(Math.sin(b.step))*1.6)
 c.scale(.78*b.face,.78);petArt(c,b.id,b,Math.sin(b.step)*2);c.restore()
}
function petBar(b){
 const d=companions[b.id]
 box(8,83,147,24,'#071929da')
 label(petName(b.id),43,99,12,d.color,63)
 label('✚ '+b.med,93,99,12,'#8effc5')
 label(b.gun?(b.gun===3?'⚡':'• ')+Math.max(0,Math.ceil(b.fireAt-t))+'s':'—',132,99,12,'#97eaff')
}

function shop(){
 card('🎁 Kody podarunkowe','<span id="giftTime"></span>',[['Wpisz kod',giftEntry,true]],false,'#ffda70')
 giftTimer()
 card('Towarzysze',save.pet<0?'Kurczak, kot lub pies • od '+companions[0].cost+' 🪙':'W drużynie · <b>'+companions[save.pet].name+'</b>',[['Wybierz i rozwijaj',()=>openHub(4),true]],false,'#43e6ce')
 let rewards=[100,130,160,200,230,260,400],today=day(),available=save.lastDay!==today,index=(save.days+(available?0:6))%7
 card('Dzienny zrzut','Odbieraj raz dziennie. Przerwa nie zeruje cyklu.<aside>'+rewards.map((v,i)=>'<span class="'+(i===index?'today':'')+'">'+(i<index||i===index&&!available?'✓':'D'+(i+1))+'<br><b>'+v+'</b></span>').join('')+'</aside>',[[available?'Odbierz '+rewards[index]+' 🪙':'✓ Odebrano dzisiaj',available?()=>buy(0,()=>{save.coins+=rewards[index];save.days++;save.lastDay=today},'Zrzut odebrany'):null,true]])
 let rate=30+10*Math.min(5,save.cleared)+Math.max(0,save.cleared-5),total=Math.floor(Math.min(8,Math.max(0,Date.now()-save.camp)/3600000)*rate)
 card('Dostawy z obozu',rate+' monet na godzinę • do 8 h również poza grą',[[total?'Odbierz '+total+' 🪙':'Trwa zbiórka',total?()=>buy(0,()=>{save.coins+=total;save.camp=Date.now()},'Dostawa odebrana'):null]])
 for(let [key,name,detail,max,cost] of [['armor','Kamizelka','+10 zdrowia',6,1000],['boots','Buty zwiadowcy','+6 prędkości',5,900],['power','Warsztat','+10% obrażeń wszystkich broni',8,650]]){
 let lv=save[key],price=(lv+1)*cost
 card(name+' · '+lv+'/'+max,detail+' za poziom. Na stałe.',[[lv===max?'Maks. poziom':'Ulepsz · '+price+' 🪙',lv<max?()=>buy(price,()=>save[key]++,name+' • poziom '+(lv+1)):null]])
 }
 card('Dostawa broni','Wybierz jedną z ośmiu broni i sprawdź jej statystyki.',[['Otwórz arsenał',gear,true]])
}
// One bit per trophy. A victory and its unlock are the same saved fact.
const legends=[
 ['Dzwonnik Zarazy','Młot Rezonansu','#55f6ff',[12,0,3,10],'Świeci w dłoni. Rzuć w najbliższego wroga, by przebić grupę i odzyskać młot. R · 3 s.'],
 ['Pancernik z Rafy','Tarcza Rafy','#ffac53',[7,16,9,8],'O 15% mniej obrażeń. Rzuć tarczą, by ogłuszyć wrogów na jej drodze. F · 5 s.'],
 ['Matka Roju','Bliźniacze Skrzydła','#ce91ff',[15,4,11,5],'Dwa nietoperze stale krążą wokół bohatera. Każdy zadaje 90 obrażeń na sekundę przy kontakcie.'],
 ['Oko Latarni','Hełm Pryzmatu','#ff72a1',[10,12,13,7],'O 10% mniej obrażeń. Co 2 s hełm strzela laserem w najbliższy widoczny cel.'],
 ['Łamacz Płyt','Szorty Sejsmiczne','#ffd75a',[0,1,8,14],'+30% siły broni. Tupnij, by zranić i zatrzymać pobliskich wrogów na 2 s. Spacja · 12 s.']
]
let duel=null,offer=null,bank=null,flights=[],quake=null,ray=null
const hasRelic=i=>!!(save.relics&save.worn&(1<<i))
const trophyCount=()=>legends.filter((_,i)=>save.relics&(1<<i)).length
function museum(){
 legends.forEach(([name,title,color,deck,desc],i)=>{
  const bit=1<<i,owned=save.relics&bit,on=hasRelic(i)
  card(title,'<b>'+name+'</b> · '+(owned?'Zdobyto':'Do zdobycia')+'<br>'+desc,
    owned?[[on?'Zdejmij':'Załóż',()=>{save.worn^=bit;persist();openHub(5,'',true)},!on]]:[],on,color)
  const badge=document.createElement('canvas');badge.width=152;badge.height=112;badge.className='portrait'
  list.lastElementChild?.prepend(badge)
  const g=badge.getContext('2d')
  if(g){g.save();g.translate(76,56);g.scale(2.8,2.8);g.globalAlpha=owned?1:.64;emblem(g,i);g.restore()}
 })
}
function rollLegend(){
 const pool=legends.map((_,i)=>i).filter(i=>!(save.relics&(1<<i)))
 if(!pool.length||(!testerLeft()&&rand()>=.2))return null
 return pool[Math.floor(rand()*pool.length)]
}
function challenge(i){
 const [name,title,color,deck]=legends[i]
 const ticket={id:i,end:performance.now()+3000}
 offer=ticket
 dialog('ZASADZKA!', '<b style="color:'+color+'">'+name+'</b><br>'+deck.map(k=>skills[k]).join(' · ')+'<br><br>Stawka · '+title+'<br>Misja zaliczona. Brak decyzji oznacza ucieczkę.<br><strong id="seconds">3,0 s</strong><progress id="deadline" value="3" max="3"></progress>',
 ['Zostaję i walczę',()=>decide(ticket,true),true],['Uciekam',()=>decide(ticket,false)])
}
function countdown(){
 const left=offer.end-performance.now()
 if(left<=0)return decide(offer,false)
 $('#seconds').textContent=(Math.ceil(left/100)/10).toFixed(1).replace('.',',')+' s'
 $('#deadline').value=left/1000
}
function decide(ticket,fight){
 if(!ticket||offer!==ticket)return
 offer=null
 if(!fight||performance.now()>=ticket.end)return results(true,'Ucieczka • nagroda zachowana')
 duel=ticket.id
 z=[];acid=[];pools=[];traps=[];rings=[];arcs=[];fx=[];nova=null;flights=[];ray=quake=null
 player.stun=player.slow=0;player.inv=1.5
 boss=bossStart();boss.paint=250+duel;boss.elite=duel
 boss.hp=boss.max=Math.round(boss.max*1.15);boss.speed*=1.13
 boss.nextSkill=t+1.1
 if(buddy){buddy.focus=buddy.challenger=null;buddy.second=0}
 feedback=legends[duel][0];until=t+1.2;resume()
}
function finish(win){
 if(offer||!(mode==='play'||mode==='paused'))return
 if(duel!==null){
  const i=duel;duel=null
  const bit=1<<i
  if(win&&!(save.relics&bit)){save.relics|=bit;save.worn|=bit}
  const extra=score-bank.kills
  const bonus=payout(score+prize(stage))-bank.coins;save.coins+=bonus;save.kills+=extra;save.crystals+=player.collected-bank.crystals
  save.best=Math.max(score,save.best);bank.coins+=bonus;persist()
  return results(true,win?'Zdobyto i założono • '+legends[i][1]+'<br>Kolekcja '+trophyCount()+'/5':'Pojedynek przegrany • misja zaliczona',win)
 }
 const earned=payout(score+(win?prize(stage):0))
 bank={kills:score,crystals:player.collected,coins:earned}
 save.coins+=earned;save.kills+=score;save.crystals+=player.collected
 save.best=Math.max(score,save.best)
 if(win){save.bosses++;save.cleared=Math.max(save.cleared,stage+1)}
 persist()
 const i=win?rollLegend():null
 if(i!==null)return challenge(i)
 results(win)
}
function results(win,note='',won=false){
 dialog(won?'ARTEFAKT!':win?stage===finalStage?'ZWYCIĘSTWO!':'ŚWIT!':'KONIEC WARTY',
 (note?'<b style="color:#ffdc75">'+note+'</b><br>':'')+maps[stage][0]+' · '+clock(t)+' · '+difficulty.name+'<br>Pokonani: '+score+' · +'+bank.coins+' 🪙',
 win&&stage<finalStage?['Następna misja',()=>{save.stage=++stage;persist();prepare()},true]:['Jeszcze raz',prepare,true],
 won?['Ekwipunek',()=>openHub(5)]:['Zadania',()=>openHub(3)],['Arsenał',gear],['Do bazy',menu])
}
const activePowers=[[0,'Młot','KeyR',3],[1,'Tarcza','KeyF',5],[4,'Tupnij','Space',12]]
function equipBar(){
 const bar=$('#relicBar')
 if(!bar)return
 bar.replaceChildren()
 for(const [i,name,key] of activePowers)if(hasRelic(i)){
  const btn=document.createElement('button');btn.id='relic'+i;btn.textContent=name
  btn.onclick=()=>useRelic(i);btn.style.setProperty('--tone',legends[i][2]);bar.append(btn)
 }
}
function useRelic(i){
 const p=player
 if(mode!=='play'||!hasRelic(i)||t<p.cool[i])return
 const power=activePowers.find(a=>a[0]===i)
 if(!power)return
 if(i===4){
  quake={x:p.x,y:p.y,at:t}
  for(const e of z)if(e.hp>0&&dist(e,p)<=158+e.r){
   e.held=t+(e===boss?.8:2);e.aim=null;e.fuse=0;hit(e,115*p.power)
  }
  beep(90,.32,.18)
 }else{
  const q=petTarget(p,248)
  const a=q?Math.atan2(q.y-p.y,q.x-p.x):angle,dx=Math.cos(a),dy=Math.sin(a)
  const range=clearance(p,dx,dy,248)
  flights.push({i,grip:i?shieldGrip(p):null,at:t,x:p.x,y:p.y,sx:p.x,sy:p.y,tx:p.x+range*dx,ty:p.y+range*dy,seen:new Set()})
  beep(i?630:340,.16,.12)
 }
 p.cool[i]=t+power[3]
}
function protection(n){
 return Math.max(1,Math.round(n*difficulty.damage*(1-(hasRelic(1)?.15:0)-(hasRelic(3)?.10:0))))
}
function relicTick(p,dt){
 for(const [i,name] of activePowers)if(hasRelic(i)){
  const btn=$('#relic'+i),left=Math.ceil(p.cool[i]-t)
  const text=left>0?left+' s':name
  if(btn&&btn.textContent!==text){btn.textContent=text;btn.disabled=left>0}
 }
 if(effectExpired(quake,quakeLife))quake=null
 if(effectExpired(ray,prismLifetime))ray=null
 flights=flights.filter(o=>{
  const u=Math.min(2,(t-o.at)/.38),x=o.x,y=o.y
  o.x=u<1?o.sx+(o.tx-o.sx)*u:o.tx+(p.x-o.tx)*(u-1)
  o.y=u<1?o.sy+(o.ty-o.sy)*u:o.ty+(p.y-o.ty)*(u-1)
  const dx=o.x-x,dy=o.y-y
  for(const e of z)if(e.hp>0&&!o.seen.has(e)){
   const f=Math.max(0,Math.min(1,((e.x-x)*dx+(e.y-y)*dy)/(dx*dx+dy*dy||1)))
   if(Math.hypot(e.x-x-f*dx,e.y-y-f*dy)>e.r+11)continue
   o.seen.add(e);hit(e,(o.i?55:105)*p.power)
   if(o.i){e.held=t+(e===boss?.35:1);e.aim=null}
  }
  return u<2
 })
 if(hasRelic(2))bats(p,dt)
 if(hasRelic(3)&&t>=p.cool[3]){
  const e=petTarget(p,252)
  if(e){ray={at:t,tx:e.x,ty:e.y-10};hit(e,65*p.power);p.cool[3]=t+2}
 }
}
function effectExpired(effect,life){return effect&&t-effect.at>=life}
function bats(p,dt){
 for(const s of [-1,1]){
  const a=t*3.65,r=82+14*Math.sin(t*2.7),x=p.x+s*Math.cos(a)*r,y=p.y+s*Math.sin(a)*r
  if(dt===undefined){c.save();c.translate(x,y-10);c.rotate(a+(s<0?pi:0));bat(c,Math.sin(t*22)*5);c.restore()}
  else for(const e of z)if(Math.hypot(e.x-x,e.y-y)<e.r+12)hit(e,90*dt)
 }
}
function bat(g,flap){
 for(const s of [-1,1]){
  g.save();g.scale(s,1);g.beginPath();g.moveTo(0,-2);g.lineTo(7,-7+flap);g.lineTo(16,-5+flap);g.lineTo(11,4+flap);g.lineTo(8,1+flap);g.lineTo(5,6);g.lineTo(0,3);g.closePath()
  g.fillStyle='#482375';g.fill();g.strokeStyle='#e291ff';g.lineWidth=1.3;g.stroke();g.restore()
 }
 g.fillStyle='#160f35';g.fillRect(-3,-5,6,11);g.fillStyle='#ff91e8';g.fillRect(-2,-3,4,2)
}
function emblem(g,i){
 function plate(col,...pts){
  g.beginPath();g.moveTo(pts[0],pts[1]);for(let k=2;k<pts.length;k+=2)g.lineTo(pts[k],pts[k+1])
  g.closePath();g.fillStyle=col;g.fill();g.strokeStyle='#0c1525';g.lineWidth=1.5;g.stroke()
 }
 const tone=legends[i][2]
 if(i===0){
  g.rotate(.5);g.fillStyle='#623a50';g.fillRect(-2,-6,4,23)
  plate('#207590',-15,-9,-10,-15,2,-11,11,-15,15,-9,10,-3,0,-1,-11,-3)
  g.fillStyle=tone;g.fillRect(-12,-10,24,3);g.fillRect(-2,-13,4,10);g.fillRect(-3,13,6,3)
 }else if(i===1){
  const metal=(r,colors)=>{
   const grad=g.createLinearGradient(-r*.24,-r,r*.24,r)
   colors.forEach((v,k)=>grad.addColorStop(k/(colors.length-1),v))
   g.beginPath();g.arc(0,0,r,0,2*pi);g.fillStyle=grad;g.fill()
   g.lineWidth=.36;g.strokeStyle='#32122a99';g.stroke()
  }
  const red=['#ffafbc','#e3263c','#870118','#f24351','#660818']
  const silver=['#ffffff','#dbe7f6','#ffffff','#9baabc','#f6fcff']
  metal(17.5,red);metal(14.35,silver);metal(11.25,red)
  metal(7.96,['#60b7eb','#115cab','#071c60','#04123b'])
  const star=g.createLinearGradient(0,-8,0,8)
  star.addColorStop(0,'white');star.addColorStop(.52,'#eff8ff');star.addColorStop(1,'#93a9c5')
  g.beginPath()
  for(let j=0;j<10;j++){
   const a=j*pi/5,r=j%2?3.13:7.94
   g.lineTo(r*Math.sin(a),-r*Math.cos(a))
  }
  g.closePath();g.fillStyle=star;g.fill();g.strokeStyle='#ffffff';g.stroke()
 }else if(i===2){
  for(const s of [-1,1]){g.save();g.translate(s*8,s*7);g.scale(.86,.86);bat(g,s*2);g.restore()}
 }else if(i===3){
  plate('#b51626',-14,-9,-8,-16,8,-16,14,-9,13,7,6,17,-6,17,-13,7)
  plate('#ffbf43',-12,-10,-4,-14,-2,-6,2,-6,4,-14,12,-10,11,5,6,14,-6,14,-11,5)
  plate('#cc7821',-10,0,0,2,10,0,6,10,-6,10)
  g.save();g.shadowColor='#008aff';g.shadowBlur=9
  for(const s of [-1,1]){
   g.save();g.scale(s,1)
   plate('#e5ffff',1,-1,11,-4,10,0,2,2)
   g.restore()
  }
  g.restore()
 }else{
  plate('#474158',-13,-11,13,-11,17,12,3,14,0,4,-3,14,-17,12)
  g.fillStyle=tone;g.fillRect(-14,-10,28,5)
  for(const s of [-1,1])g.fillRect(s*10-2,-2,4,12)
  g.fillStyle='#ff7844';g.fillRect(-4,-12,8,8)
 }
}
function drawRelics(p){
 if(hasRelic(2))bats(p)
 if(hasRelic(0)&&!flights.some(o=>o.i===0)){
  const a=angle+.65,x=p.x+17*Math.cos(a),y=p.y-13+13*Math.sin(a)
  dot(x,y,15+2*Math.cos(t*7),'#29ffff42');dot(x,y,10,'#78fff965')
  c.save();c.translate(x,y);c.scale(.66,.66);emblem(c,0);c.restore()
 }
 for(const o of flights){
  c.save()
  if(o.i===1){
   // Blend the throw into the hand without changing the combat hit path.
   const u=Math.min(2,(t-o.at)/.38),f=Math.abs(1-u)
   const grip=u<1?o.grip:shieldGrip(p)
   c.translate(o.x+grip.x*f,o.y-12+(grip.y+12)*f)
   c.scale(.75+.19*(1-f),.61+.15*(1-f))
   const turn=grip.a-o.grip.a
   c.rotate(o.grip.a+pi/2+u*2*pi+Math.atan2(Math.sin(turn),Math.cos(turn))*f**3)
  }else{
   dot(o.x,o.y-12,16,legends[o.i][2]+'66')
   c.translate(o.x,o.y-12);c.rotate((t-o.at)*19)
  }
  emblem(c,o.i);c.restore()
 }
 if(ray)prismShot(p,ray)
}
const prismLifetime=.34
function prismShot(p,r){
 const age=Math.max(0,t-r.at)
 if(age>=prismLifetime)return
 // Leave the fading trail on the original shot path even when the hero turns.
 r.x??=p.x+(p.eyeX??0)
 r.y??=p.y+(p.eyeY??-16)
 const {x,y,tx,ty}=r
 const cool=Math.min(1,Math.max(0,(age-.05)/.085))
 const white=1-cool*cool*(3-2*cool)
 const fade=1-Math.max(0,(age-.1)/(prismLifetime-.1))
 const flare=Math.max(0,1-age/.145)**2*(reducedMotion?.matches ? .32 : 1)
 c.save()
 c.lineCap='round'
 if(cool>0){
  c.globalAlpha=(1-white)*fade
  line(x,y,tx,ty,'#137aff42',16*fade+2)
  line(x,y,tx,ty,'#168aff9c',8*fade+1)
  line(x,y,tx,ty,'#74eaff',3.2*fade+.4)
 }
 if(white>0){
  c.globalAlpha=white
  line(x,y,tx,ty,'#ffffff33',12+10*flare)
  line(x,y,tx,ty,'#ffffff77',7+5*flare)
  line(x,y,tx,ty,'#ffffff',3+4*flare)
 }
 for(const [a,b,size] of [[x,y,20],[tx,ty,29]]){
  const radius=size*(.55+.6*flare)
  const glow=c.createRadialGradient(a,b,0,a,b,radius)
  glow.addColorStop(0,white>.5?'#ffffff':'#bcfaff')
  glow.addColorStop(.32,white>.5?'#ffffffbc':'#109aff99')
  glow.addColorStop(1,white>.5?'#ffffff00':'#007bff00')
  c.globalAlpha=fade*(.6+.4*white)
  box(a-radius,b-radius,2*radius,2*radius,glow)
  if(flare>0){
   c.globalAlpha=flare
   const w=size*(.5+flare)
   c.beginPath()
   for(let j=0;j<8;j++){
    const d=j%2?2.5:j%4?w*.54:w
    c.lineTo(a+Math.cos(j*pi/4)*d,b+Math.sin(j*pi/4)*d)
   }
   c.closePath();c.fillStyle='white';c.fill()
  }
 }
 c.restore()
}
const quakeLife=2.15
const reducedMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null
// Split the soil into matching polygonal slabs once, independent of gameplay RNG.
function fractureField(){
 let seed=381
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sites=[]
 for(const [r,n] of [[7,4],[23,9],[48,13],[84,16],[123,19],[160,25],[195,28]]){
  for(let i=0;i<n;i++){
   const a=(i+noise()*.78)*2*pi/n, d=r*(.87+.26*noise())
   sites.push({x:d*Math.cos(a),y:d*Math.sin(a),d})
  }
 }
 const plates=[]
 for(const s of sites){
  const {x,y,d}=s
  if(d>148)continue
  let poly=[[-65,-65],[65,-65],[65,65],[-65,65]]
  for(const other of sites){
   const dx=other.x-x,dy=other.y-y,half=(dx*dx+dy*dy)/2
   if(!half||half>8100)continue
   const clipped=[]
   let a=poly[poly.length-1],da=a[0]*dx+a[1]*dy-half
   for(const b of poly){
    const db=b[0]*dx+b[1]*dy-half
    if((da>0)!==(db>0)){
     const u=da/(da-db)
     clipped.push([a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])])
    }
    if(db<=0)clipped.push(b)
    a=b;da=db
   }
   poly=clipped
  }
  plates.push({x,y,d,poly,delay:d*.0046+noise()*.055,height:6+noise()*13,
   tone:['#786952','#8b795f','#726651','#85765e','#675e50'][Math.floor(noise()*5)],tilt:noise()-.5})
 }
 const cracks=[]
 for(let i=0;i<13;i++){
  const angle=(i+noise()*.72)*pi*2/13
  let x=0,y=0
  for(let j=1;j<=10;j++){
   const a=angle+(noise()-.5)*.24,r=j*(15+noise()*2)
   const nx=r*Math.cos(a),ny=r*Math.sin(a)
   cracks.push([x,y,nx,ny,(j-1)*.063,7-.57*j])
   if(j>2&&noise()<.52){
    const b=a+(noise()>.5?1:-1)*.92
    cracks.push([x,y,x+22*Math.cos(b),y+22*Math.sin(b),j*.063,2.4])
   }
   x=nx;y=ny
  }
 }
 return {plates:plates.sort((a,b)=>a.y-b.y),cracks}
}
const fault=fractureField()
function groundWaves(q){
 const age=t-q.at,fade=Math.min(1,Math.max(0,(quakeLife-age)/.76))
 c.save();c.translate(q.x,q.y);c.lineJoin='round'
 for(const s of fault.plates){
  const dt=age-s.delay
  if(dt<=0)continue
  const u=Math.min(1,dt/.38),jump=4*u*(1-u),lift=jump*s.height*(reducedMotion?.matches ? .18 : 1)
  const opacity=fade*Math.min(1,dt*22)*Math.min(1,(167-s.d)/48)
  c.save();c.translate(s.x,s.y)
  c.globalAlpha=opacity
  c.beginPath()
  for(const [x,y] of s.poly)c.lineTo(x,y)
  c.closePath();c.fillStyle='#211c1a';c.fill()
  c.translate(lift*s.tilt*.46,-lift);c.rotate(lift*s.tilt*.018)
  const scale=.85+s.tilt*.13-.09*jump
  const depth=lift+2.5+s.tilt*4
  c.scale(scale,scale)
  for(let j=0;j<s.poly.length;j++){
   const [x,y]=s.poly[j],[a,b]=s.poly[(j+1)%s.poly.length]
   if(a>=x)continue
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineTo(a,b+depth);c.lineTo(x,y+depth);c.closePath()
   c.fillStyle=b>y?'#38291f':'#564333';c.fill()
  }
  c.beginPath()
  for(const [x,y] of s.poly)c.lineTo(x,y)
  c.closePath()
  c.strokeStyle='#352920';c.lineWidth=3;c.stroke()
  c.fillStyle=s.tone;c.fill()
  for(let j=0;j<s.poly.length;j++){
   const [x,y]=s.poly[j],[a,b]=s.poly[(j+1)%s.poly.length]
   line(x,y,a,b,a-x>b-y?'#debe8c99':'#493b2c',1.45)
   if(j%2===0){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineTo(x*.38,y*.38);c.closePath()
    c.fillStyle=a>x?'#fff1c21c':'#26190429';c.fill()
    line(x*.83,y*.83,x*.7,y*.71,'#dad0a334',1)
   }
  }
  c.restore()
 }
 for(const [x,y,a,b,delay,width] of fault.cracks){
  const dt=age-delay
  if(dt<0)continue
  const u=Math.min(1,dt/.066),nx=x+(a-x)*u,ny=y+(b-y)*u
  c.globalAlpha=fade
  line(x,y,nx,ny,'#211914',width)
  if(dt<.32){
   c.globalAlpha=fade*(1-dt/.32)
   line(x,y,nx,ny,'#ffc064',width*.48)
  }
 }
 for(const s of fault.plates){
  const u=(age-s.delay)/.54
  if(u<=0||u>=1)continue
  c.globalAlpha=fade*(1-u)*.3
  const x=s.x*(1+u*.19),y=s.y*(1+u*.19)
  dot(x,y,5+u*18,'#ebc48c',4+u*10)
  c.globalAlpha=fade*(1-u)
  const h=4*u*(1-u)*s.height*1.9
  box(x,y-h,4,4,'#423329');box(x,y-h,4,1.5,'#ffdea4')
 }
 c.restore()
}
function beam(x,y,x2,y2,tone){
 fx.push({x,y,u:x2-x,v:y2-y,life:.085,tone})
}
function shoot(target){
 const [,base,delay,,,tone]=guns[wp],p=player
 fire();shot=delay/p.rate;beep([300,180,405,150,680,820,110,1150][wp],Math.min(.2,delay),.1)
 for(let i=0;i<(wp===1?5:1)+p.multi;i++){
  let a=angle+(i%2?-(i+1)/2:i/2)*(wp===1?.13:.105),u=Math.cos(a),v=Math.sin(a)
  let stop=clearance(p,u,v,225),hits=[]
  for(let e of z){
   let dx=e.x-p.x,dy=e.y-p.y,s=dx*u+dy*v
   if(e.hp>0&&s>=0&&s<stop&&Math.abs(dx*v-dy*u)<e.r+3)hits.push([s,e])
  }
  hits.sort((a,b)=>a[0]-b[0])
  let reach=wp===7||wp===3?stop:hits[0]?.[0]??stop
  beam(p.x+u*Math.min(24,reach),p.y+v*Math.min(20,reach)-5,p.x+u*reach,p.y+v*reach-9,wp>=4?tone:null)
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
// Keep the outer boundary fixed at the damage radius. A second rim means live damage.
function dangerZone(x,y,r,age,active){
 const pulse=.5-.5*Math.cos(age*3*pi)
 c.save()
 c.globalAlpha=(active ? .43 : .19)+.2*pulse
 dot(x,y,r,'#ff001c')
 c.globalAlpha=1
 c.strokeStyle=active?'#ff2238':'#ff5159'
 c.lineWidth=(active?3:2)+pulse
 c.stroke()
 if(active){
  c.beginPath();c.arc(x,y,r-5,0,2*pi)
  c.strokeStyle='#ff8383';c.lineWidth=1.5;c.stroke()
 }
 c.restore()
}
function terrain(p){
 if(duel!==null||stage<3||stage>=5&&stage%10!==4&&stage%10!==9)return
 if(t>=poolTime){
  poolTime=t+4
  pools.push({x:p.x,y:p.y,time:t})
 }
 pools=pools.filter(o=>t-o.time<7)
 if(p.inv<=0&&pools.some(o=>t-o.time>1.5&&dist(o,p)<43)){
  p.inv=1;p.hp-=protection(12);burst(p,'#ff3344')
  if(p.hp<=0){finish(false);return true}
 }
}
function dialog(title,desc,...buttons){state('panel');panel.innerHTML='<h2>'+title+'</h2><p>'+desc+'</p>';buttons.forEach(([label,fn,primary])=>{let b=document.createElement('button');b.innerHTML=label;b.onclick=fn;if(primary)b.className='go';panel.append(b)})}
if($('#artifacts'))$('#artifacts').onclick=()=>openHub(5)
if($('#friends'))$('#friends').onclick=()=>openHub(4)
$('#missions').onclick=()=>openHub(1)
$('#shop').onclick=()=>openHub(2)
$('#tasks').onclick=()=>openHub(3)
$('#gear').onclick=gear
$('#help').onclick=()=>dialog('JAK GRAĆ?','Przesuwaj palcem po planszy lub użyj WASD. Broń sama celuje w najbliższego wroga.<br><br>Zbieraj turkusowe kryształy, by zdobywać ulepszenia. Czerwone apteczki przywracają zdrowie.<br><br>❄ Mróz (Q) zatrzymuje hordę. ⚡ Piorun (E) przeskakuje między celami i zadaje podwójne obrażenia zamrożonym.<br><br>Osłony blokują kule i kwas. Unikaj czerwonych linii i pól wybuchu. Po 3 minutach pokonaj bossa. Atakuj go, by uwolnić połkniętego zwierzaka. Mrozem wstrzymasz regenerację.', ['Bossowie',bossGuide],['Mutanty',guide],['Wróć',menu,true])
function resume(){state('play')}
function pause(){if(mode=='play'||mode=='paused'){dialog('PAUZA',difficulty.name+' · Fala '+wave()+' • Pokonani: '+score,['Wznów',resume,true],['Dźwięk: '+(sound?'wł.':'wył.'),()=>{sound=!sound;pause()}],['Krew: '+(save.dry?'wył.':'wł.'),()=>{save.dry=!save.dry;stains=[];debris=[];persist();pause()}],['Zakończ misję',()=>finish(false)]);mode='paused'}}
pauseBtn.onclick=pause
document.onvisibilitychange=()=>{if(document.hidden&&mode=='play')pause()}
onblur=()=>{if(mode=='play')pause()}
onkeydown=e=>{if(e.target?.tagName==='INPUT')return;if(mode==='play'&&!e.repeat)for(const [i,,key] of activePowers)if(e.code===key&&hasRelic(i)){e.preventDefault();useRelic(i);return}if(!e.repeat&&['KeyQ','KeyE'].includes(e.code))cast(e.code==='KeyQ'?0:1);keys[e.key.toLowerCase()]=1;if(e.key=='Escape')mode=='paused'?resume():pause()}
onkeyup=e=>delete keys[e.key.toLowerCase()]
cv.onpointerdown=e=>{if(mode!='play'||stick)return;cv.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.offsetX*W/cv.clientWidth,y:e.offsetY*W/cv.clientWidth,dx:0,dy:0}}
cv.onpointermove=e=>{if(stick?.id==e.pointerId){stick.dx=e.offsetX*W/cv.clientWidth-stick.x;stick.dy=e.offsetY*W/cv.clientWidth-stick.y}}
cv.onlostpointercapture=e=>{if(stick?.id==e.pointerId)stick=null}
function start(){try{ac??=new AudioContext();ac.resume()}catch{}
duel=offer=bank=ray=quake=null;flights=[];equipBar()
player={shield:hasRelic(1),helmet:hasRelic(3),shorts:hasRelic(4),cool:[0,0,0,2,0],cold:0,volts:0,x:0,y:0,hp:limit(),collected:0,inv:0,speed:122+save.boots*6,power:power(wp)*(hasRelic(4)?1.3:1),rate:1,multi:0,mag:67,drone:0}
basicView=false;traps=[];newMap();deployPet();queue=[];ready=[0,0];arcs=[];acid=[];nova=null;until=0;rings=[];pools=[];poolTime=5;debris=[];stains=[];flash=-5;z=[];loot=[];fx=[];t=score=shot=xp=angle=next=0;level=1;need=5;boss=null;resume();for(let i=0;i<5;i++)spawn(0,148+i*23)}
$('#start').onclick=prepare
// Contact damage is a shared budget per target, independent of formation size.
const fleet=[
 null,
 {count:1,r:67,speed:3,info:'Jeden robot na orbicie. Rani przy kontakcie.'},
 {count:2,r:67,speed:3,info:'Drugi robot po przeciwnej stronie orbity.'},
 {count:2,r:67,speed:4.5,info:'Oba roboty okrążają cię o 50% szybciej.'},
 {count:2,r:105,speed:4.5,info:'Dwa roboty patrolują szerszy krąg.'},
 {count:3,r:105,speed:4.5,info:'Trzy roboty na szerokiej orbicie co 120°.'}
]
function robots(p,dt){
 const f=fleet[p.drone]
 if(!f)return
 if(dt)p.phase=((p.phase||0)+dt*f.speed)%(2*pi)
 for(let i=0;i<f.count;i++){
  const a=(p.phase||0)+2*pi*i/f.count,x=p.x+f.r*Math.cos(a),y=p.y+f.r*Math.sin(a)
  if(dt===undefined){drawRobot(x,y,a);continue}
  for(const e of z){
   if(e.droneTime===t||Math.hypot(e.x-x,e.y-y)>=e.r+10)continue
   e.droneTime=t
   hit(e,dt*60)
  }
 }
}
function drawRobot(x,y,a){
 c.save();c.translate(x,y)
 dot(0,13,14,'#00121d60',5)
 c.rotate(a+pi)
 const pulse=Math.sin(t*21+a)
 for(const side of [-1,1]){
  const u=side*10
  line(u,4,u,13+2*pulse,'#29eaff66',5)
  line(u,5,u,10+pulse,'#cfffff',2)
  line(0,1,u,0,'#061424',7);line(0,0,u,-1,'#879db5',3)
  dot(u,0,5.6,'#081225');dot(u,0,4.4,'#47e8ff');dot(u,0,3.4,'#183951')
  c.save();c.translate(u,0);c.rotate(side*t*26)
  line(-3,0,3,0,'#fff',1.3);line(0,-3,0,3,'#9ccde2',1);c.restore()
 }
 c.beginPath();c.moveTo(0,-11);c.lineTo(7,-5);c.lineTo(5,7);c.lineTo(0,10);c.lineTo(-5,7);c.lineTo(-7,-5);c.closePath()
 c.strokeStyle='#061425';c.lineWidth=2.5;c.stroke();c.fillStyle='#c8e3f2';c.fill()
 box(-4,1,8,6,'#49647e');box(-3,3,6,2,'#172a46')
 dot(0,-4,5,ink,4);dot(0,-4,3,'#00bfff');dot(1,-5,1.6,'white')
 box(-2,7,4,2,gold);c.restore()
}
function upgrade(){xp-=need;need+=3;level++;beep(1200,.3)
let p=player,opts=[['Kaliber','+35% obrażeń',()=>p.power+=.35],['Szybki spust','+25% szybkostrzelności',()=>p.rate+=.25],['Sprint','+20 do prędkości',()=>p.speed+=20],['Magnes','+50 do zasięgu zbierania',()=>p.mag+=50]]
if(p.drone<5)opts.push(['Dron '+(p.drone+1)+'/5',fleet[p.drone+1].info,()=>p.drone++])
if(p.cold<4)opts.push(['Wieczna zima','Mróz trwa o 0,45 s dłużej i zadaje +10 obrażeń',()=>p.cold++])
if(p.volts<4)opts.push(['Wysokie napięcie','Piorun trafia 2 dodatkowe cele i zadaje +20 obrażeń',()=>p.volts++])
if(p.multi<4)opts.push(['Salwa','+1 pocisk na strzał',()=>p.multi++])
if(p.hp<limit()-10)opts.push(['Opatrunek','Odzyskaj 45 punktów zdrowia',()=>p.hp=Math.min(limit(),p.hp+45)])
let cards=[];while(cards.length<3){let [s,d,f]=opts.splice(Math.floor(rand()*opts.length),1)[0];cards.push([s+'<em>'+d+'</em>',()=>{f();resume()}])}
dialog('POZIOM '+level,'Wybierz ulepszenie na tę misję',...cards)}
const clock=n=>[Math.floor(n/60),Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(':'),wave=()=>Math.min(6,1+Math.floor(t/30))
function spawn(k,r=235){let a=rand()*2*pi,hp=[20+wave()*4,27+wave()*3,210+wave()*24,bossHP,0,63,55,175,125,75,44,190,95,115,40,105][k]*healthScale(stage)*difficulty.hp,e={x:player.x+r*Math.cos(a),y:player.y+r*Math.sin(a),hp,max:hp,k,r:[12,10,19,32,0,12,13,16,15,13,11,16,13,14,10,13][k],speed:[33+wave()*4,93+wave()*3,23,46,0,45,79,30,55,43,82,43,34,40,101,39][k],cd:k===3?3:1.3,hit:0,seed:rand()*8};e.speed*=(1+stage*.0012)*difficulty.speed;collide(e,e.r);z.push(e);return e}
function burst(e,col){for(let i=0;i<7;i++)fx.push({x:e.x,y:e.y,vx:rand()*130-65,vy:rand()*130-65,life:.27,col})}
function hit(e,d){
 if(e.hp<=0||e.absent||e.guarded)return
 const before=e.hp
 e.hp-=d*(e.ward>t?.55:1)
 if(e===boss){
  // A fast burst can trigger a phase early. Standard fights skip the shield.
  const phases=duel!==null?3:stage===249?7:stage<5?1:Math.min(4,decks[stage].length)
  const floor=e.max*(phases-e.casts)/(phases+1)
  if(e.casts<phases&&before>=floor&&e.hp<=floor){
   e.hp=floor;e.guarded=true;e.nextSkill=Math.min(e.nextSkill,t+.08)
  }
 }
 e.hit=.09;spray(e,e.hp<=0);if(e.hp<=0){score++;loot.push({x:e.x,y:e.y,heal:rand()<.01});if(loot.length>240)loot.shift()}}
function step(dt){
let p=player;t+=dt;advance(dt);p.inv-=dt;shot-=dt;next-=dt
let x=stick?stick.dx/38:(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),y=stick?stick.dy/38:(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),l=Math.max(1,Math.hypot(x,y))
if(p.stun>t){x=y=0}else if(p.slow>t){x*=.48;y*=.48}
p.x+=x/l*p.speed*dt;p.y+=y/l*p.speed*dt;p.moving=x||y;if(p.moving)angle=Math.atan2(y,x)
vicinity();collide(p,11);magic(dt);if(p.hp<=0)return finish(false);if(terrain(p))return
if(t>=180&&!boss){if(z.length>=105)z.pop();boss=bossStart()}
bossTick(dt);if(p.hp<=0)return finish(false)
if(duel===null&&next<=0&&z.length<(boss?.absent?104:105)){
 next=(boss ? .85 : .78-wave()*.096)/(1+stage*.0009)
 let n=rand()
 spawn(stage>=5&&rand()<.16?specialties[stage%10]:t>1&&rand()<.34?variant():t>6&&rand()<.25?[5,6,8,7][Math.floor(rand()*Math.min(4,2+Math.floor(t/18)))]: (wave()>2||stage===2)&&n<(stage===2?.29:.14)?2:(wave()>1||stage===1)&&n<(stage===1?.67:.39)?1:0)}
petTurn(dt)
let target,min=215
for(let i=0;i<z.length;i++){
let e=z[i],d=dist(e,p)||.01,dx=(p.x-e.x)/d,dy=(p.y-e.y)/d;e.hit-=dt
if(e.hp<=0)continue
if(d>520&&!e.move){e.x=p.x-dx*300;e.y=p.y-dy*300;e.aim=null;e.fuse=0;collide(e,e.r);continue}
let clear=d<335&&clearance(e,dx,dy,d)>=d
enemyTurn(e,dt,d,dx,dy,clear)
if(p.hp<=0)return finish(false)
for(let j=0;j<i;j++){let b=z[j],u=e.x-b.x,v=e.y-b.y,r=(e.r+b.r)*.88;if(Math.abs(u)<r&&Math.abs(v)<r){let len=Math.hypot(u,v)||1;if(len<r){let f=(r-len)*.5/len;e.x+=u*f;e.y+=v*f;b.x-=u*f;b.y-=v*f}}}
if(e.hp>0&&!e.move&&!(e.ice>t||e.held>t)&&e.k!==6&&clear&&dist(e,p)<e.r+10){
 if(e.k===11&&e.aim&&t>=e.aim.at)ram(e)
 damage([12,12,25,32,0,11,0,16,21,12,11,22,11,16,12,12][e.k])
}
if(p.hp<=0)return finish(false)
}
for(let e of z){
 collide(e,e.r)
 let d=dist(e,p)||.001
 if(e.hp>0&&d<min&&clearance(p,(e.x-p.x)/d,(e.y-p.y)/d,d)>=d){target=e;min=d}
}
if(target){angle=Math.atan2(target.y-p.y,target.x-p.x);if(shot<=0)shoot(target)}
robots(p,dt)
if(save.worn)relicTick(p,dt)
z=z.filter(e=>e.hp>0);if(boss&&boss.hp<=0){if(buddy?.taken)releasePet();return finish(true)}
loot=loot.filter(b=>{let d=dist(b,p);if(d<16){if(b.heal)p.hp=Math.min(limit(),p.hp+25);else {xp++;p.collected++}beep(880,.06);return false}if(d<p.mag){b.x+=(p.x-b.x)*dt*8;b.y+=(p.y-b.y)*dt*8}return true})
fx=fx.filter(b=>{if(b.col){b.x+=b.vx*dt;b.y+=b.vy*dt}return (b.life-=dt)>0})
if(xp>=need)upgrade()
}
const ink='#0b1c29',gold='#ffd245',mint='#40f6ea'
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(x,y,r,col,h=r){c.beginPath();c.ellipse(x,y,Math.max(0,r),Math.max(0,h),0,0,2*pi);c.fillStyle=col;c.fill()}
function line(x,y,X,Y,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function label(s,x,y,size=16,col='white',width=1000){c.textAlign='center';c.font='900 '+size+'px Arial';c.fillStyle=col;c.fillText(s,x,y,width)}
let tile=document.createElement('canvas');tile.width=tile.height=720
function field(){
let g=tile.getContext('2d');g.fillStyle='#264b43';g.fillRect(0,0,720,720)
for(let i=0;i<4700;i++){g.fillStyle=['#86ab531f','#14362830','#739c751f'][i%3];g.beginPath();g.arc(rand()*720,rand()*720,i<320?rand()*33:rand()*3,0,7);g.fill()}
for(let i=0;i<300;i++){let x=rand()*720,y=rand()*720;g.fillStyle=i%6?'#56865c':'#d69d4b';for(let j=-1;j<2;j++){g.beginPath();g.moveTo(x-2,y);g.lineTo(x+j*5,y-4-rand()*6);g.lineTo(x+2,y);g.fill()}}
}
field()
function simpleActor(e){
 const r=e===player?14:e.r
 dot(e.x,e.y-5,r,e===player?mint:e.ice>t?'#7ceaff':'#be4552')
 if(e===player&&e.shield&&!flights.some(o=>o.i===1)){
  const grip=shieldGrip(e)
  c.save();c.translate(e.x+grip.x,e.y+grip.y);c.scale(.75,.6);c.rotate(grip.a+pi/2);emblem(c,1);c.restore()
 }
 if(e===player&&e.helmet){
  c.save();c.translate(e.x,e.y-12);c.rotate((t-flash<.095?aim:angle)-pi/2)
  dot(0,0,10,'#b41928');dot(0,3,8,'#ffc14b')
  for(const x of [-4,4]){dot(x,6,5,'#098dff99');dot(x,6,2.6,'#ddffff',1.4)}
  c.restore();e.eyeX=0;e.eyeY=-12
 }else dot(e.x,e.y-10,r*.52,e===player?'white':'#95b95c')
}
function iceMark(e){
 const x=e.x,y=e.y-18
 dot(x,e.y-8,e.r+6,'#54dcff88')
 line(x,y-7,x,y+7,'#efffff',2)
 line(x-6,y-3,x+6,y+3,'#efffff',2)
 line(x-6,y+3,x+6,y-3,'#efffff',2)
}
let basicView=false
function draw(){
poseBudget=3
let p=player,X=200-p.x,Y=H*.49-p.y
if(quake&&!reducedMotion?.matches){
 const elapsed=t-quake.at,force=Math.max(0,1-elapsed/.48)**2
 X+=force*5*Math.sin(91*elapsed+.7)
 Y+=force*(8*Math.cos(76*elapsed)+2*Math.sin(121*elapsed))
}
c.save();c.translate(X,Y)
for(let x=Math.floor(-X/720)*720;x<W-X;x+=720)for(let y=Math.floor(-Y/720)*720;y<H-Y;y+=720)c.drawImage(tile,x,y)
if(stage)box(-X,-Y,W,H,maps[stage][3])
if(quake)groundWaves(quake)
for(let o of pools)dangerZone(o.x,o.y,43,t-o.time,t-o.time>1.5)
rings=rings.filter(o=>t-o.time<.32)
for(let o of rings){dot(o.x,o.y,65*Math.min(1,.1+(t-o.time)*4),'#ffb51566');c.strokeStyle='#ffea85';c.lineWidth=3;c.stroke()}
let glow=c.createRadialGradient(p.x,p.y,25,p.x,p.y,420);glow.addColorStop(0,'#beee6d27');glow.addColorStop(1,'#00173299');box(-X,-Y,W,H,glow)
dot(p.x,p.y,215,'#d7ffff08');c.strokeStyle='#e2ffff35';c.lineWidth=1;c.stroke()
for(let b of stains){c.globalAlpha=Math.min(.83,(b.end-t)*.65);dot(b.x,b.y,b.r,'#681123',b.r*.72);dot(b.x-1,b.y-1,b.r*.6,'#a00f21',b.r*.38)}c.globalAlpha=1
for(let b of loot){dot(b.x,b.y,10,b.heal?'#ff45454a':'#1efbff30');if(b.heal){box(b.x-7,b.y-6,14,12,'#dc4242');box(b.x-5,b.y-1,10,3,'white');box(b.x-1,b.y-4,3,9,'white')}else{c.save();c.translate(b.x,b.y);c.rotate(.785);box(-4,-4,8,8,mint);box(-3,-3,4,4,'white');c.restore()}}
for(let b of z){
 if(b.aim){let a=b.aim,s=clearance(b,a.dx,a.dy,a.len);line(b.x,b.y,b.x+a.dx*s,b.y+a.dy*s,'#ff334d70',b.r*2+16)}
 if(b.fuse)dangerZone(b.x,b.y,66,t-b.fuse+.95,false)
 if(b.pulse>t){
 let col=b.k===12?'#59ff9d':b.k===13?'#ff8b40':b.k===15?'#ffe66e':'#cc66ff'
 dot(b.x,b.y,b.k===7?42:116*Math.min(1,Math.max(0,(t-b.auraStart)/.65)),col+'24');c.strokeStyle=col;c.lineWidth=2;c.stroke()
}
}
for(let o of walls)if(Math.abs(o.x-p.x)<240+o.w&&Math.abs(o.y-p.y)<H*.55+o.h+40)drawGroup(o)
bossWarnings()
let visible=z.filter(e=>Math.abs(p.x-e.x)<260&&Math.abs(p.y-e.y)<H*.55+85)
if(buddy&&!(buddy.taken>t))visible.push(buddy)
visible.push(p);visible.sort((a,b)=>a.y-b.y)
for(let e of visible){
 if(e===buddy){if(basicView)dot(e.x,e.y,9,companions[e.id].color);else drawPet(e);continue}
 if(e===boss&&e.guarded){dot(e.x,e.y-16,e.r+12,'#ffc84444');c.strokeStyle=gold;c.lineWidth=3;c.stroke()}
 if(e===boss&&e.regen>t)dot(e.x,e.y,e.r+6,"#41ff7377")
 if(e.held>t){dot(e.x,e.y,e.r+3,'#ffd64b44',e.r*.62);c.strokeStyle='#ffdc59';c.lineWidth=2;c.stroke()}
 if(basicView){simpleActor(e);continue}
 actor(e);statusMark(e)
 if(e.ice>t)iceMark(e)
 else if(e.frost>t)dot(e.x,e.y,e.r,"#6afaff80")}
for(let b of fx)if(b.col)box(b.x,b.y,4,4,b.col);else{c.globalAlpha=b.life/.085;line(b.x,b.y,b.x+b.u,b.y+b.v,'#ffc74075',6);line(b.x,b.y,b.x+b.u,b.y+b.v,b.tone||'#fff797',b.tone?3:2);c.globalAlpha=1}
if(!basicView)effects();renderPowers()
robots(p)
if(save.worn)drawRelics(p)
if(buddy&&!(buddy.taken>t))drawAid(buddy,p)
box(p.x-22,p.y+22,44,6,ink);box(p.x-21,p.y+23,42*p.hp/limit(),4,'#93ff68')
c.restore()
if(p.inv>.78)box(0,0,W,H,'#fb363632')
box(0,0,W,77,'#041728d9');box(0,73,W,4,'#225066');box(0,73,W*Math.min(1,xp/need),4,mint)
label('♥ '+p.hp,48,33,20,'#ff7973');label('POZ. '+level,48,58,13,mint)
label(duel!==null?'ELITA':boss?'BOSS':clock(Math.ceil(180-t)),190,36,26,gold);label('FALA '+wave()+' / 6',190,58,12)
label(score,301,34,21);label('ZOMBIE',301,57,12)
if(buddy&&!boss)petBar(buddy)
if(testerLeft()&&duel===null){box(260,boss?128:81,120,21,ink);label('100% · '+clock(testerLeft()),320,boss?143:96,13,gold)}
if(boss){box(50,90,300,9,ink);box(50,90,300*boss.hp/boss.max,9,'#ff5757');label((boss.guarded?'OSŁONA • ':'')+(duel!==null?legends[duel][0]:maps[stage][1]).toUpperCase(),200,118,14,boss.guarded?gold:'white')}
let j=stick||{x:200,y:H-106,dx:0,dy:0},m=Math.max(1,Math.hypot(j.dx,j.dy)/40)
dot(j.x,j.y,54,'#03172655');c.strokeStyle='#fff5';c.lineWidth=2;c.stroke();dot(j.x+j.dx/m,j.y+j.dy/m,23,'#ffffff60')
if(boss)bossInfo()
if(buddy&&boss&&!(buddy.taken>t)){c.save();c.translate(0,44);petBar(buddy);c.restore()}
if(until>t)label(feedback,200,H-31,15);else if(t<5&&!stick)label('Przeciągnij palcem, aby się poruszać',200,H-31,15)
}
let last=0
function run(ms){
 requestAnimationFrame(run)
 const dt=Math.max(0,Math.min(.05,(ms-last)/1000))
 last=ms
 if(mode==='hub'&&page===2)giftTimer()
 if(offer)return countdown()
 if(mode!=='play')return
 try{
  step(dt)
  try{draw()}catch(error){
   if(basicView)throw error
   console.error('NW 9.5 render',error)
   basicView=true;resize()
   feedback='Tryb uproszczony • grafika 9.5';until=t+4
   draw()
  }
 }catch(error){
  console.error('NW 9.5',error)
  resize()
  if(mode==='play')dialog('PRZERWA TECHNICZNA','9.5 · '+(error instanceof TypeError?'T':error instanceof RangeError?'R':'E')+' · '+clock(t),['Wznów',resume,true],['Do bazy',menu])
 }
}
menu();requestAnimationFrame(run)

