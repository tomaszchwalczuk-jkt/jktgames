"use strict";
const $=id=>document.getElementById(id), canvas=$("arena"), ctx=canvas.getContext("2d"),
  frame=$("gameframe"), overlay=$("overlay"), screen=$("screen");
const tau=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), random=(a,b)=>a+Math.random()*(b-a),
  distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), pick=a=>a[Math.floor(Math.random()*a.length)];
function load(key,fallback){try{let v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}}
function save(key,v){try{const data=JSON.stringify(v);localStorage.setItem(key,data);return localStorage.getItem(key)===data}catch{return false}}
let saveProblem=false;
let profile={souls:0,record:0,damage:0,life:0,...(load("dh.profile.v1",null)||load("dh.profile.backup.v1",{}))};
const defaultMods={god:false,rich:false,horde:false,boss:false,damage:1,speed:1,startWave:1,projectileLab:false};
let mods={...defaultMods,...load("dh.mods.v1",{})}, weaponId=load("dh.weapon.v1","bow");
// Old saved boss shortcuts silently disabled progression. Reset only the shortcut once;
// the other mod preferences are preserved and full expeditions now earn rewards.
if(load("dh.mods.schema",0)<2){mods.startWave=1;save("dh.mods.v1",mods);save("dh.mods.schema",2)}
if(![1,10,20].includes(Number(mods.startWave)))mods.startWave=1;else mods.startWave=Number(mods.startWave);
const weapons={
 bow:{name:"Łuk zmierzchu",short:"Łuk",icon:"🏹",damage:18,rate:2.2,speed:540,color:"#c4dcac",desc:"Szybkie, precyzyjne strzały do najbliższego wroga."},
 staff:{name:"Kostur zorzy",short:"Kostur",icon:"✦",damage:28,rate:1.45,speed:430,color:"#b9a2ff",desc:"Pocisk magiczny z niewielkim wybuchem po trafieniu."},
 twin:{name:"Ostrza wichru",short:"Ostrza",icon:"⚔",damage:11,rate:3.3,speed:620,color:"#9beaff",desc:"Dwa lekkie ostrza o szerokim kącie rozrzutu."}
};
if(!weapons[weaponId])weaponId="bow";
const biomes=[
 {name:"SZEPCZĄCE GROBLE",ground:"#233b2d",dark:"#142619",light:"#456345",stone:"#52695d",glow:"#9addb7",fog:"#183f2c"},
 {name:"SREBRNE RUINY",ground:"#283442",dark:"#18232d",light:"#40546a",stone:"#68778c",glow:"#a6dcff",fog:"#284052"},
 {name:"DOLINA POPIOŁU",ground:"#43312e",dark:"#2b2023",light:"#66513d",stone:"#827061",glow:"#f8ad74",fog:"#64302c"},
 {name:"KRYSZTAŁOWA OTCHŁAŃ",ground:"#39314b",dark:"#201c36",light:"#615284",stone:"#8073a3",glow:"#c0aeff",fog:"#3c2b64"},
 {name:"KNIEJA WIDM",ground:"#183d3b",dark:"#14292b",light:"#32645c",stone:"#42766c",glow:"#91dfd0",fog:"#23534b"},
 {name:"CYTADELA NOCY",ground:"#3b2533",dark:"#241624",light:"#67405a",stone:"#79516b",glow:"#ff9fb7",fog:"#54283f"}
];
let W=1000,H=680,state="menu",run=null,terrain=[],obstacles=[],keys=new Set(),joystick={x:0,y:0},stickPointer=null,
 particles=[],floating=[],bullets=[],enemyShots=[],enemies=[],drops=[],lastTime=0,clock=0,toastTimer=0,menuReturn="menu";
let gearTint={}, gearQuality={};let terrainDirty=true;const terrainCache=document.createElement("canvas");
let previewPlayer={x:500,y:350,a:-1.1,r:16,hit:0};
function activeMods(){return Object.keys(defaultMods).some(k=>mods[k]!==defaultMods[k])}
function getWeapon(){return weapons[weaponId]}
function updateSidebar(){
 $("bank").textContent=profile.souls;$("goldBank").textContent=profile.gold;$("record").textContent=profile.record;
 const w=getWeapon(),s=heroStats(),locked=!canManage();$("openStoneForge").disabled=locked;$("openStoneForge").textContent="Kuźnia kamieni ("+profile.stones.length+")";gearTint=Object.fromEntries(Object.keys(slots).map(k=>{let i=equipped(k);return [k,i?.rarity>0?rarities[i.rarity].color:null]}));gearQuality=Object.fromEntries(Object.keys(slots).map(k=>[k,equipped(k)?.rarity||0]));let pc=$("portrait").getContext("2d");pc.clearRect(0,0,100,100);drawHunter(pc,{x:50,y:72,a:0.6},1.25);$("damageStat").textContent=s.damage.toFixed(1);
 $("hpStat").textContent=s.hp;$("speedStat").textContent=s.rate.toFixed(2);$("weaponName").textContent=w.name;
 $("heroLevel").textContent="Poziom "+profile.heroLevel+" · "+profile.points+" pkt rozwoju";
 $("heroXpText").textContent=profile.heroXP+" / "+heroXPNeeded(profile.heroLevel)+" XP";
 $("heroXpBar").style.width=clamp(profile.heroXP/heroXPNeeded(profile.heroLevel)*100,0,100)+"%";
 const eq=equipped("weapon");$("weaponDesc").textContent=(eq?rarityName(eq)+" · poz. "+eq.level+" — ":"")+w.desc;$("weaponName").style.color=eq?rarities[eq.rarity].color:"";
 $("equipPreview").innerHTML=Object.keys(slots).map(k=>{let i=equipped(k);return '<button class="gear-mini'+itemFrame(i)+'" data-quick="'+k+'" title="'+slots[k].name+(i?' · '+i.name:'')+'" style="--rare:'+(i?rarities[i.rarity].color:'#60716c')+'" '+(locked?'disabled':'')+'>'+gearArt(i,k)+'<small>'+slots[k].name+'</small></button>'}).join("");
 $("equipPreview").querySelectorAll("[data-quick]").forEach(b=>b.onclick=()=>inventory(b.dataset.quick));
 $("openInventory").disabled=locked;$("openCharacter").disabled=locked;$("openCampaign").disabled=locked;
 $("stageProgress").textContent=profile.cleared.length+" / "+stages.length+" plansz";
 $("upgrades").innerHTML=[["damage","Hart strzały","+10% obrażeń"],["life","Witalność","+12 maks. życia"]].map(([id,n,d])=>{let cost=20+profile[id]*15;return '<button class="upgrade" data-up="'+id+'" '+(profile.souls<cost||locked?"disabled":"")+'><span><b>'+n+'</b><small>'+d+' · poz. '+profile[id]+'</small></span><span class="price">◆ '+cost+'</span></button>'}).join("");
 $("upgrades").querySelectorAll("button").forEach(b=>b.onclick=()=>{let id=b.dataset.up,cost=20+profile[id]*15;if(canManage()&&profile.souls>=cost){profile.souls-=cost;profile[id]++;persistRPG();updateSidebar();if(state==="character")character()}});
 let names=[];if(mods.god)names.push("Nieśmiertelność");if(mods.rich)names.push("Skarbiec ×5");if(mods.horde)names.push("Horda");if(mods.boss)names.push("Podwójne bossy");if(mods.damage!==1)names.push("Atak ×"+mods.damage);if(mods.speed!==1)names.push("Ruch ×"+mods.speed);if(mods.startWave!==1)names.push("Start: fala "+mods.startWave);if(mods.projectileLab)names.push("Test pocisków");
 $("modSummary").textContent=names.length?names.join(" · ")+(mods.startWave!==1?" · TEST BEZ ZAPISU":" · NAGRODY WŁĄCZONE"):"Żaden mod nie jest aktywny.";
 $("modeStatus").textContent=run?(run.testOnly?"● TEST · BEZ ZAPISU":run.modded?"● MODY · ZAPIS WŁĄCZONY":"● TRYB STANDARDOWY"):(mods.startWave!==1?"● TEST · BEZ ZAPISU":activeMods()?"● MODY · ZAPIS WŁĄCZONY":"● TRYB STANDARDOWY");$("modeStatus").classList.toggle("modded",run?run.modded:activeMods());$("openMods").disabled=locked;$("openSaveTools").disabled=locked;
}
function randSeed(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function resize(){
 let rect=frame.getBoundingClientRect(),oldW=W,oldH=H;W=rect.width<620?580:1000;H=Math.round(W*rect.height/Math.max(1,rect.width));
 canvas.width=W;canvas.height=H;
 if(run){for(const o of [run.p,...enemies,...bullets,...enemyShots,...drops,...particles,...floating]){o.x*=W/oldW;o.y*=H/oldH}}
 previewPlayer.x=W*.5;previewPlayer.y=H*.65;makeTerrain();
}
function makeTerrain(){
 terrainDirty=true;const stageIndex=run?.stage??selectedStage,biome=stageBiome(stageIndex);const rng=randSeed(4729+stageIndex*1337);terrain=[];obstacles=[];
 for(let i=0;i<650;i++)terrain.push({x:rng()*W,y:rng()*H,s:2+rng()*8,a:rng()*tau,k:rng(),q:rng()});
 const layouts=[[[.18,.32],[.80,.30],[.24,.74],[.78,.74]],[[.24,.25],[.76,.25],[.24,.76],[.76,.76],[.50,.43]],[[.16,.52],[.84,.52],[.38,.29],[.65,.77]],[[.28,.35],[.72,.35],[.50,.76]],[[.19,.25],[.81,.80],[.76,.29],[.23,.66]],[[.19,.38],[.81,.38],[.19,.67],[.81,.67],[.50,.23]]];let positions=layouts[biome%layouts.length];
 if(stageIndex>=6){
  const count=3+stageIndex%4,pts=[],r=randSeed(83177+stageIndex*673);
  for(let k=0;k<110&&pts.length<count;k++){
   let x=.14+r()*.72,y=.19+r()*.63;
   if(Math.hypot(x-.50,(y-.57)*.8)<.15||pts.some(p=>Math.hypot((p[0]-x),.75*(p[1]-y))<.17))continue;
   pts.push([x,y])
  }
  if(pts.length>=3)positions=pts;
 }
 for(let i=0;i<positions.length;i++){let [x,y]=positions[i];obstacles.push({x:W*x,y:H*y,r:24+(i%2)*6,kind:i%2})}
}
const hold=()=>state!=="playing";
function panel(html,wide=false){overlay.classList.remove("inactive");overlay.classList.toggle("rpg-overlay",wide);screen.classList.toggle("wide-screen",wide);screen.innerHTML=html;overlay.scrollTop=0;$("touch").hidden=true;let r=frame.getBoundingClientRect();if((state==="menu"||wide||state==="mods")&&(r.top<0||r.top>160))frame.scrollIntoView?.({block:"start"});}
function hidePanel(){overlay.classList.add("inactive");overlay.classList.remove("rpg-overlay");screen.classList.remove("wide-screen");screen.innerHTML="";if(run&&state==="playing")$("touch").hidden=false}
function buttonBind(id,fn){$(id)?.addEventListener("click",fn)}
function menu(){
 run=null;state="menu";syncWeapon();selectedStage=highestUnlocked();$("toast").hidden=true;toastTimer=0;enemies=[];bullets=[];enemyShots=[];particles=[];drops=[];floating=[];keys.clear();joystick.x=joystick.y=0;
 $("hud").hidden=true;$("touch").hidden=true;$("abilityHud")?.remove();makeTerrain();updateSidebar();
 panel('<div class="menu-eyebrow">KAMPANIA RPG</div><div class="menu-logo">ŁOWCA<em>CIEMNOŚCI</em></div><p class="menu-copy">Wyrusz szlakiem 200 plansz, pokonaj strażników i wykuj własną legendę.</p><div class="camp-stage" style="--stage:'+stages[selectedStage].color+'"><span>'+stages[selectedStage].icon+'</span><div><b>Plansza '+(selectedStage+1)+' · '+stages[selectedStage].name+'</b><small>20 fal · 2 bossowie · losowy łup</small></div></div><div class="menu-actions">'+(profile.suspendedRun?'<button class="btn" id="continueRun">Wznów wyprawę · plansza '+(profile.suspendedRun.stage+1)+' / fala '+profile.suspendedRun.wave+'</button>':'')+'<button class="btn '+(profile.suspendedRun?'secondary':'')+'" id="startGame">Wybierz planszę</button><div class="menu-row"><button class="btn secondary" id="menuInventory">Ekwipunek i kuźnia</button><button class="btn secondary" id="menuForge">◆ Kamienie</button></div><div class="menu-row"><button class="btn sub" id="menuCharacter">Postać RPG</button><button class="btn sub" id="menuMods">Mody</button></div><div class="menu-row"><button class="btn sub" id="menuSave">Zapis gry</button><button class="btn sub" id="menuHelp">Jak grać</button></div></div><p class="menu-meta">Poziom postaci: <b>'+profile.heroLevel+'</b> · '+(mods.startWave!==1?'Test bossa · bez zapisu':activeMods()?'Mody · zapis włączony':'Tryb standardowy')+'</p>');
 buttonBind("continueRun",resumeCheckpoint);buttonBind("menuSave",openSaveTools);buttonBind("startGame",campaign);buttonBind("menuInventory",()=>inventory());buttonBind("menuForge",()=>{stoneNotice="";openStoneForge("sockets")});buttonBind("menuCharacter",character);buttonBind("menuMods",openMods);buttonBind("menuHelp",help);
}
function help(){
 if(state==="playing"){state="paused";keys.clear();joystick.x=joystick.y=0}
 const prev=state;
 panel('<h2 class="dialogtitle">Sztuka przetrwania</h2><div class="panelbox"><p><b>Ruch:</b> WASD, strzałki lub joystick na ekranie dotykowym.</p><p><b>Atak:</b> zatrzymaj się, a łowca automatycznie zaatakuje najbliższego wroga.</p><p><b>Unik:</b> spacja / przycisk Unik — krótki skok i odporność na trafienia.</p><p><b>Runa:</b> Q / przycisk Runa — fala energii, która rani i odpycha potwory.</p><p>Zbieraj zielone iskry doświadczenia i wybieraj runy. Na 10. fali walczysz z małym bossem, a na 20. z wielkim bossem. Zwycięstwo odblokowuje kolejną planszę i losowy ekwipunek. Złoto rozwija przedmioty, dusze wzmacniają bohatera, a XP daje stałe punkty RPG. Runy z wyprawy nie przechodzą do następnej planszy. Naprowadzanie skręca pociski do wrogów, Przebicie umożliwia trafienie kolejnego celu, a Odbicie odbija pociski od ścian. Po 20. fali wyprawa zawsze kończy się. Podczas pełnej wyprawy mody nie blokują już nagród ani XP. Skrócony test bossa (start od 10. lub 20. fali) nie przyznaje postępu.</p><button class="btn full" id="closeHelp">Rozumiem</button></div>');buttonBind("closeHelp",()=>{if(run&&prev==="paused")pause();else if(run&&prev==="level")chooseSkill();else if(run&&prev==="ended")showEnd();else menu()});
}
function openMods(){
 if(!canManage())return;
 enterRPGState("mods");
 let rows=[["god","Nieśmiertelność","Brak obrażeń od przeciwników"],["rich","Skarbiec ×5","Pięciokrotnie więcej złota na arenie"],["horde","Horda","Dwukrotnie więcej wrogów"],["boss","Podwójne bossy","Dwóch strażników zamiast jednego"],["projectileLab","Test pocisków","4 strzały, naprowadzanie, przebicie i odbicia"]];
 panel('<h2 class="dialogtitle">Laboratorium modów</h2><p class="dialogcopy">Pełne wyprawy (start od fali 1) zapisują złoto, XP, łupy i odblokowania, również z modami. Skrócony test bossa nie przyznaje nagród. Rekord standardowy pozostaje oddzielny.</p><div class="panelbox"><div class="modlist">'+rows.map(([k,n,d])=>'<label class="modrow"><span><b>'+n+'</b><small>'+d+'</small></span><input type="checkbox" id="mod-'+k+'" '+(mods[k]?'checked':'')+'></label>').join("")+['damage','speed'].map((k,i)=>'<label class="modrow"><span><b>'+(i?'Szybkość łowcy':'Siła ataku')+'</b><small id="value-'+k+'">×'+mods[k]+'</small></span><input type="range" min="1" max="'+(i?3:8)+'" step="0.5" id="mod-'+k+'" value="'+mods[k]+'"></label>').join("")+'<label class="modrow"><span><b>Fala startowa</b><small>1 = pełna wyprawa z nagrodami; 10/20 = test bez zapisu</small></span><select id="mod-startWave"><option value="1" '+(mods.startWave===1?'selected':'')+'>1 · Pełna wyprawa</option><option value="10" '+(mods.startWave===10?'selected':'')+'>10 · Test małego bossa</option><option value="20" '+(mods.startWave===20?'selected':'')+'>20 · Test dużego bossa</option></select></label></div><div class="modfooter"><button class="btn sub" id="resetMods">Wyzeruj</button><button class="btn" id="saveMods">Zapisz i wróć</button></div></div>');
 for(let k of ["damage","speed"]){$("mod-"+k).oninput=e=>$("value-"+k).textContent="×"+e.target.value}
 buttonBind("resetMods",()=>{mods={...defaultMods};save("dh.mods.v1",mods);openMods();updateSidebar()});
 buttonBind("saveMods",()=>{for(let k of Object.keys(defaultMods))mods[k]=typeof defaultMods[k]==="boolean"?$("mod-"+k).checked:Number($("mod-"+k).value);save("dh.mods.v1",mods);menu()});
}
function startRun(confirmed=false){
 if(!isStageAvailable(selectedStage))return campaign();
 if(mods.startWave===1&&profile.suspendedRun&&confirmed!==true){
  panel('<h2 class="dialogtitle">Zapamiętana wyprawa</h2><p class="dialogcopy">Rozpoczęcie nowej wyprawy zastąpi zapis fali '+profile.suspendedRun.wave+' z planszy '+(profile.suspendedRun.stage+1)+'. Możesz wznowić poprzednią.</p><div class="rpg-actions"><button class="btn sub" id="cancelStart">Anuluj</button><button class="btn secondary" id="continueSaved">Wznów zapisaną</button><button class="btn" id="newStart">Nowa wyprawa</button></div>',true);
  buttonBind("cancelStart",()=>campaign(true));buttonBind("continueSaved",resumeCheckpoint);buttonBind("newStart",()=>startRun(true));return;
 }
 if(mods.startWave===1)profile.suspendedRun=null;
 syncWeapon();const weapon=getWeapon(),base=heroStats();let max=base.hp,stage=selectedStage;
 run={wave:[1,MINI_WAVE,FINAL_WAVE].includes(mods.startWave)?mods.startWave:1,stage,biome:stageBiome(stage),weapon:{...weapon},modded:activeMods(),testOnly:mods.startWave!==1,mods:{...mods},score:0,coins:0,kills:0,level:1,xp:0,nextXp:18,t:0,between:0,spawnTimer:0,pending:[],skillCounts:{},choice:null,permXP:0,clearedWaves:0,victory:false,settled:false,finalBossKills:0,finalBossExpected:0,salvos:[],luck:base.luck,goldMult:base.gold,loot:[],stoneLoot:[],newLevels:0,p:{x:W*.50,y:H*.57,a:-Math.PI/2,r:15,hp:max,max,speed:base.move*mods.speed,damage:base.damage*mods.damage,rate:base.rate,shotCd:0,inv:0,dash:0,dashCD:0,pulseCD:0,pulseDamage:42+base.damage*.65,extra:mods.projectileLab?(weaponId==="twin"?2:3):0,pierce:mods.projectileLab?2:0,homing:mods.projectileLab?1:0,bounces:mods.projectileLab?2:0,fired:0,slow:base.frost,crit:base.crit,regen:base.regen,armor:base.armor,burn:base.burn,hit:0}};
 state="playing";particles=[];floating=[];bullets=[];enemyShots=[];enemies=[];drops=[];keys.clear();joystick.x=joystick.y=0;makeTerrain();spawnWave();saveWaveCheckpoint();hidePanel();$("hud").hidden=false;$("touch").hidden=false;updateSidebar();
 $("abilityHud")?.remove();let a=document.createElement("div");a.id="abilityHud";a.className="abilities-hud";a.innerHTML='<span class="ability-label">UNIK <b id="dashStatus">GOTOWY</b></span><span class="ability-label">RUNA <b id="runeStatus">GOTOWA</b></span>';frame.append(a);frame.scrollIntoView?.({block:"start"});updateHud();
}
function toast(text){$("toast").textContent=text;$("toast").hidden=false;toastTimer=2.3}
function spawnWave(){
 if(!run||run.settled||state!=="playing")return;run.wave=clamp(Math.floor(run.wave)||1,1,FINAL_WAVE);let w=run.wave,boss=w===MINI_WAVE||w===FINAL_WAVE;
 const difficulty=stageDifficulty(run.stage);let count=boss?(w===10?3:5)+difficulty.escort:Math.min(5+Math.floor(w*.36)+difficulty.extraEnemies,24);
 if(run.mods.horde)count*=2;
 let candidates=w<2?["stalker"]:w<4?["stalker","stalker","spitter"]:["stalker","spitter","brute","stalker","wisp"];
 run.pending=Array.from({length:count},()=>pick(candidates));if(boss){let bossCount=run.mods.boss?2:1;if(w===FINAL_WAVE){run.finalBossExpected=bossCount;run.finalBossKills=0}run.pending.unshift(...Array(bossCount).fill(w===MINI_WAVE?"mini":"boss"));}
 run.spawnTimer=.25;run.between=0;
 toast(boss?(w===10?"⚠ MAŁY BOSS: "+stages[run.stage].mini:"⚠ DUŻY BOSS: "+stages[run.stage].boss):"FALA "+w+" / 20");
}
function spawnEnemy(type){
 const p=run.p;let x,y,side;
 for(let attempt=0;attempt<14;attempt++){side=Math.floor(random(0,4));x=side===0?43:side===1?W-43:random(65,W-65);y=side===2?65:side===3?H-45:random(100,H-55);if(Math.hypot(x-p.x,y-p.y)>160&&!obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+45))break}
 const configs={
 stalker:{r:16,hp:30,speed:71,damage:9,col:"#a8bb76"},
 spitter:{r:17,hp:37,speed:56,damage:11,col:"#bc87d9"},
 brute:{r:23,hp:83,speed:43,damage:16,col:"#d49365"},
 wisp:{r:13,hp:28,speed:108,damage:8,col:"#72d9df"},
 mini:{r:31,hp:245,speed:62,damage:14,col:"#e7b16e"},
 boss:{r:45,hp:690,speed:46,damage:22,col:"#e27f8e"}};
 let c=configs[type],difficulty=stageDifficulty(run.stage),scale=difficulty.hp*(1+(run.wave-1)*.062);let hp=c.hp*scale;
 enemies.push({...c,type,x,y,hp,max:hp,damage:c.damage*difficulty.damage,speed:c.speed*(1+Math.min(.52,(run.wave-1)*.015+difficulty.speed)),attackFactor:difficulty.attack,a:0,hit:0,cd:random(.6,2),slow:0,t:random(0,tau),windup:0,ring:0,spawn:.5,burn:0,burnTick:0});
}
function lineBlocked(a,b){let dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;return obstacles.some(o=>{let t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/len,0,1);return Math.hypot(a.x+dx*t-o.x,a.y+dy*t-o.y)<o.r+2})}
function nearest(){let best=null,dd=Infinity;for(let e of enemies){if(e.hp<=0||e.spawn>0||lineBlocked(run.p,e))continue;let d=distance(run.p,e);if(d<dd){best=e;dd=d}}return best}
function shoot(target){return shootSalvo(target)}
function fireEnemy(e,a,speed=205,r=6){enemyShots.push({x:e.x+Math.cos(a)*(e.r+2),y:e.y+Math.sin(a)*(e.r+2),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r,life:4,damage:e.damage,color:e.type==="boss"?"#ef718a":"#dba3f5"})}
function strike(e,dmg,crit=false,dot=false){
 if(e.hp<=0)return;e.hp-=dmg;e.hit=.12;if(!dot){if(run.p.slow)e.slow=Math.max(e.slow,run.p.slow);if(run.p.burn){e.burn=3;}}
 floating.push({x:e.x,y:e.y-e.r*1.65,life:.65,text:Math.round(dmg),color:dot?"#ffac72":crit?"#ffe09a":"#ece8d1"});
 if(!dot)burst(e.x,e.y,e.col,5,85);
 if(e.hp<=0){let large=e.type==="boss",mini=e.type==="mini";if(large&&run.wave===FINAL_WAVE)run.finalBossKills++;run.kills++;run.score+=large?900:mini?450:60;let coins=large?125:mini?65:7;const scaling=stageDifficulty(run.stage);run.coins+=Math.round(coins*scaling.gold*run.goldMult*(run.mods.rich?5:1));run.permXP+=Math.round((large?95:mini?45:5)*scaling.xp);drops.push({x:e.x,y:e.y,amount:large?65:mini?32:e.type==="brute"?11:6,t:0});burst(e.x,e.y,e.col,large||mini?36:14,150);if(large||mini){let text=(large?stages[run.stage].boss:stages[run.stage].mini).toUpperCase()+" POKONANY!";if(!run.testOnly){const stone=rollBossStone(e.type,run.stage,run.luck);run.stoneLoot.push(stone);text+=" · ◆ "+STONE_TYPES[stone.kind].name+" +1"}toast(text)}}
}
function hurt(d){const p=run.p;if(p.inv>0||p.dash>0||run.mods.god)return;p.hp=Math.max(0,p.hp-d*(1-p.armor));p.inv=.65;p.hit=.2;burst(p.x,p.y,"#ff6a66",12,140);if(p.hp<=0)endRun()}
function movement(){let x=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0)+joystick.x,y=(keys.has("s")||keys.has("arrowdown")?1:0)-(keys.has("w")||keys.has("arrowup")?1:0)+joystick.y;let m=Math.hypot(x,y);return m>.08?{x:x/Math.max(1,m),y:y/Math.max(1,m),moving:true}:{x:0,y:0,moving:false}}
function dash(){if(state!=="playing"||run.p.dashCD>0)return;let p=run.p,m=movement();if(!m.moving)m={x:Math.cos(p.a),y:Math.sin(p.a)};p.dash=.20;p.dashCD=3.0;p.dx=m.x;p.dy=m.y;p.inv=.35;burst(p.x,p.y,"#b7ffe0",15,160)}
function pulse(){if(state!=="playing"||run.p.pulseCD>0)return;let p=run.p;p.pulseCD=9;particles.push({x:p.x,y:p.y,vx:0,vy:0,life:.55,max:.55,r:0,col:"#c6f5d6",ring:true});for(let e of enemies){let d=distance(p,e);if(d<180){strike(e,p.pulseDamage);let a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*40;e.y+=Math.sin(a)*40}}enemyShots=enemyShots.filter(e=>distance(p,e)>180);burst(p.x,p.y,"#9ef7d0",24,180)}
function collide(o){
 o.x=clamp(o.x,o.r+18,W-o.r-18);o.y=clamp(o.y,o.type==="boss"?Math.max(112,o.r+35):o.r+35,H-o.r-20);
 for(let b of obstacles){let dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy),min=b.r+o.r;if(d<min){if(d<.001){dx=1;dy=0;d=1}o.x=b.x+dx/d*min;o.y=b.y+dy/d*min}}
}
function burst(x,y,col,num,speed){for(let i=0;i<num;i++){if(particles.length>500)break;let a=random(0,tau),s=random(8,speed),life=random(.16,.55);particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life,max:life,r:random(1.2,3.8),col})}}
const skills=[
 {id:"fury",icon:"✷",name:"Gniew kniei",desc:"+25% obrażeń",apply:p=>p.damage*=1.25},
 {id:"swift",icon:"»",name:"Szybki lot",desc:"+23% szybkostrzelności",apply:p=>p.rate*=1.23},
 {id:"echo",icon:"♆",name:"Echo ostrza",desc:"+1 pocisk przy każdym ataku",apply:p=>p.extra++},
 {id:"heart",icon:"♥",name:"Serce dębu",desc:"+25 maks. życia i leczenie",apply:p=>{p.max+=25;p.hp=Math.min(p.max,p.hp+40)}},
 {id:"frost",icon:"❄",name:"Szron",desc:"Trafienia spowalniają wrogów",apply:p=>p.slow=Math.min(3,p.slow+1.4)},
 {id:"pierce",icon:"➶",name:"Przebicie",desc:"Pociski przebijają dodatkowego wroga",apply:p=>p.pierce++},
 {id:"homing",icon:"⦿",name:"Naprowadzanie",desc:"Pociski skręcają ku celom i po przebiciu szukają kolejnego",apply:p=>p.homing=Math.min(4,p.homing+1)},
 {id:"bounce",icon:"⤴",name:"Odbijanie od ścian",desc:"+1 odbicie od ścian areny na każdy pocisk",apply:p=>p.bounces++},
 {id:"nova",icon:"✧",name:"Rozbłysk",desc:"+45% siły aktywnej runy",apply:p=>p.pulseDamage*=1.45},
 {id:"wind",icon:"≋",name:"Krok wiatru",desc:"+15% szybkości poruszania",apply:p=>p.speed*=1.15},
 {id:"crit",icon:"◇",name:"Oko wilka",desc:"+15% szansy na podwójne obrażenia",apply:p=>p.crit=Math.min(.85,p.crit+.15)},
 {id:"regen",icon:"✚",name:"Lecząca mgła",desc:"Odzyskujesz 1 pkt życia na sekundę",apply:p=>p.regen+=1}
];
function chooseSkill(){
 state="level";keys.clear();joystick.x=joystick.y=0;
 if(!run.choice){let pool=skills.filter(s=>(run.skillCounts[s.id]||0)<4);if(pool.length<3)pool=skills.slice();run.choice=[];for(let i=0;i<3;i++){let k=Math.floor(Math.random()*pool.length);run.choice.push(pool.splice(k,1)[0])}}
 panel('<div class="menu-eyebrow">AWANS · POZIOM '+run.level+'</div><h2 class="dialogtitle">Wybierz runę</h2><p class="dialogcopy">Moc, która pozostanie z Tobą do końca wyprawy.</p><div class="choices">'+run.choice.map((s,i)=>'<button class="skill" data-skill="'+i+'"><span class="skill-icon">'+s.icon+'</span><b>'+s.name+'</b><small>'+s.desc+'</small><span class="tag">RUNA '+((run.skillCounts[s.id]||0)+1)+'</span></button>').join("")+'</div>');
 screen.querySelectorAll(".skill").forEach(b=>b.onclick=()=>{if(state!=="level")return;let s=run.choice[Number(b.dataset.skill)];s.apply(run.p);run.skillCounts[s.id]=(run.skillCounts[s.id]||0)+1;run.choice=null;state="playing";hidePanel();toast("RUNA: "+s.name);updateHud()});
}
function pause(){
 if(!run||state==="ended"||state==="level")return;state="paused";keys.clear();joystick.x=joystick.y=0;
 panel('<h2 class="dialogtitle">Wyprawa wstrzymana</h2><p class="dialogcopy">Fala '+run.wave+' · Poziom '+run.level+' · '+run.kills+' pokonanych</p><div class="menu-actions"><button class="btn" id="resume">Wznów grę</button>'+(!run.testOnly?'<button class="btn secondary" id="pauseSave">Zapisz i wróć (początek fali)</button>':'')+'<button class="btn secondary" id="pauseHelp">Instrukcja</button><button class="btn sub" id="quit">Zakończ wyprawę</button></div>');
 buttonBind("resume",resume);buttonBind("pauseSave",()=>{if(persistRPG()){menu();toast("WYPRAWA ZAPISANA · POCZĄTEK FALI")}else toast("ZAPIS NIEUDANY · SPRÓBUJ PONOWNIE")});buttonBind("pauseHelp",help);buttonBind("quit",endRun);
}
function resume(){if(state!=="paused")return;state="playing";hidePanel()}
function endRun(){
 if(!run||run.settled||state==="ended")return;
 run.settled=true;run.wave=Math.min(FINAL_WAVE,run.wave);run.clearedWaves=Math.min(FINAL_WAVE,run.clearedWaves);
 run.salvos=[];state="ended";$("toast").hidden=true;toastTimer=0;keys.clear();joystick.x=joystick.y=0;
 run.victory=!!run.victory&&run.wave===FINAL_WAVE&&finalBossDefeated()&&!run.pending.length&&!enemies.some(e=>e.hp>0);
 const first=run.victory&&!profile.cleared.includes(run.stage),test=run.testOnly,bonus=stageVictoryBonus(run.stage),prior=highestUnlocked();
 run.reward=test?0:Math.max(0,Math.floor(run.coins/10)+run.clearedWaves*2+(run.victory?25:0));
 run.goldEarned=test?0:run.coins+(run.victory?bonus.gold:0);
 run.xpEarned=test?0:run.permXP+run.clearedWaves*8+(run.victory?bonus.xp:0);
 run.total=Math.floor(run.score+run.coins+run.clearedWaves*100+(run.victory?1000:0));
 run.newRecord=!run.modded&&!test&&run.total>profile.record;
 run.newLevels=0;run.loot=[];run.unlockedNext=false;run.saved=false;
 if(!test){
  profile.suspendedRun=null;const stoneRewards=addStoneLoot(run.stoneLoot);run.stoneLoot=stoneRewards;profile.souls+=run.reward;profile.gold+=run.goldEarned;
  if(!run.modded)profile.record=Math.max(profile.record,run.total);
  run.newLevels=awardHeroXP(run.xpEarned);
  profile.bestWaves[run.stage]=Math.max(profile.bestWaves[run.stage]||0,run.clearedWaves);
  if(run.victory){
   run.loot=rollLoot(run.stage,run.luck,first);run.revealed=true;addLoot(run.loot);markStageCleared(run.stage);
   run.unlockedNext=highestUnlocked()>prior;profile.lastReward={stage:run.stage,items:run.loot.map(i=>i.id),stones:run.stoneLoot.map(s=>s.id),gold:run.goldEarned,xp:run.xpEarned,souls:run.reward,levels:run.newLevels,restored:false};
  }
  run.saved=persistRPG();
 }else if(run.victory){run.loot=rollLoot(run.stage,run.luck,first);run.revealed=true}
 $("touch").hidden=true;updateSidebar();showEnd();
}
function showEnd(){
 const win=run.victory,test=run.testOnly,mod=run.modded;
 const lootBlock=win?'<div class="victory-loot"><h3>'+(test?'Przykładowy łup testowy · nieotrzymany':run.saved?'Łup zapisany w ekwipunku':'Łup w pamięci · zapis oczekuje')+'</h3><div class="loot-items loot-reveal">'+run.loot.map(i=>itemCard(i,false)).join("")+'</div></div>':'';
 let status=test?"Test bossa — bez przyznawania łupów, XP, złota i odblokowań.":(run.saved?"✓ Postęp zapisany.":"⚠ Zapis nie powiódł się. Nie odświeżaj strony — ponów zapis.")+(run.newLevels?" Awans! +"+run.newLevels+" pkt rozwoju.":"")+(run.unlockedNext?" Odblokowano planszę "+(highestUnlocked()+1)+".":win&&profile.cleared.length===stages.length?" Kampania ukończona!":"")+(mod?" Mody aktywne.":"");
 panel('<div class="menu-eyebrow">'+(test?"TEST BOSSA · BEZ ZAPISU":win?"PLANSZA UKOŃCZONA!":run.newRecord?"NOWY REKORD!":"WYPRAWA ZAKOŃCZONA")+'</div><h2 class="dialogtitle">'+(win?"Zwycięstwo: "+stages[run.stage].name:run.p.hp<=0?"Ciemność zwyciężyła":"Powrót do obozu")+'</h2><div class="summarygrid rpg-summary"><div><strong>'+run.clearedWaves+'/20</strong><small>Fale</small></div><div><strong>◈ '+run.goldEarned+'</strong><small>Złoto</small></div><div><strong>'+run.xpEarned+'</strong><small>XP postaci</small></div><div><strong>◆ '+run.reward+'</strong><small>Dusze</small></div></div>'+lootBlock+stoneRewardsBlock(run.stoneLoot)+'<p class="dialogcopy '+(!test&&run.saved?'saved-reward-note':'')+'">'+status+'</p><div class="rpg-actions">'+(!test&&!run.saved?'<button class="btn" id="retrySave">Ponów zapis</button>':'')+'<button class="btn secondary" id="backHome">Obóz</button><button class="btn sub" id="retry">Powtórz planszę</button>'+(!test&&run.stoneLoot?.length?'<button class="btn secondary" id="rewardStones">Kamienie z bossów</button>':'')+(win&&!test?'<button class="btn secondary" id="rewardGear">Zobacz łup</button><button class="btn" id="nextStage">'+(profile.cleared.length<stages.length?'Następna plansza':'Szlak Łowcy')+'</button>':'')+'</div>',true);
 buttonBind("retrySave",()=>{run.saved=persistRPG();showEnd()});
 buttonBind("retry",()=>{selectedStage=run.stage;startRun()});buttonBind("backHome",menu);buttonBind("rewardGear",()=>inventory("recent"));buttonBind("rewardStones",()=>openStoneForge("sockets"));buttonBind("nextStage",()=>campaign());
}
function collectCrystal(d,p){
 if(d.amount<=0)return;const amount=d.amount;d.amount=0;p.hp=Math.min(p.max,p.hp+.3);run.xp+=amount;burst(d.x,d.y,"#79f0bb",4,40);
}
function moveCrystals(dt){
 const p=run.p,cleared=!enemies.length&&!run.pending.length;
 for(let d of drops){
  d.t+=dt;let dd=distance(d,p);
  if(dd<135||cleared)d.attracted=true;
  // Attraction is sticky: spawning the next wave, or stepping out of reach, never cancels it.
  if(d.attracted&&dd>0){const speed=Math.max(270,p.speed*1.35)+Math.max(0,135-dd)*2,step=Math.min(dd,speed*dt);d.x+=(p.x-d.x)*step/dd;d.y+=(p.y-d.y)*step/dd}
  if(distance(d,p)<25)collectCrystal(d,p);
 }
 drops=drops.filter(d=>d.amount>0);
}
function update(dt){
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").hidden=true}
 if(state!=="playing"||!run||run.settled)return;
 if(run.wave>FINAL_WAVE){run.wave=FINAL_WAVE;if(finishCampaignStage())return;spawnWave()}
 let p=run.p;run.t+=dt;
 for(let k of ["dashCD","pulseCD","dash","inv","hit","shotCd","fired"])p[k]=Math.max(0,p[k]-dt);
 if(p.regen)p.hp=Math.min(p.max,p.hp+p.regen*dt);
 updateSalvos(dt);let m=movement();
 if(p.dash>0){p.x+=p.dx*740*dt;p.y+=p.dy*740*dt;if(Math.random()<.7)burst(p.x,p.y,"#c0f1d0",2,30)}
 else if(m.moving){p.x+=m.x*p.speed*dt;p.y+=m.y*p.speed*dt;p.a=Math.atan2(m.y,m.x)}
 else if(p.shotCd<=0){let e=nearest();if(e){let delay=shoot(e);p.shotCd=Math.max(1/p.rate,delay+.025)}}
 collide(p);
 if(run.pending.length){run.spawnTimer-=dt;if(run.spawnTimer<=0){spawnEnemy(run.pending.shift());run.spawnTimer=.24}}
 for(let e of enemies){if(e.hp<=0)continue;e.t+=dt;e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);e.spawn=Math.max(0,e.spawn-dt);if(e.spawn>0)continue;
 if(e.burn>0){e.burn=Math.max(0,e.burn-dt);e.burnTick+=dt;if(e.burnTick>=.5){e.burnTick-=.5;strike(e,run.p.burn*.5,false,true);if(e.hp<=0)continue}}else e.burnTick=0;
 let a=Math.atan2(p.y-e.y,p.x-e.x),d=distance(p,e);e.a=a;e.cd-=dt;let speed=e.speed*(e.slow?.55:1);
 let move=e.type==="spitter"?d>260?1:d<155?-.65:0:(e.type==="boss"||e.type==="mini")?d>110?1:.15:1;
 if(e.type==="wisp")a+=Math.sin(e.t*3)*.65;
 if(move>0){let ahead={x:e.x+Math.cos(a)*(e.r+15),y:e.y+Math.sin(a)*(e.r+15)};let block=obstacles.find(o=>distance(ahead,o)<o.r+e.r*.82);if(block){let sideAngle=Math.atan2(e.y-block.y,e.x-block.x);let sign=Math.sin(a-sideAngle)>0?1:-1;a=sideAngle+sign*Math.PI*.53}}
 e.x+=Math.cos(a)*speed*move*dt;e.y+=Math.sin(a)*speed*move*dt;
 for(let o of enemies){if(o===e||o.hp<=0)continue;let dx=e.x-o.x,dy=e.y-o.y,dd=Math.hypot(dx,dy),min=(e.r+o.r)*.74;if(dd>0&&dd<min){e.x+=dx/dd*(min-dd)*dt*6;e.y+=dy/dd*(min-dd)*dt*6}}
 collide(e);
 if(e.cd<=0&&e.type==="spitter"&&d<430){fireEnemy(e,e.a,195);e.cd=2.3*(e.attackFactor||1)}
 if(e.type==="mini"&&e.cd<=0&&d<550){for(let k=-1;k<=1;k++)fireEnemy(e,e.a+k*.24,220,7);e.cd=2.2*(e.attackFactor||1);burst(e.x,e.y,e.col,8,90)}
 if(e.type==="boss"&&e.cd<=0&&d<750){let enraged=e.hp<e.max*.5,n=enraged?14:9;for(let k=0;k<n;k++)fireEnemy(e,e.a+k*tau/n,165+(enraged?50:0),8);if(enraged)for(let k=-1;k<=1;k++)fireEnemy(e,e.a+k*.17,265,6);e.cd=(enraged?1.8:2.7)*(e.attackFactor||1);burst(e.x,e.y,e.col,16,115)}
 if(d<p.r+e.r-4){hurt(e.damage);if(state==="ended")return}
 }
 for(let b of bullets)stepBolt(b,dt);
 for(let b of enemyShots){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(obstacles.some(o=>distance(b,o)<o.r))b.life=0;if(b.life>0&&distance(p,b)<p.r+b.r){hurt(b.damage);b.life=0;if(state==="ended")return}}
 bullets=bullets.filter(b=>b.life>0);enemyShots=enemyShots.filter(b=>b.life>0);enemies=enemies.filter(e=>e.hp>0);
 moveCrystals(dt);
 if(run.xp>=run.nextXp&&!(run.wave>=FINAL_WAVE&&!enemies.length&&!run.pending.length)){run.xp-=run.nextXp;run.level++;run.nextXp=Math.floor(run.nextXp*1.22+5);chooseSkill()}
 if(!enemies.length&&!run.pending.length&&state==="playing"){
  if(run.wave===FINAL_WAVE&&finalBossDefeated()){finishCampaignStage();return}
  let firstClear=run.between===0;run.between+=dt;
  if(firstClear){enemyShots=[];run.salvos=[];toast(run.wave>=FINAL_WAVE?"OSTATNI BOSS POKONANY!":"FALA OCZYSZCZONA · ODNOWA ŻYCIA")}
  if(run.between>=WAVE_CLEAR_DELAY){advanceWave();if(state==="ended")return}
 }
 updateHud();
}
function updateHud(){if(!run)return;let p=run.p;$("healthText").textContent=Math.ceil(p.hp)+" / "+p.max;$("hpBar").style.width=(p.hp/p.max*100)+"%";$("lvl").textContent=run.level;$("xpBar").style.width=clamp(run.xp/run.nextXp*100,0,100)+"%";$("waveNum").textContent=Math.min(run.wave,FINAL_WAVE)+" / "+FINAL_WAVE;$("waveInfo").textContent=run.between>0?(run.wave>=FINAL_WAVE?"Losowanie łupów…":"Kolejna fala za "+Math.max(0,Math.ceil(WAVE_CLEAR_DELAY-run.between))+" s"):"Pozostało: "+(enemies.length+run.pending.length);$("coins").textContent=run.coins;$("kills").textContent=run.kills;$("stoneRunCount").textContent=run.stoneLoot?.length||0;$("stoneRunHud").hidden=!(run.stoneLoot?.length);$("biomeLabel").textContent="PLANSZA "+(run.stage+1)+" · "+stages[run.stage].name.toUpperCase();$("runHeroXP").textContent=run.testOnly?"TEST BEZ ZAPISU":"+"+(run.permXP+run.clearedWaves*8)+" XP POSTACI";$("projectileRunes").textContent=[((weaponId==="twin"?2:1)+p.extra)+"× salwa",p.homing?"⦿ "+p.homing:"",p.pierce?"➶ "+p.pierce:"",p.bounces?"⤴ "+p.bounces:""].filter(Boolean).join(" · ");
 let bosses=enemies.filter(e=>e.type==="boss"||e.type==="mini");$("bossBar").hidden=!bosses.length;$("bossName").hidden=!bosses.length;if(bosses.length){$("bossBar").firstElementChild.style.width=(bosses.reduce((z,e)=>z+Math.max(0,e.hp),0)/bosses.reduce((z,e)=>z+e.max,0)*100)+"%";$("bossName").textContent=(run.wave===10?stages[run.stage].mini:stages[run.stage].boss)+(bosses.length>1?" ×"+bosses.length:"")}
 if($("dashStatus"))$("dashStatus").textContent=p.dashCD>0?p.dashCD.toFixed(1)+"s":"GOTOWY";if($("runeStatus"))$("runeStatus").textContent=p.pulseCD>0?p.pulseCD.toFixed(1)+"s":"GOTOWA";
}
function ellipse(c,x,y,rx,ry,fill,stroke,width=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function poly(c,points,fill,stroke,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function line(c,x,y,x2,y2,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
function light(c,x,y,r,col,alpha=.25){c.save();c.globalAlpha=alpha;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function renderGround(b){paintArenaThreeQuarter(b)}
function drawWall(x,y,w,h,b){
 ctx.fillStyle="#101e1c";ctx.fillRect(x,y+5,w-2,h);
 ctx.fillStyle=b.stone+"99";ctx.fillRect(x+1,y,w-3,h-4);
 line(ctx,x+2,y+2,x+w-5,y+2,b.light,2);
}
function drawPillar(x,y,b){
 ellipse(ctx,x+5,y+11,21,10,"#08100f99");
 poly(ctx,[[x-13,y+8],[x-11,y-22],[x+10,y-22],[x+14,y+8]],b.stone,"#111f21",2);
 poly(ctx,[[x-11,y-22],[x-3,y-31],[x+17,y-24],[x+10,y-15]],b.light);
 ctx.shadowColor=b.glow;ctx.shadowBlur=14;poly(ctx,[[x,y-38],[x-6,y-19],[x,y-13],[x+6,y-19]],b.glow);ctx.shadowBlur=0;
}
function drawObstacle(o,b){drawObstacleThreeQuarter(o,b)}
function drawHunter(c,p,scale=1){drawHunterThreeQuarter(c,p,scale)}
function drawEnemy(e){drawMonsterThreeQuarter(e)}
function drawProjectile(b,enemy=false){
 const lift=enemy?9:10;
 if(!enemy&&b.trail?.length>1){ctx.save();ctx.lineCap="round";for(let i=1;i<b.trail.length;i++){let p=b.trail[i-1],q=b.trail[i];ctx.globalAlpha=(i/b.trail.length)*.48;line(ctx,p.x,p.y-lift,q.x,q.y-lift,b.homing?"#9fe8ff":"#d6f1c7",2.4)}ctx.restore()}
 let a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x,b.y-lift);ctx.rotate(a);
 if(enemy){light(ctx,0,0,b.r*4,b.color,.45);ellipse(ctx,0,0,b.r,b.r,b.color,"#ffe5f1",1);line(ctx,-b.r*2,0,0,0,b.color,2)}
 else if(b.kind==="staff"){light(ctx,0,0,22,b.homing?"#a4eaff":b.color,.5);ellipse(ctx,0,0,b.r,b.r,b.color,"#fff",1.3)}
 else{line(ctx,-16,0,4,0,b.homing?"#b9edff":b.color,2.4);poly(ctx,[[9,0],[1,-3],[1,3]],"#fff2d6");poly(ctx,[[-15,-4],[-8,0],[-15,4],[-11,0]],"#b6b28a")}
 ctx.restore();
}
function render(dt){
 const biome=biomes[run?.biome??stageBiome(selectedStage)];if(terrainDirty){renderGround(biome);terrainCache.width=W;terrainCache.height=H;terrainCache.getContext("2d").drawImage(canvas,0,0);terrainDirty=false}else ctx.drawImage(terrainCache,0,0);
 // XP orbs
 for(let d of drops){let bob=Math.sin(d.t*4)*2;light(ctx,d.x,d.y,19,"#86ffd3",.32);poly(ctx,[[d.x,d.y-7+bob],[d.x+5,d.y+bob],[d.x,d.y+7+bob],[d.x-5,d.y+bob]],"#a7f6d5","#e5ffdf",1)}
 let actors=obstacles.map(o=>({y:o.y,draw:()=>drawObstacle(o,biome)}));
 if(run){
  let p=run.p;light(ctx,p.x,p.y,82,biome.glow,.12);
  for(let e of enemies)actors.push({y:e.y,draw:()=>drawEnemy(e)});
  actors.push({y:p.y,draw:()=>drawHunter(ctx,p,1.08)});
 }else{
  let p={...previewPlayer,y:H*.68+Math.sin(clock*1.3)*2};
  for(let i=0;i<6;i++){let a=i*tau/6+.3,e={x:W*.5+Math.cos(a)*W*.32,y:H*.48+Math.sin(a)*H*.26,r:i===2?26:16,type:i===2?"brute":i%3===0?"spitter":"stalker",col:i%3===0?"#b58bd2":"#a8b77d",a:a+Math.PI,hit:0,spawn:0,hp:1,max:1,t:clock*.5+i};actors.push({y:e.y,draw:()=>drawEnemy(e)})}
  light(ctx,p.x,p.y,130,biome.glow,.3);actors.push({y:p.y,draw:()=>drawHunter(ctx,p,1.3)})
 }
 actors.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
 if(run){for(let b of bullets)drawProjectile(b);for(let b of enemyShots)drawProjectile(b,true)}
 for(let q of particles){if(state==="playing"){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt}if(q.life>0){ctx.save();ctx.globalAlpha=clamp(q.life/q.max,0,1);if(q.ring){let r=(1-q.life/q.max)*180;ellipse(ctx,q.x,q.y,r,r,null,q.col,4);ellipse(ctx,q.x,q.y,r*.8,r*.8,null,"#82e1c4",1.5)}else ellipse(ctx,q.x,q.y,q.r,q.r,q.col);ctx.restore()}}
 particles=particles.filter(q=>q.life>0);
 for(let f of floating){if(state==="playing"){f.life-=dt;f.y-=30*dt}if(f.life>0){ctx.save();ctx.globalAlpha=clamp(f.life/.35,0,1);ctx.font="bold 14px system-ui";ctx.textAlign="center";ctx.strokeStyle="#17241c";ctx.lineWidth=3;ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);ctx.restore()}}
 floating=floating.filter(q=>q.life>0);
}
function loop(t){let dt=Math.min(.035,Math.max(0,(t-lastTime)/1000||0));lastTime=t;clock+=dt;update(dt);render(dt);requestAnimationFrame(loop)}
window.addEventListener("keydown",e=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLTextAreaElement||e.target?.isContentEditable)return;let k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)&&state!=="menu"&&state!=="mods")e.preventDefault();if(k==="escape"){if(state==="playing")pause();else if(state==="paused")resume();else if(["mods","campaign","inventory","character"].includes(state))menu();return}if(k===" "&&state==="playing"){dash();return}if(k==="q"&&state==="playing"){pulse();return}if(state==="playing")keys.add(k)});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));window.addEventListener("blur",()=>{keys.clear();joystick.x=joystick.y=0;if(state==="playing")pause()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="playing")pause()});
const stick=$("stick"),knob=stick.firstElementChild;
function stickMove(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.hypot(x,y),m=33;if(l>m){x*=m/l;y*=m/l}joystick.x=x/m;joystick.y=y/m;knob.style.transform="translate("+x+"px,"+y+"px)"}
stick.addEventListener("pointerdown",e=>{if(state!=="playing")return;stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e);e.preventDefault()});
stick.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer)stickMove(e)});
function stickEnd(e){if(e.pointerId===stickPointer){joystick.x=joystick.y=0;stickPointer=null;knob.style.transform=""}}
stick.addEventListener("pointerup",stickEnd);stick.addEventListener("pointercancel",stickEnd);stick.addEventListener("lostpointercapture",stickEnd);
$("dashTouch").addEventListener("pointerdown",e=>{e.preventDefault();dash()});$("pulseTouch").addEventListener("pointerdown",e=>{e.preventDefault();pulse()});
$("help").onclick=help;$("pauseBtn").onclick=()=>state==="playing"?pause():resume();$("openMods").onclick=openMods;$("openInventory").onclick=()=>inventory();$("openCharacter").onclick=character;$("openCampaign").onclick=()=>campaign();$("openSaveTools").onclick=openSaveTools;$("openStoneForge").onclick=()=>{stoneNotice="";openStoneForge("sockets")};$("retryProfileSave").onclick=()=>{if(persistRPG()){if(run?.settled){run.saved=true;showEnd()}updateSidebar()}};
if(typeof location!=="undefined"&&["jktgames.pl","www.jktgames.pl"].includes(location.hostname))$("portalReturn").hidden=false;
initRPG();new ResizeObserver(resize).observe(frame);resize();menu();let pc=$("portrait").getContext("2d");drawHunter(pc,{x:50,y:72,a:0.6},1.25);requestAnimationFrame(loop);


if(typeof initCloudSave==="function")initCloudSave();

